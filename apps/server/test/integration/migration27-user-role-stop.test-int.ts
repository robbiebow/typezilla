/**
 * Migrations 27-28 (user role + impersonation stop). Contract (pv2-018 task 20):
 * hand-written migration `20260101000027_user_role` adds a `User.role`
 * VARCHAR(191) NOT NULL DEFAULT 'USER' column (role mapped from directory
 * groups), and `20260101000028_impersonation_stop` adds a nullable
 * `Session.actorSessionId` VARCHAR(191) (the acting admin's session, retained so
 * stopping an impersonation can restore it).
 * Scratch-DB pattern from migration25-voting.test-int.ts: replay 1-26 with data,
 * apply 27+.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const SCRATCH_DB = scratchDbName('migration27_scratch');
const FIRST_NEW = '20260101000027_';

const dirs = () =>
  readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

describe('migrations 27-28 (user role, impersonation stop, scratch DB)', () => {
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
    INSERT INTO User (id, email, passwordHash, isActive) VALUES (1, 'admin@x.io', 'x', 1), (2, 'target@x.io', 'x', 1);
    INSERT INTO Session (id, userId, expiresAt) VALUES ('session-a', 1, '2026-06-01 00:00:00');
  `;

  async function migrateAll(populate = false) {
    const all = dirs();
    await apply(all.filter((d) => d < FIRST_NEW));
    if (populate) await conn.query(POPULATE);
    const newer = all.filter((d) => d >= FIRST_NEW);
    expect(
      newer.length,
      'expected migration directories starting with 20260101000027_',
    ).toBeGreaterThan(1);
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

    const [users] = await conn.query('SELECT email FROM User WHERE id = 2');
    expect((users as { email: string }[])[0]!.email).toBe('target@x.io');
    const [sessions] = await conn.query("SELECT userId FROM Session WHERE id = 'session-a'");
    expect(Number((sessions as { userId: number }[])[0]!.userId)).toBe(1);
  });

  it("adds a role VARCHAR(191) NOT NULL DEFAULT 'USER' column to User", async () => {
    await migrateAll();

    const col = (await columns('User')).find((c) => c.name === 'role')!;
    expect([col.type, Number(col.len), col.nullable, col.default]).toEqual([
      'varchar',
      191,
      'NO',
      'USER',
    ]);
  });

  it('backfills the default role for existing users', async () => {
    await migrateAll(true);

    const [users] = await conn.query('SELECT role FROM User WHERE id = 1');
    expect((users as { role: string }[])[0]!.role).toBe('USER');
  });

  it('adds a nullable actorSessionId VARCHAR(191) column to Session', async () => {
    await migrateAll();

    const col = (await columns('Session')).find((c) => c.name === 'actorSessionId')!;
    expect([col.type, Number(col.len), col.nullable, col.default]).toEqual([
      'varchar',
      191,
      'YES',
      null,
    ]);
  });

  it('stores role and actorSessionId on new rows', async () => {
    await migrateAll(true);

    await conn.query("UPDATE User SET role = 'ADMIN' WHERE id = 1");
    await conn.query(
      "INSERT INTO Session (id, userId, expiresAt, impersonatedBy, actorSessionId) VALUES ('session-b', 2, '2026-06-01 00:00:00', 'admin@x.io', 'session-a')",
    );

    const [users] = await conn.query('SELECT role FROM User WHERE id = 1');
    expect((users as { role: string }[])[0]!.role).toBe('ADMIN');
    const [sessions] = await conn.query(
      "SELECT actorSessionId FROM Session WHERE id = 'session-b'",
    );
    expect((sessions as { actorSessionId: string }[])[0]!.actorSessionId).toBe('session-a');
  });
});
