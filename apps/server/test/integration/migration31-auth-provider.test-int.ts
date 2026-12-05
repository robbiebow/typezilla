/**
 * User.authProvider migration (reviewer Critical 4): hand-written migration
 * `20260101000031_auth_provider` adds `authProvider VARCHAR(191) NOT NULL
 * DEFAULT 'local'` to `User` — explicit account provenance. 'local' accounts are
 * registered (or imported) locally and keep their local credentials and role;
 * 'ldap' accounts are provisioned by the LDAP auth provider. Scratch-DB pattern
 * from migration29-user-locale.test-int.ts: replay 1-30 with data, apply 31+.
 * The local-account takeover defenses built on this column are covered by
 * test/unit/authLdap.test.ts.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const SCHEMA_FILE = fileURLToPath(new URL('../../prisma/schema.prisma', import.meta.url));
const SCRATCH_DB = scratchDbName('migration31_scratch');
const FIRST_NEW = '20260101000031_';

const dirs = () =>
  readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

describe('migration 31 (user auth provider, scratch DB)', () => {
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

  // Seeded at the prior migration (20260101000030): users existed before provenance did.
  const POPULATE = `
    INSERT INTO User (id, email, passwordHash, isActive) VALUES (1, 'admin@x.io', 'x', 1), (2, 'target@x.io', 'x', 1);
  `;

  async function migrateAll(populate = false) {
    const all = dirs();
    await apply(all.filter((d) => d < FIRST_NEW));
    if (populate) await conn.query(POPULATE);
    const newer = all.filter((d) => d >= FIRST_NEW);
    expect(
      newer.length,
      'expected a migration directory starting with 20260101000031_',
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

    const [users] = await conn.query('SELECT email FROM User ORDER BY id');
    expect((users as { email: string }[]).map((u) => u.email)).toEqual([
      'admin@x.io',
      'target@x.io',
    ]);
  });

  it("adds an authProvider VARCHAR(191) NOT NULL DEFAULT 'local' column to User", async () => {
    await migrateAll();

    const col = (await columns('User')).find((c) => c.name === 'authProvider')!;
    expect([col.type, Number(col.len), col.nullable, col.default]).toEqual([
      'varchar',
      191,
      'NO',
      'local',
    ]);
  });

  it('backfills pre-existing users to local provenance', async () => {
    await migrateAll(true);

    const [users] = await conn.query('SELECT id, authProvider FROM User ORDER BY id');
    expect((users as { id: number; authProvider: string }[]).map((u) => u.authProvider)).toEqual([
      'local',
      'local',
    ]);
  });

  it('defaults users created after the migration to local provenance', async () => {
    await migrateAll(true);

    await conn.query(
      "INSERT INTO User (id, email, passwordHash, isActive) VALUES (3, 'new@x.io', 'x', 1)",
    );
    const [users] = await conn.query('SELECT authProvider FROM User WHERE email = ?', ['new@x.io']);
    expect((users as { authProvider: string }[])[0]!.authProvider).toBe('local');
  });

  it('declares the Prisma field with default local on User', () => {
    const schema = readFileSync(SCHEMA_FILE, 'utf8');
    const model = /model User \{([\s\S]*?)\n\}/.exec(schema);
    expect(model, 'model User not found in schema.prisma').toBeTruthy();
    expect(model![1]).toMatch(/authProvider\s+String\s+@default\("local"\)/);
  });
});
