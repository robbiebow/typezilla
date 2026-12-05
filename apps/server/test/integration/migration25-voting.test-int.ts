/**
 * M5 Wave 1 task 1 (RED). Contract: hand-written migration `20260101000025_voting`
 * (see docs/plans/pv1-017-m5-brief.md §2, wave 1):
 * - `BugVote(bugId, email, count)` with composite primary key `(bugId, email)`,
 *   `email VARCHAR(191)` (BugCc convention, no user FK), `count INT NOT NULL DEFAULT 1`,
 *   FK to `Bug(id) ON DELETE CASCADE`.
 * - `Product.votesPerUser` and `Product.votesToConfirm` INT NOT NULL DEFAULT 0.
 * - `Bug.votesTotal` INT NOT NULL DEFAULT 0.
 * - Existing rows backfilled to the 0 defaults; deleting a bug cascades its votes.
 * Scratch-DB pattern from migration22-custom-fields.test-int.ts: replay 1-24 with
 * data, apply 25+.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const SCRATCH_DB = scratchDbName('migration25_scratch');
const FIRST_NEW = '20260101000025_';

const dirs = () =>
  readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

describe('migration 25 (voting, scratch DB)', () => {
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
    INSERT INTO Classification (id, name) VALUES (1, 'C');
    INSERT INTO Product (id, name, classificationId) VALUES (1, 'P', 1);
    INSERT INTO Component (id, name, productId, defaultAssignee) VALUES (1, 'K', 1, 'a@x.io');
    INSERT INTO Version (id, name, productId) VALUES (1, 'v1', 1);
    INSERT INTO Bug (id, productId, componentId, versionId, summary, status, reporterEmail)
      VALUES (7, 1, 1, 1, 'kept', 'NEW', 'r@x.io');
  `;

  async function migrateAll(populate = false) {
    const all = dirs();
    await apply(all.filter((d) => d < FIRST_NEW));
    if (populate) await conn.query(POPULATE);
    const newer = all.filter((d) => d >= FIRST_NEW);
    expect(
      newer.length,
      'expected a migration directory starting with 20260101000025_',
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

  it('applies cleanly on a populated database and keeps existing rows', async () => {
    await migrateAll(true);

    const [rows] = await conn.query('SELECT summary FROM Bug WHERE id = 7');
    expect((rows as { summary: string }[])[0]!.summary).toBe('kept');
  });

  it('creates the BugVote table', async () => {
    await migrateAll();

    const [rows] = await conn.query(
      `SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'BugVote'`,
      [SCRATCH_DB],
    );
    expect(rows as { name: string }[]).toHaveLength(1);
  });

  it('gives BugVote the columns bugId, email, count with PK (bugId, email)', async () => {
    await migrateAll();

    expect((await columns('BugVote')).map((c) => c.name)).toEqual(['bugId', 'email', 'count']);
    expect(hasIndex(await indexes('BugVote'), ['bugId', 'email'], true)).toBe(true);
  });

  it('indexes BugVote.email for the product-budget lookup', async () => {
    await migrateAll();

    expect(hasIndex(await indexes('BugVote'), ['email'], false)).toBe(true);
  });

  it('types email VARCHAR(191)', async () => {
    await migrateAll();

    const email = (await columns('BugVote')).find((c) => c.name === 'email')!;
    expect([email.type, Number(email.len)]).toEqual(['varchar', 191]);
  });

  it('defaults count to 1', async () => {
    await migrateAll(true);
    await conn.query("INSERT INTO BugVote (bugId, email) VALUES (7, 'v@x.io')");

    const [rows] = await conn.query(
      "SELECT count FROM BugVote WHERE bugId = 7 AND email = 'v@x.io'",
    );
    expect(Number((rows as { count: number }[])[0]!.count)).toBe(1);
  });

  it('rejects a duplicate (bugId, email) vote', async () => {
    await migrateAll(true);
    await conn.query("INSERT INTO BugVote (bugId, email) VALUES (7, 'v@x.io')");

    await expect(
      conn.query("INSERT INTO BugVote (bugId, email) VALUES (7, 'v@x.io')"),
    ).rejects.toThrow(/duplicate/i);
  });

  it('rejects a vote for a nonexistent bug (FK)', async () => {
    await migrateAll();

    await expect(
      conn.query("INSERT INTO BugVote (bugId, email) VALUES (99, 'v@x.io')"),
    ).rejects.toThrow();
  });

  it('cascades BugVote rows when the bug is deleted', async () => {
    await migrateAll(true);
    await conn.query(
      "INSERT INTO BugVote (bugId, email, count) VALUES (7, 'a@x.io', 2), (7, 'b@x.io', 1)",
    );

    await conn.query('DELETE FROM Bug WHERE id = 7');

    const [rows] = await conn.query('SELECT COUNT(*) AS n FROM BugVote');
    expect(Number((rows as { n: number }[])[0]!.n)).toBe(0);
  });

  it('adds votesPerUser and votesToConfirm to Product as INT NOT NULL DEFAULT 0', async () => {
    await migrateAll();

    const by = Object.fromEntries((await columns('Product')).map((c) => [c.name, c]));
    for (const name of ['votesPerUser', 'votesToConfirm']) {
      expect([by[name]!.type, by[name]!.nullable, Number(by[name]!.default)]).toEqual([
        'int',
        'NO',
        0,
      ]);
    }
  });

  it('adds votesTotal to Bug as INT NOT NULL DEFAULT 0', async () => {
    await migrateAll();

    const col = (await columns('Bug')).find((c) => c.name === 'votesTotal')!;
    expect([col.type, col.nullable, Number(col.default)]).toEqual(['int', 'NO', 0]);
  });

  it('backfills 0 for existing Product and Bug rows', async () => {
    await migrateAll(true);

    const [p] = await conn.query('SELECT votesPerUser, votesToConfirm FROM Product WHERE id = 1');
    const prod = (p as Record<string, unknown>[])[0]!;
    expect([Number(prod.votesPerUser), Number(prod.votesToConfirm)]).toEqual([0, 0]);

    const [b] = await conn.query('SELECT votesTotal FROM Bug WHERE id = 7');
    expect(Number((b as { votesTotal: number }[])[0]!.votesTotal)).toBe(0);
  });
});
