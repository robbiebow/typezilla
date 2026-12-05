/**
 * M4 Wave C task 10. Contract: hand-written migration `20260101000024_whining` creates
 * WhineSchedule, WhineRecipient, WhineSchedulerState (see docs/plans/pv1-014-m4-brief.md §2
 * decision 10):
 * - WhineSchedule(id, savedSearchId FK CASCADE, createdByUserId FK CASCADE, cadence
 *   ENUM('daily','weekly'), dayOfWeek NULL, hourUtc TINYINT default 9, isActive BOOL default 1,
 *   lastRunAt DATETIME NULL, createdAt; migration 30 adds claimToken VARCHAR(64) NULL and
 *   completedAt DATETIME NULL — the multi-instance claim/completion split)
 * - WhineRecipient(scheduleId FK CASCADE, email VARCHAR(255), PK(scheduleId, email))
 * - WhineSchedulerState(id TINYINT PK, lockedAt DATETIME NULL, lockedBy VARCHAR(64) NULL)
 * Deleting a saved search deletes its schedules (cascade), and deleting a user deletes
 * their schedules. Scratch-DB pattern from migration22-custom-fields.test-int.ts:
 * replay 1-23 with data, apply 24+.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const SCRATCH_DB = scratchDbName('migration24_scratch');
const FIRST_NEW = '20260101000024_';

const dirs = () =>
  readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

describe('migration 24 (whining, scratch DB)', () => {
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

  const POPULATE = `
    INSERT INTO User (id, email, passwordHash, isActive) VALUES (1, 'u@x.io', 'h', 1);
    INSERT INTO SavedSearch (id, userId, name, chart, isShared) VALUES (7, 1, 'kept', '[]', 0);
  `;

  async function migrateAll(populate = false) {
    const all = dirs();
    await apply(all.filter((d) => d < FIRST_NEW));
    if (populate) await conn.query(POPULATE);
    const newer = all.filter((d) => d >= FIRST_NEW);
    expect(
      newer.length,
      'expected a migration directory starting with 20260101000024_',
    ).toBeGreaterThan(0);
    await apply(newer);
  }

  const columns = async (table: string) => {
    const [rows] = await conn.query(
      `SELECT COLUMN_NAME AS name, DATA_TYPE AS type, COLUMN_TYPE AS columnType, CHARACTER_MAXIMUM_LENGTH AS len,
              IS_NULLABLE AS nullable
       FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION`,
      [SCRATCH_DB, table],
    );
    return rows as {
      name: string;
      type: string;
      columnType: string;
      len: number | null;
      nullable: string;
    }[];
  };

  /** Index name -> ordered column list, plus uniqueness. */
  const indexes = async (table: string) => {
    const [rows] = await conn.query(
      `SELECT INDEX_NAME AS idx, COLUMN_NAME AS col, NON_UNIQUE AS nonUnique
       FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY INDEX_NAME, SEQ_IN_INDEX`,
      [SCRATCH_DB, table],
    );
    const out: Record<string, { cols: string[]; unique: boolean }> = {};
    for (const r of rows as { idx: string; col: string; nonUnique: number }[]) {
      const e = out[r.idx] ?? { cols: [], unique: Number(r.nonUnique) === 0 };
      e.cols.push(r.col);
      out[r.idx] = e;
    }
    return Object.values(out);
  };
  const hasIndex = (idx: { cols: string[]; unique: boolean }[], cols: string[], unique?: boolean) =>
    idx.some(
      (i) => i.cols.join(',') === cols.join(',') && (unique === undefined || i.unique === unique),
    );

  const seedSchedule = async () => {
    await conn.query(
      "INSERT INTO WhineSchedule (savedSearchId, createdByUserId, cadence) VALUES (7, 1, 'daily')",
    );
  };

  it('applies cleanly on a populated database and keeps existing rows', async () => {
    await migrateAll(true);

    const [rows] = await conn.query('SELECT name FROM SavedSearch WHERE id = 7');
    expect((rows as { name: string }[])[0]!.name).toBe('kept');
  });

  it('creates the three tables', async () => {
    await migrateAll();

    const [rows] = await conn.query(
      `SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?
       AND TABLE_NAME IN ('WhineSchedule','WhineRecipient','WhineSchedulerState') ORDER BY TABLE_NAME`,
      [SCRATCH_DB],
    );
    expect((rows as { name: string }[]).map((r) => r.name)).toEqual([
      'WhineRecipient',
      'WhineSchedule',
      'WhineSchedulerState',
    ]);
  });

  it('gives WhineSchedule the brief columns, the migration 30 claim/completion columns and the M5 whine-graph columns', async () => {
    await migrateAll();

    expect((await columns('WhineSchedule')).map((c) => c.name)).toEqual([
      'id',
      'savedSearchId',
      'createdByUserId',
      'cadence',
      'dayOfWeek',
      'hourUtc',
      'isActive',
      'lastRunAt',
      'createdAt',
      'claimToken',
      'completedAt',
      'eventId',
      'runDay',
      'runTime',
      'runNext',
      'mailtoUserId',
      'mailtoGroupId',
    ]);
  });

  it('types cadence as an ENUM of daily and weekly', async () => {
    await migrateAll();

    const cadence = (await columns('WhineSchedule')).find((c) => c.name === 'cadence')!;
    expect(cadence.columnType).toBe("enum('daily','weekly')");
  });

  it('rejects an unknown cadence', async () => {
    await migrateAll(true);

    await expect(
      conn.query(
        "INSERT INTO WhineSchedule (savedSearchId, createdByUserId, cadence) VALUES (7, 1, 'monthly')",
      ),
    ).rejects.toThrow();
  });

  it('defaults hourUtc 9, isActive true, dayOfWeek and lastRunAt NULL', async () => {
    await migrateAll(true);
    await seedSchedule();

    const [rows] = await conn.query(
      'SELECT dayOfWeek, hourUtc, isActive, lastRunAt FROM WhineSchedule WHERE savedSearchId = 7',
    );
    const r = (rows as Record<string, unknown>[])[0]!;
    expect([r.dayOfWeek, Number(r.hourUtc), Number(r.isActive), r.lastRunAt]).toEqual([
      null,
      9,
      1,
      null,
    ]);
  });

  it('rejects a WhineSchedule for a nonexistent saved search (FK)', async () => {
    await migrateAll(true);

    await expect(
      conn.query(
        "INSERT INTO WhineSchedule (savedSearchId, createdByUserId, cadence) VALUES (99, 1, 'daily')",
      ),
    ).rejects.toThrow();
  });

  it('rejects a WhineSchedule for a nonexistent user (FK)', async () => {
    await migrateAll(true);

    await expect(
      conn.query(
        "INSERT INTO WhineSchedule (savedSearchId, createdByUserId, cadence) VALUES (7, 99, 'daily')",
      ),
    ).rejects.toThrow();
  });

  it('gives WhineRecipient the columns scheduleId, email VARCHAR(255) with a composite primary key', async () => {
    await migrateAll(true);

    expect((await columns('WhineRecipient')).map((c) => c.name)).toEqual(['scheduleId', 'email']);
    const email = (await columns('WhineRecipient')).find((c) => c.name === 'email')!;
    expect([email.type, Number(email.len)]).toEqual(['varchar', 255]);
    expect(hasIndex(await indexes('WhineRecipient'), ['scheduleId', 'email'], true)).toBe(true);
  });

  it('rejects a duplicate (scheduleId, email) recipient', async () => {
    await migrateAll(true);
    await seedSchedule();
    await conn.query("INSERT INTO WhineRecipient (scheduleId, email) VALUES (1, 'a@x.io')");

    await expect(
      conn.query("INSERT INTO WhineRecipient (scheduleId, email) VALUES (1, 'a@x.io')"),
    ).rejects.toThrow(/duplicate/i);
  });

  it('rejects a WhineRecipient for a nonexistent schedule (FK)', async () => {
    await migrateAll(true);

    await expect(
      conn.query("INSERT INTO WhineRecipient (scheduleId, email) VALUES (99, 'a@x.io')"),
    ).rejects.toThrow();
  });

  it('gives WhineDelivery the per-recipient completion record columns with a composite primary key', async () => {
    await migrateAll(true);

    expect((await columns('WhineDelivery')).map((c) => c.name)).toEqual([
      'scheduleId',
      'email',
      'completedAt',
    ]);
    const email = (await columns('WhineDelivery')).find((c) => c.name === 'email')!;
    expect([email.type, Number(email.len)]).toEqual(['varchar', 255]);
    expect((await columns('WhineDelivery')).find((c) => c.name === 'completedAt')!.nullable).toBe(
      'NO',
    );
    expect(hasIndex(await indexes('WhineDelivery'), ['scheduleId', 'email'], true)).toBe(true);
  });

  it('rejects a WhineDelivery for a nonexistent schedule (FK)', async () => {
    await migrateAll(true);

    await expect(
      conn.query(
        "INSERT INTO WhineDelivery (scheduleId, email, completedAt) VALUES (99, 'a@x.io', NOW(3))",
      ),
    ).rejects.toThrow();
  });

  it('cascades delivery records when the saved search is deleted', async () => {
    await migrateAll(true);
    await seedSchedule();
    await conn.query(
      "INSERT INTO WhineDelivery (scheduleId, email, completedAt) VALUES (1, 'a@x.io', NOW(3))",
    );

    await conn.query('DELETE FROM SavedSearch WHERE id = 7');

    const [d] = await conn.query('SELECT COUNT(*) AS n FROM WhineDelivery');
    expect(Number((d as { n: number }[])[0]!.n)).toBe(0);
  });

  it('gives WhineSchedulerState the brief columns with id TINYINT', async () => {
    await migrateAll();

    const cols = await columns('WhineSchedulerState');
    expect(cols.map((c) => c.name)).toEqual(['id', 'lockedAt', 'lockedBy']);
    expect(cols.find((c) => c.name === 'id')!.type).toBe('tinyint');
    expect(cols.find((c) => c.name === 'lockedAt')!.nullable).toBe('YES');
    expect(cols.find((c) => c.name === 'lockedBy')!.nullable).toBe('YES');
  });

  it('allows only one WhineSchedulerState row per id (singleton lock row)', async () => {
    await migrateAll();
    await conn.query('INSERT INTO WhineSchedulerState (id) VALUES (1)');

    await expect(conn.query('INSERT INTO WhineSchedulerState (id) VALUES (1)')).rejects.toThrow(
      /duplicate/i,
    );
  });

  it('cascades schedules and recipients when the saved search is deleted', async () => {
    await migrateAll(true);
    await seedSchedule();
    await conn.query("INSERT INTO WhineRecipient (scheduleId, email) VALUES (1, 'a@x.io')");

    await conn.query('DELETE FROM SavedSearch WHERE id = 7');

    const [s] = await conn.query('SELECT COUNT(*) AS n FROM WhineSchedule');
    const [r] = await conn.query('SELECT COUNT(*) AS n FROM WhineRecipient');
    expect([Number((s as { n: number }[])[0]!.n), Number((r as { n: number }[])[0]!.n)]).toEqual([
      0, 0,
    ]);
  });

  it('cascades schedules and recipients when the creating user is deleted', async () => {
    await migrateAll(true);
    await seedSchedule();
    await conn.query("INSERT INTO WhineRecipient (scheduleId, email) VALUES (1, 'a@x.io')");

    await conn.query('DELETE FROM User WHERE id = 1');

    const [s] = await conn.query('SELECT COUNT(*) AS n FROM WhineSchedule');
    const [r] = await conn.query('SELECT COUNT(*) AS n FROM WhineRecipient');
    expect([Number((s as { n: number }[])[0]!.n), Number((r as { n: number }[])[0]!.n)]).toEqual([
      0, 0,
    ]);
  });
});

