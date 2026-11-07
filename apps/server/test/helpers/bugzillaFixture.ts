import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type ConnectionOptions } from 'mysql2/promise';
import { startMysqlOnce } from './db';

const DB = 'bz5_source';
const FIXTURE_DIR = fileURLToPath(new URL('../fixtures/bugzilla5/', import.meta.url));

/** Creates the `bz5_source` scratch database from schema.sql and data.sql on the shared test server. */
export async function loadBugzillaFixture(): Promise<{ config: ConnectionOptions; drop: () => Promise<void> }> {
  const db = await startMysqlOnce();
  const base = { host: '127.0.0.1', port: db.port, user: db.username, password: '' };
  const withAdmin = async (fn: (c: Awaited<ReturnType<typeof createConnection>>) => Promise<void>, database?: string) => {
    const c = await createConnection({ ...base, database, multipleStatements: true });
    try {
      await fn(c);
    } finally {
      await c.end();
    }
  };
  await withAdmin(async (c) => {
    await c.query(`DROP DATABASE IF EXISTS ${DB}`);
    await c.query(`CREATE DATABASE ${DB}`);
  });
  await withAdmin(async (c) => {
    await c.query(readFileSync(`${FIXTURE_DIR}schema.sql`, 'utf8'));
    await c.query(readFileSync(`${FIXTURE_DIR}data.sql`, 'utf8'));
  }, DB);
  return {
    config: { ...base, database: DB },
    drop: () => withAdmin(async (c) => void (await c.query(`DROP DATABASE IF EXISTS ${DB}`))),
  };
}
