/**
 * Whine claim/completion migration (reviewer Critical 2): hand-written migration
 * `20260101000030_whine_claim_completion` adds `claimToken VARCHAR(64) NULL` and
 * `completedAt DATETIME(3) NULL` to `WhineSchedule`, separating the in-flight claim
 * state from successful completion: a crashed tick's claim (token set, `completedAt`
 * NULL) is reclaimable once stale, while a completed period (`completedAt` at or after
 * the period slot) is never re-sent. Scratch-DB pattern from
 * migration29-user-locale.test-int.ts: replay 1-29 with data, apply 30+.
 * Scheduler semantics are covered by whineMultiInstance.test-int.ts and
 * whineScheduler.test-int.ts.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const SCHEMA_FILE = fileURLToPath(new URL('../../prisma/schema.prisma', import.meta.url));
const SCRATCH_DB = scratchDbName('migration30_scratch');
const FIRST_NEW = '20260101000030_';

const dirs = () =>
  readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

describe('migration 30 (whine claim/completion, scratch DB)', () => {
  let conn: Connection;

  const apply = async (names: string[]) => {
    for (const d of names)
      await conn.query(readFileSync(`${MIGRATIONS_DIR}${d}/migration.sql`, 'utf8'));
  };

  beforeEach(async () => {
    const db = await startMysqlOnceForWorker();
    const admin = await createConnection({
      host: '127.0.0.1',
      port: db.port,
      user: db.username,
      password: '',
    });
    await admin.query(`DROP DATABASE IF EXISTS ${SCRATCH_DB}`);
    await admin.query(`CREATE DATABASE ${SCRATCH_DB}`);
    await admin.end();
    conn = await createConnection({
      host: '127.0.0.1',
      port: db.port,
      user: db.username,
      password: '',
      database: SCRATCH_DB,
      multipleStatements: true,
    });
  });

  afterEach(async () => {
    await conn.end();
    const db = await startMysqlOnceForWorker();
    const admin = await createConnection({
      host: '127.0.0.1',
      port: db.port,
      user: db.username,
      password: '',
    });
    await admin.query(`DROP DATABASE IF EXISTS ${SCRATCH_DB}`);
    await admin.end();
  });

  // Seeded at the prior migration (20260101000029): schedules existed before the
  // claim/completion split. Schedule 1 carries a crashed tick's claim stamp (lastRunAt
  // inside a period slot), schedule 2 has never run.
  const POPULATE = `
    INSERT INTO User (id, email, passwordHash, isActive) VALUES (1, 'u@x.io', 'h', 1);
    INSERT INTO SavedSearch (id, userId, name, chart, isShared) VALUES (7, 1, 'kept', '[]', 0);
    INSERT INTO WhineSchedule (id, savedSearchId, createdByUserId, cadence, hourUtc, lastRunAt)
      VALUES (1, 7, 1, 'daily', 9, '2026-03-02 09:02:00.000'), (2, 7, 1, 'daily', 10, NULL);
  `;

  async function migrateAll(populate = false) {
    const all = dirs();
    await apply(all.filter((d) => d < FIRST_NEW));
    if (populate) await conn.query(POPULATE);
    const newer = all.filter((d) => d >= FIRST_NEW);
    expect(
      newer.length,
      'expected a migration directory starting with 20260101000030_',
    ).toBeGreaterThan(0);
    await apply(newer);
  }

  const columns = async (table: string) => {
    const [rows] = await conn.query(
      `SELECT COLUMN_NAME AS name, DATA_TYPE AS type, COLUMN_TYPE AS columnType, CHARACTER_MAXIMUM_LENGTH AS len,
              IS_NULLABLE AS nullable, COLUMN_DEFAULT AS \`default\`
       FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION`,
      [SCRATCH_DB, table],
    );
    return rows as {
      name: string;
      type: string;
      columnType: string;
      len: number | null;
      nullable: string;
      default: unknown;
    }[];
  };

  it('applies cleanly on a database seeded at the prior migration and keeps existing rows', async () => {
    await migrateAll(true);

    const [rows] = await conn.query(
      "SELECT id, DATE_FORMAT(lastRunAt, '%Y-%m-%d %H:%i:%s') AS lastRunAt FROM WhineSchedule ORDER BY id",
    );
    const schedules = rows as { id: number; lastRunAt: string | null }[];
    expect(schedules.map((s) => s.id)).toEqual([1, 2]);
    expect(schedules[0]!.lastRunAt).toBe('2026-03-02 09:02:00');
    expect(schedules[1]!.lastRunAt).toBeNull();
  });

  it('adds claimToken VARCHAR(64) NULL and completedAt DATETIME(3) NULL to WhineSchedule', async () => {
    await migrateAll();

    const claimToken = (await columns('WhineSchedule')).find((c) => c.name === 'claimToken')!;
    expect([claimToken.type, Number(claimToken.len), claimToken.nullable]).toEqual([
      'varchar',
      64,
      'YES',
    ]);
    const completedAt = (await columns('WhineSchedule')).find((c) => c.name === 'completedAt')!;
    expect([completedAt.columnType, completedAt.nullable]).toEqual(['datetime(3)', 'YES']);
  });

  it('backfills claimToken and completedAt to NULL on pre-existing schedules', async () => {
    await migrateAll(true);

    const [rows] = await conn.query(
      'SELECT claimToken, completedAt FROM WhineSchedule ORDER BY id',
    );
    for (const r of rows as { claimToken: unknown; completedAt: unknown }[]) {
      expect([r.claimToken, r.completedAt]).toEqual([null, null]);
    }
  });

  it('leaves schedules created after the migration claimable and uncompleted by default', async () => {
    await migrateAll(true);

    await conn.query(
      "INSERT INTO WhineSchedule (savedSearchId, createdByUserId, cadence) VALUES (7, 1, 'weekly')",
    );
    const [rows] = await conn.query(
      "SELECT claimToken, completedAt FROM WhineSchedule WHERE cadence = 'weekly'",
    );
    const r = (rows as { claimToken: unknown; completedAt: unknown }[])[0]!;
    expect([r.claimToken, r.completedAt]).toEqual([null, null]);
  });

  it('declares the Prisma fields as nullable claimToken and completedAt on WhineSchedule', () => {
    const schema = readFileSync(SCHEMA_FILE, 'utf8');
    const model = /model WhineSchedule \{([\s\S]*?)\n\}/.exec(schema);
    expect(model, 'model WhineSchedule not found in schema.prisma').toBeTruthy();
    expect(model![1]).toMatch(/claimToken\s+String\?\s+@db\.VarChar\(64\)/);
    expect(model![1]).toMatch(/completedAt\s+DateTime\?/);
  });
});