describe('whine Prisma models', () => {
  it('round-trips WhineSchedule with recipients and the scheduler lock row', async () => {
    const { prisma } = await import('../../src/db');
    const { createUser } = await import('../helpers/fixtures');
    const { createSavedSearch } = await import('../../src/repositories/savedSearchRepository');
    const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];
    const user = await createUser();
    const saved = await createSavedSearch(user.id, 'n', chart);

    const schedule = await prisma.whineSchedule.create({
      data: { savedSearchId: saved.id, createdByUserId: user.id, cadence: 'daily', hourUtc: 14 },
    });
    await prisma.whineRecipient.create({ data: { scheduleId: schedule.id, email: user.email } });
    const state = await prisma.whineSchedulerState.create({ data: { id: 1 } });

    const back = await prisma.whineSchedule.findUniqueOrThrow({ where: { id: schedule.id } });
    const recipients = await prisma.whineRecipient.findMany({ where: { scheduleId: schedule.id } });
    expect([back.cadence, back.dayOfWeek, back.hourUtc, back.isActive, back.lastRunAt]).toEqual([
      'daily',
      null,
      14,
      true,
      null,
    ]);
    expect(recipients.map((r: { email: string }) => r.email)).toEqual([user.email]);
    expect([state.lockedAt, state.lockedBy]).toEqual([null, null]);
  });

  it('cascades the Prisma relation when the saved search is deleted', async () => {
    const { prisma } = await import('../../src/db');
    const { createUser } = await import('../helpers/fixtures');
    const { createSavedSearch } = await import('../../src/repositories/savedSearchRepository');
    const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];
    const user = await createUser();
    const saved = await createSavedSearch(user.id, 'n', chart);

    const schedule = await prisma.whineSchedule.create({
      data: { savedSearchId: saved.id, createdByUserId: user.id, cadence: 'daily' },
    });
    await prisma.whineRecipient.create({ data: { scheduleId: schedule.id, email: user.email } });

    await prisma.savedSearch.delete({ where: { id: saved.id } });

    expect(await prisma.whineSchedule.count({ where: { id: schedule.id } })).toBe(0);
    expect(await prisma.whineRecipient.count({ where: { scheduleId: schedule.id } })).toBe(0);
  });
});
