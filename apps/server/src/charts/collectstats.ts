/**
 * Explicit, request-scoped collectstats (Bugzilla 5.2 collectstats.pl).
 *
 * Running `collectStats(date)` is a one-shot call from the /rest/collectstats
 * route: it never starts timers or schedules work. Creating a series, building
 * the app or importing this module has no side effect. New-series samples use
 * the series creator's current bug visibility. Old-chart snapshots record raw
 * per-product per-dataset counts WITHOUT per-bug visibility gating — a
 * deliberate Bugzilla 5.2 parity exception: collectstats.pl wrote server-wide
 * shadow-DB counts for every product. Visibility is enforced at read time
 * instead (old-chart and weekly reads only see the viewer's visible products).
 *
 * Collection is serialized per date by a MySQL `GET_LOCK` mutex held across
 * the whole run on a dedicated mysql2 connection (not a Prisma transaction),
 * so concurrent or multi-instance collections for a date cannot race into
 * duplicate-key failures. A Prisma interactive transaction would expire (5s
 * default) while a 10s lock wait or a long collection is still running, and
 * RELEASE on the resulting dead transaction connection is swallowed. The lock
 * is acquired with a timeout; the collection runs through the app-level
 * prisma client; RELEASE_LOCK happens on the same dedicated connection and is
 * checked; the connection is always closed. A recollection that yields zero
 * bugs deletes the stale old-chart snapshot rather than leaving a zero row.
 */
import { isCollectionDue } from '@typezilla/shared';
import mysql from 'mysql2/promise';
import type { RowDataPacket } from 'mysql2';
import { prisma } from '../db';
import { getDatabaseUrl } from '../config';
import { compileBugWhere } from '../repositories/bugRepository';
import { ValidationError } from '../errors';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** Seconds to wait for the per-date lock before giving up. */
const LOCK_TIMEOUT_SECONDS = 10;

/** Statuses recorded as old-chart datasets; weekly aggregates these. */
export const OLD_DATASETS = [
  'UNCONFIRMED',
  'NEW',
  'ASSIGNED',
  'REOPENED',
  'RESOLVED',
  'VERIFIED',
  'CLOSED',
] as const;

/** Open statuses (weekly report). */
export const OPEN_DATASETS = ['UNCONFIRMED', 'NEW', 'ASSIGNED', 'REOPENED'] as const;
/** Resolved statuses (weekly report). */
export const RESOLVED_DATASETS = ['RESOLVED', 'VERIFIED', 'CLOSED'] as const;

export interface SeriesError {
  seriesId: number;
  message: string;
}

export interface CollectResult {
  date: string;
  seriesSampled: number;
  oldSnapshotsWritten: number;
  errors: SeriesError[];
}

/** True only for real UTC calendar days matching YYYY-MM-DD. */
export function isRealCalendarDate(date: string): boolean {
  if (!ISO_DATE.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

/** Lock name is identical across instances; same per-date serialization. */
function lockName(date: string): string {
  return `typezilla:collectstats:${date}`;
}

/**
 * One day of collection, serialized by a DB per-date lock. `date` is a real ISO
 * UTC calendar day. The lock is acquired on a dedicated mysql2 connection and
 * held across the whole collection; writes still go through the app-level
 * client so failures stay per-series isolated.
 */
export async function collectStats(date: string): Promise<CollectResult> {
  if (!isRealCalendarDate(date)) {
    throw new ValidationError('date must be a real ISO YYYY-MM-DD calendar day');
  }

  const conn = await mysql.createConnection(getDatabaseUrl());
  const name = lockName(date);
  try {
    const [rows] = await conn.query<RowDataPacket[]>('SELECT GET_LOCK(?, ?) AS result', [
      name,
      LOCK_TIMEOUT_SECONDS,
    ]);
    if (!rows[0] || Number(rows[0].result) !== 1) {
      throw new Error(`timed out waiting for the per-date collection lock (${date})`);
    }

    let collectionError: unknown;
    let releaseError: unknown;
    let result: CollectResult | undefined;
    try {
      result = await runCollection(date, prisma);
    } catch (err) {
      collectionError = err;
    }
    try {
      const [releaseRows] = await conn.query<RowDataPacket[]>('SELECT RELEASE_LOCK(?) AS result', [
        name,
      ]);
      if (!releaseRows[0] || Number(releaseRows[0].result) !== 1) {
        throw new Error(`failed to release the per-date collection lock (${date})`);
      }
    } catch (releaseErr) {
      // Preserve the original collection error; only surface the release
      // error when there is no underlying collection failure.
      if (collectionError === undefined) releaseError = releaseErr;
    }
    if (collectionError !== undefined) throw collectionError;
    if (releaseError !== undefined) throw releaseError;
    return result!;
  } finally {
    await conn.end().catch(() => {});
  }
}

async function runCollection(date: string, tx: typeof prisma): Promise<CollectResult> {
  // New-chart samples: one per series due on this date (and not paused).
  const series = await tx.series.findMany();
  let seriesSampled = 0;
  const errors: SeriesError[] = [];
  for (const s of series) {
    if (!isCollectionDue(s.id, s.frequency, date)) continue;
    try {
      const where = await compileBugWhere(s.ownerId, { quickSearch: s.quicksearch });
      const value = await tx.bug.count({ where });
      await tx.seriesData.upsert({
        where: { seriesId_date: { seriesId: s.id, date } },
        create: { seriesId: s.id, date, value },
        update: { value },
      });
      seriesSampled += 1;
    } catch (err) {
      errors.push({
        seriesId: s.id,
        message: err instanceof Error ? err.message : 'collection failed',
      });
    }
  }

  // Old charts: one snapshot per product per dataset with a non-zero count.
  // Deliberate 5.2 parity exception: these are raw per-product totals with no
  // per-bug visibility gating (collectstats.pl collected server-wide); reads
  // enforce visibility by restricting the products they aggregate.
  const products = await tx.product.findMany({ select: { id: true } });
  let oldSnapshotsWritten = 0;
  for (const product of products) {
    const rows = await tx.bug.groupBy({
      by: ['status'],
      where: { productId: product.id },
      _count: { _all: true },
    });
    const counts = new Map(rows.map((r) => [r.status, r._count._all]));
    for (const dataset of OLD_DATASETS) {
      const value = counts.get(dataset) ?? 0;
      if (value <= 0) {
        // Recollection with zero now: remove the stale snapshot so the weekly
        // report does not read a phantom historical value.
        await tx.oldChartData.deleteMany({ where: { productId: product.id, date, dataset } });
        continue;
      }
      await tx.oldChartData.upsert({
        where: { productId_date_dataset: { productId: product.id, date, dataset } },
        create: { productId: product.id, date, dataset, value },
        update: { value },
      });
      oldSnapshotsWritten += 1;
    }
  }

  return { date, seriesSampled, oldSnapshotsWritten, errors };
}
