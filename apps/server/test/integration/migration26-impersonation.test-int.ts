/**
 * Impersonation migration. Contract (pv2-018 task 9, wave 2): hand-written
 * migration `20260101000026_impersonation` adds a nullable `impersonatedBy`
 * actor-email column to `Session` (the acting admin whose session impersonates a
 * user) and to `BugActivity` (label on rows written while impersonating).
 * Scratch-DB pattern from migration25-voting.test-int.ts: replay 1-25 with data,
 * apply 26+.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const SCRATCH_DB = scratchDbName('migration26_scratch');
const FIRST_NEW = '20260101000026_';

const dirs = () =>
  readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

describe('migration 26 (impersonation, scratch DB)', () => {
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
    INSERT INTO User (id, email, passwordHash, isActive) VALUES (1, 'admin@x.io', 'x', 1), (2, 'target@x.io', 'x', 1);
    INSERT INTO Session (id, userId, expiresAt) VALUES ('session-a', 2, '2026-06-01 00:00:00');
    INSERT INTO BugActivity (bugId, actorEmail, field, oldValue, newValue)
      VALUES (7, 'admin@x.io', 'whiteboard', NULL, 'note');
  `;

  async function migrateAll(populate = false) {
    const all = dirs();
    await apply(all.filter((d) => d < FIRST_NEW));
    if (populate) await conn.query(POPULATE);
    const newer = all.filter((d) => d >= FIRST_NEW);
    expect(
      newer.length,
      'expected a migration directory starting with 20260101000026_',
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

  it('applies cleanly on a populated database and keeps existing rows', async () => {
    await migrateAll(true);

    const [bugs] = await conn.query('SELECT summary FROM Bug WHERE id = 7');
    expect((bugs as { summary: string }[])[0]!.summary).toBe('kept');
    const [sessions] = await conn.query("SELECT userId FROM Session WHERE id = 'session-a'");
    expect(Number((sessions as { userId: number }[])[0]!.userId)).toBe(2);
  });

  it('adds a nullable impersonatedBy VARCHAR(191) column to Session', async () => {
    await migrateAll();

    const col = (await columns('Session')).find((c) => c.name === 'impersonatedBy')!;
    expect([col.type, Number(col.len), col.nullable, col.default]).toEqual([
      'varchar',
      191,
      'YES',
      null,
    ]);
  });

  it('adds a nullable impersonatedBy VARCHAR(191) column to BugActivity', async () => {
    await migrateAll();

    const col = (await columns('BugActivity')).find((c) => c.name === 'impersonatedBy')!;
    expect([col.type, Number(col.len), col.nullable, col.default]).toEqual([
      'varchar',
      191,
      'YES',
      null,
    ]);
  });

  it('backfills NULL impersonatedBy for existing rows', async () => {
    await migrateAll(true);

    const [sessions] = await conn.query(
      "SELECT impersonatedBy FROM Session WHERE id = 'session-a'",
    );
    expect((sessions as { impersonatedBy: unknown }[])[0]!.impersonatedBy).toBeNull();
    const [acts] = await conn.query('SELECT impersonatedBy FROM BugActivity WHERE bugId = 7');
    expect((acts as { impersonatedBy: unknown }[])[0]!.impersonatedBy).toBeNull();
  });

  it('stores the acting admin on new impersonation sessions and activity rows', async () => {
    await migrateAll(true);

    await conn.query(
      "INSERT INTO Session (id, userId, expiresAt, impersonatedBy) VALUES ('session-b', 2, '2026-06-01 00:00:00', 'admin@x.io')",
    );
    await conn.query(
      `INSERT INTO BugActivity (bugId, actorEmail, field, oldValue, newValue, impersonatedBy)
       VALUES (7, 'admin@x.io', 'whiteboard', 'note', 'audit-note', 'admin@x.io')`,
    );

    const [sessions] = await conn.query(
      "SELECT impersonatedBy FROM Session WHERE id = 'session-b'",
    );
    expect((sessions as { impersonatedBy: string }[])[0]!.impersonatedBy).toBe('admin@x.io');
    const [acts] = await conn.query(
      "SELECT actorEmail, impersonatedBy FROM BugActivity WHERE newValue = 'audit-note'",
    );
    expect((acts as { actorEmail: string; impersonatedBy: string }[])[0]).toEqual({
      actorEmail: 'admin@x.io',
      impersonatedBy: 'admin@x.io',
    });
  });
});
