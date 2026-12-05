import { prisma } from '../db';
import { getSystemParameterValues } from '../repositories/systemParameterRepository';

const DAY_MS = 86_400_000;
const DEFAULT_RETENTION_INTERVAL_MS = 3_600_000;
const MAIL_QUEUE_RETENTION_DAYS = 'mail_queue_retention_days';
const WHINE_NAG_RETENTION_DAYS = 'whine_nag_retention_days';

/** The cutoff `retentionDays` before `now`; invalid when the arithmetic is unrepresentable. */
function cutoffFor(now: Date, retentionDays: number): Date {
  return new Date(now.getTime() - retentionDays * DAY_MS);
}

/**
 * Parsed retention window in days, or null when the prune is disabled.
 *
 * Unset values fall back to the registry default of seven days; '0' means no
 * grace period. Empty, non-numeric, negative, non-finite or unrepresentable
 * values (the cutoff overflows Date's range) disable the prune.
 */
function parseRetentionDays(raw: string | undefined, now: Date): number | null {
  const value = raw ?? '7';
  const days = Number(value);
  if (value.trim() === '' || !Number.isFinite(days) || days < 0) return null;
  if (!Number.isFinite(cutoffFor(now, days).getTime())) return null;
  return days;
}

/**
 * Deletes terminal mail queue rows (delivered or abandoned) strictly older than
 * the retention window in one atomic `deleteMany`. Rows that are neither
 * delivered nor abandoned (pending or claimed) are never touched, and rows at
 * or after the cutoff survive. Idempotent.
 */
export async function pruneMailQueue(
  now: Date,
  retentionDays: number,
): Promise<{ deleted: number }> {
  const cutoff = cutoffFor(now, retentionDays);
  const result = await prisma.mailQueueEntry.deleteMany({
    where: { OR: [{ deliveredAt: { lt: cutoff } }, { abandonedAt: { lt: cutoff } }] },
  });
  return { deleted: result.count };
}

/**
 * Deletes delivered bugmail digest entries strictly older than the retention
 * window in one atomic `deleteMany`. Delivered entries are terminal (the mail
 * is out — or deliberately dropped) and share the MTA mail queue's horizon;
 * pending or claimed entries are never touched. Idempotent.
 */
export async function prunePendingDigestEntries(
  now: Date,
  retentionDays: number,
): Promise<{ deleted: number }> {
  const cutoff = cutoffFor(now, retentionDays);
  const result = await prisma.pendingDigestEntry.deleteMany({
    where: { deliveredAt: { lt: cutoff } },
  });
  return { deleted: result.count };
}

/**
 * Resets the whine nag singleton's `lastNagDay` to null when it is strictly
 * before the retention cutoff's UTC day. The singleton row is never deleted or
 * created; a missing row, null marker, and today's or future markers stay
 * untouched.
 */
export async function pruneWhineNagState(
  now: Date,
  retentionDays: number,
): Promise<{ reset: number }> {
  const cutoffDay = cutoffFor(now, retentionDays).toISOString().slice(0, 10);
  const result = await prisma.whineNagState.updateMany({
    where: { id: 1, lastNagDay: { lt: cutoffDay } },
    data: { lastNagDay: null },
  });
  return { reset: result.count };
}

/**
 * One retention tick: reads both retention parameters once, then runs the
 * prunes independently so a value that disables one prune never blocks the
 * other. Delivered digest entries share the mail queue's horizon.
 */
export async function runRetention(
  now: Date,
): Promise<{ mailDeleted: number; digestDeleted: number; nagReset: number }> {
  const params = await getSystemParameterValues([
    MAIL_QUEUE_RETENTION_DAYS,
    WHINE_NAG_RETENTION_DAYS,
  ]);
  const mailDays = parseRetentionDays(params[MAIL_QUEUE_RETENTION_DAYS], now);
  const nagDays = parseRetentionDays(params[WHINE_NAG_RETENTION_DAYS], now);
  const mail = mailDays === null ? { deleted: 0 } : await pruneMailQueue(now, mailDays);
  const digest =
    mailDays === null ? { deleted: 0 } : await prunePendingDigestEntries(now, mailDays);
  const nag = nagDays === null ? { reset: 0 } : await pruneWhineNagState(now, nagDays);
  return { mailDeleted: mail.deleted, digestDeleted: digest.deleted, nagReset: nag.reset };
}

/**
 * `RETENTION_ENABLED` '1'/'0' is explicit; unset turns the scheduler on only in
 * production. `NODE_ENV=test` is a hard off switch, even with `RETENTION_ENABLED=1`.
 */
export function retentionEnabled(): boolean {
  if (process.env.NODE_ENV === 'test') return false;
  const explicit = process.env.RETENTION_ENABLED;
  if (explicit === '1') return true;
  if (explicit === '0') return false;
  return process.env.NODE_ENV === 'production';
}

/** Call from `server.ts` after `listen`, never from `buildApp()`. */
export function startRetentionScheduler(): void {
  if (!retentionEnabled()) return;
  const intervalMs = Number(process.env.RETENTION_INTERVAL_MS) || DEFAULT_RETENTION_INTERVAL_MS;
  const timer = setInterval(() => {
    void runRetention(new Date()).catch((error) => console.error('retention tick failed:', error));
  }, intervalMs);
  timer.unref();
}
