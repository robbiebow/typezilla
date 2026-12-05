import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type ConnectionOptions } from 'mysql2/promise';
import { expect } from 'vitest';
import { scratchDbName, startMysqlOnceForWorker } from './db';

const LEGACY_DB = 'bz5_source';
const FIXTURE_DIR = fileURLToPath(new URL('../fixtures/bugzilla5/', import.meta.url));

/**
 * Scratch database name for the Bugzilla fixture, suffixed per worker so parallel
 * workers never collide on DROP/CREATE. One reservation: bugzillaFixture.test-int.ts
 * contract-pins the literal 'bz5_source' in its assertions, so that file keeps the
 * legacy name — no other file ever uses that exact name, so its checks stay race-free.
 */
function fixtureDbName(): string {
  const testPath = expect.getState().testPath ?? '';
  return testPath.endsWith('bugzillaFixture.test-int.ts') ? LEGACY_DB : scratchDbName(LEGACY_DB);
}

/** Creates the fixture scratch database from schema.sql and data.sql on the shared test server. */
export async function loadBugzillaFixture(): Promise<{
  config: ConnectionOptions;
  drop: () => Promise<void>;
}> {
  const db = await startMysqlOnceForWorker();
  const name = fixtureDbName();
  const base = { host: '127.0.0.1', port: db.port, user: db.username, password: '' };
  const withAdmin = async (
    fn: (c: Awaited<ReturnType<typeof createConnection>>) => Promise<void>,
    database?: string,
  ) => {
    const c = await createConnection({ ...base, database, multipleStatements: true });
    try {
      await fn(c);
    } finally {
      await c.end();
    }
  };
  await withAdmin(async (c) => {
    await c.query(`DROP DATABASE IF EXISTS ${name}`);
    await c.query(`CREATE DATABASE ${name}`);
  });
  await withAdmin(async (c) => {
    await c.query(readFileSync(`${FIXTURE_DIR}schema.sql`, 'utf8'));
    await c.query(readFileSync(`${FIXTURE_DIR}data.sql`, 'utf8'));
  }, name);
  return {
    config: { ...base, database: name },
    drop: () => withAdmin(async (c) => void (await c.query(`DROP DATABASE IF EXISTS ${name}`))),
  };
}
