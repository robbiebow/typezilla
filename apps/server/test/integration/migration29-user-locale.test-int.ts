/**
 * User.locale migration (pv2-018 task 22): hand-written migration
 * `20260101000029_user_locale` adds `locale VARCHAR(191) NOT NULL DEFAULT 'en'`
 * to `User` (the user's preferred locale for UI strings and mail). Scratch-DB
 * pattern from migration26-impersonation.test-int.ts: replay 1-28 with data,
 * apply 29+. (The task said "next after 20260101000026"; concurrent tasks had
 * already taken 20260101000027/28, so the next free slot is used.)
 * Schema/API exposure of the field is covered by userLocale.test-int.ts
 * (GET /rest/user/:email).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const SCHEMA_FILE = fileURLToPath(new URL('../../prisma/schema.prisma', import.meta.url));
const SCRATCH_DB = scratchDbName('migration29_scratch');
const FIRST_NEW = '20260101000029_';

const dirs = () =>
  readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

describe('migration 29 (user locale, scratch DB)', () => {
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

  // Seeded at the prior migration (20260101000028): users existed before locale did.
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
      'expected a migration directory starting with 20260101000029_',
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

  it("adds a locale VARCHAR(191) NOT NULL DEFAULT 'en' column to User", async () => {
    await migrateAll();

    const col = (await columns('User')).find((c) => c.name === 'locale')!;
    expect([col.type, Number(col.len), col.nullable, col.default]).toEqual([
      'varchar',
      191,
      'NO',
      'en',
    ]);
  });

  it("backfills pre-existing users to 'en'", async () => {
    await migrateAll(true);

    const [users] = await conn.query('SELECT id, locale FROM User ORDER BY id');
    expect((users as { id: number; locale: string }[]).map((u) => u.locale)).toEqual(['en', 'en']);
  });

  it("defaults users created after the migration to 'en'", async () => {
    await migrateAll(true);

    await conn.query(
      "INSERT INTO User (id, email, passwordHash, isActive) VALUES (3, 'new@x.io', 'x', 1)",
    );
    const [users] = await conn.query("SELECT locale FROM User WHERE email = 'new@x.io'");
    expect((users as { locale: string }[])[0]!.locale).toBe('en');
  });

  it('declares the Prisma field with default en on User', () => {
    const schema = readFileSync(SCHEMA_FILE, 'utf8');
    const model = /model User \{([\s\S]*?)\n\}/.exec(schema);
    expect(model, 'model User not found in schema.prisma').toBeTruthy();
    expect(model![1]).toMatch(/locale\s+String\s+@default\("en"\)/);
  });
});
