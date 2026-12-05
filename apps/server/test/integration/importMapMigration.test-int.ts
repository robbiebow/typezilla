/**
 * Contract for M2 task 1: hand-written migration `20260101000021_import_map` creates
 * `ImportMap(entity VARCHAR(32), sourceId INT, targetId INT, PRIMARY KEY (entity, sourceId))`.
 * Scratch-DB pattern from migration20-parity-fields.test-int.ts: replay 1-20, populate, apply 21+.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection } from 'mysql2/promise';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const SCRATCH_DB = scratchDbName('migration21_scratch');
const FIRST_NEW = '20260101000021_';

const dirs = () =>
  readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

describe('migration 21 (ImportMap, scratch DB)', () => {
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

  async function migrateAll() {
    const all = dirs();
    await apply(all.filter((d) => d < FIRST_NEW));
    const newer = all.filter((d) => d >= FIRST_NEW);
    expect(
      newer.length,
      'expected a migration directory starting with 20260101000021_',
    ).toBeGreaterThan(0);
    await apply(newer);
  }

  const columns = async () => {
    const [rows] = await conn.query(
      `SELECT COLUMN_NAME AS name, DATA_TYPE AS type, CHARACTER_MAXIMUM_LENGTH AS len, IS_NULLABLE AS nullable, COLUMN_KEY AS key_
       FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'ImportMap' ORDER BY ORDINAL_POSITION`,
      [SCRATCH_DB],
    );
    return rows as {
      name: string;
      type: string;
      len: number | null;
      nullable: string;
      key_: string;
    }[];
  };

  it('applies cleanly on a populated database and keeps existing rows', async () => {
    const all = dirs();
    await apply(all.filter((d) => d < FIRST_NEW));
    await conn.query(`
      INSERT INTO Classification (id, name) VALUES (1, 'C');
      INSERT INTO Product (id, name, classificationId) VALUES (1, 'P', 1);
      INSERT INTO Component (id, name, productId, defaultAssignee) VALUES (1, 'K', 1, 'a@x.io');
      INSERT INTO Version (id, name, productId) VALUES (1, 'v1', 1);
      INSERT INTO Bug (id, productId, componentId, versionId, summary, status, reporterEmail)
        VALUES (7, 1, 1, 1, 'kept', 'NEW', 'r@x.io');
    `);
    const newer = all.filter((d) => d >= FIRST_NEW);
    expect(
      newer.length,
      'expected a migration directory starting with 20260101000021_',
    ).toBeGreaterThan(0);

    await apply(newer);

    const [rows] = await conn.query('SELECT summary FROM Bug WHERE id = 7');
    expect((rows as { summary: string }[])[0]!.summary).toBe('kept');
  });

  it('creates the ImportMap table with columns entity, sourceId, targetId', async () => {
    await migrateAll();

    expect((await columns()).map((c) => c.name)).toEqual(['entity', 'sourceId', 'targetId']);
  });

  it('makes entity a VARCHAR(32)', async () => {
    await migrateAll();

    const entity = (await columns()).find((c) => c.name === 'entity')!;
    expect([entity.type, Number(entity.len)]).toEqual(['varchar', 32]);
  });

  it('makes sourceId and targetId non-null INT', async () => {
    await migrateAll();

    const cols = (await columns()).filter((c) => c.name !== 'entity');
    expect(cols.map((c) => [c.type, c.nullable])).toEqual([
      ['int', 'NO'],
      ['int', 'NO'],
    ]);
  });

  it('has PRIMARY KEY (entity, sourceId)', async () => {
    await migrateAll();

    const [rows] = await conn.query(
      `SELECT COLUMN_NAME AS name FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'ImportMap' AND INDEX_NAME = 'PRIMARY' ORDER BY SEQ_IN_INDEX`,
      [SCRATCH_DB],
    );
    expect((rows as { name: string }[]).map((r) => r.name)).toEqual(['entity', 'sourceId']);
  });

  it('rejects a duplicate (entity, sourceId) insert', async () => {
    await migrateAll();
    await conn.query("INSERT INTO ImportMap (entity, sourceId, targetId) VALUES ('user', 1, 10)");

    await expect(
      conn.query("INSERT INTO ImportMap (entity, sourceId, targetId) VALUES ('user', 1, 11)"),
    ).rejects.toThrow(/duplicate/i);
  });

  it('allows the same sourceId under a different entity', async () => {
    await migrateAll();
    await conn.query("INSERT INTO ImportMap (entity, sourceId, targetId) VALUES ('user', 1, 10)");

    await expect(
      conn.query("INSERT INTO ImportMap (entity, sourceId, targetId) VALUES ('group', 1, 10)"),
    ).resolves.toBeDefined();
  });
});

describe('ImportMap Prisma model', () => {
  it('round-trips a row through the generated client', async () => {
    const { prisma } = await import('../../src/db');

    await prisma.importMap.create({ data: { entity: 'user', sourceId: 3, targetId: 30 } });

    const row = await prisma.importMap.findUnique({
      where: { entity_sourceId: { entity: 'user', sourceId: 3 } },
    });
    expect(row?.targetId).toBe(30);
  });
});
