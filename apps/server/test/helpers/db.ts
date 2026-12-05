import { createDB } from 'mysql-memory-server';
import { createConnection } from 'mysql2/promise';
import { inject } from 'vitest';
import { applyDurabilityTuning, runPrisma } from './mysqlServer';

declare module 'vitest' {
  interface ProvidedContext {
    /** MySQL server port, provided by the integration globalSetup (test/setup/global.ts). */
    mysqlPort: number;
    /** MySQL user for the shared test server. */
    mysqlUser: string;
  }
}

const DB_NAME = 'bugzilla_test';

// mysql-memory-server does not export its DB type; infer it from createDB.
type MySQLDB = Awaited<ReturnType<typeof createDB>>;

/**
 * Worker id used for per-worker schema names. Vitest sets VITEST_POOL_ID in each
 * fork worker (1..maxWorkers); fall back to the worker index, then '1'.
 */
export function resolveWorkerId(): string {
  return process.env.VITEST_POOL_ID ?? process.env.VITEST_WORKER_ID ?? '1';
}

/** Scratch/schemas base name suffixed with the worker id, e.g. `migration22_scratch_2`. */
export function scratchDbName(base: string, workerId: string | number = resolveWorkerId()): string {
  return `${base}_${workerId}`;
}

/** Schema name for one parallel worker, e.g. `bugzilla_test_2`. Pure and idempotent. */
export function schemaNameForWorker(workerId: string | number = resolveWorkerId()): string {
  return scratchDbName(DB_NAME, workerId);
}

/** The database segment of a `mysql://USER:PASSWORD@HOST:PORT/DATABASE` URL. */
function schemaNameFromUrl(url: string): string {
  return new URL(url).pathname.replace(/^\//, '');
}

export interface WorkerDbHandle {
  port: number;
  username: string;
  schema: string;
}

let started: Promise<WorkerDbHandle> | undefined;

/**
 * Connects this worker to its own schema on the MySQL server booted by the
 * integration globalSetup (port arrives via vitest provide/inject). Creates the
 * schema on demand (idempotent), sets DATABASE_URL, then runs
 * `prisma migrate deploy` against it once per worker process. Safe to call
 * repeatedly: returns the same instance.
 */
export function startMysqlOnceForWorker(): Promise<WorkerDbHandle> {
  started ??= bootWorkerDb();
  return started;
}

async function bootWorkerDb(): Promise<WorkerDbHandle> {
  const port = inject('mysqlPort') as number | undefined;
  const username = (inject('mysqlUser') as string | undefined) ?? 'root';
  if (port === undefined) {
    throw new Error(
      'mysqlPort not provided: the integration globalSetup must run before test files',
    );
  }
  const schema = schemaNameForWorker();
  process.env.DATABASE_URL = `mysql://${username}@127.0.0.1:${port}/${schema}`;

  // Worker-count safety: a worker that gets an unprepared schema creates it on demand.
  const admin = await createConnection({ host: '127.0.0.1', port, user: username, password: '' });
  try {
    await admin.query(`CREATE DATABASE IF NOT EXISTS \`${schema}\``);
  } finally {
    await admin.end();
  }

  runPrisma('corepack pnpm exec prisma migrate deploy');
  return { port, username, schema };
}

let standalone: Promise<MySQLDB> | undefined;

/**
 * Boots a standalone MySQL server with the `bugzilla_test` schema, sets
 * DATABASE_URL, then runs `prisma generate` and `prisma migrate deploy`.
 * For the Playwright e2e suite (apps/web/e2e), which runs outside vitest and so
 * has no globalSetup to share a server through. The integration suite uses
 * startMysqlOnceForWorker instead. Never uses `db push`. Safe to call repeatedly.
 */
export function startMysqlOnce(): Promise<MySQLDB> {
  standalone ??= bootStandalone();
  return standalone;
}

async function bootStandalone(): Promise<MySQLDB> {
  const db = await createDB({ dbName: DB_NAME });
  process.env.DATABASE_URL = `mysql://root@127.0.0.1:${db.port}/${DB_NAME}`;
  runPrisma('corepack pnpm exec prisma generate');
  runPrisma('corepack pnpm exec prisma migrate deploy');
  await applyDurabilityTuning(db.port, db.username);

  // The server also stops itself on process exit; this is a best-effort early stop.
  process.once('beforeExit', () => {
    void db.stop();
  });
  return db;
}

export type SqlConnection = {
  query: (sql: string, params?: unknown[]) => Promise<[unknown, unknown]>;
  end: () => Promise<void>;
};

export type TruncateDeps = {
  start: () => Promise<{ port: number; username: string }>;
  connect: (opts: {
    host: string;
    port: number;
    user: string;
    password: string;
    database: string;
  }) => Promise<SqlConnection>;
};

/**
 * The truncate connection needs `multipleStatements` so all TRUNCATEs ride one
 * round trip (MySQL has no multi-table TRUNCATE). Options are fixed here, so
 * every caller gets the same mode.
 */
function connectTruncate(opts: {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}): Promise<SqlConnection> {
  return createConnection({
    ...opts,
    multipleStatements: true,
  }) as unknown as Promise<SqlConnection>;
}

/**
 * Memoizes `connect` by schema so repeated resets reuse one connection instead
 * of opening (and closing) a session per test. A failed attempt is evicted so
 * the next call retries; `close()` ends every cached connection. Keys include
 * host/port/database, so parallel workers never share a connection.
 */
export function createCachedConnect(connectImpl: TruncateDeps['connect']): {
  connect: TruncateDeps['connect'];
  close: () => Promise<void>;
} {
  const cache = new Map<string, Promise<SqlConnection>>();
  const keyOf = (opts: Parameters<TruncateDeps['connect']>[0]) =>
    `${opts.host}:${opts.port}/${opts.database}`;

  return {
    connect: (opts) => {
      const key = keyOf(opts);
      let pending = cache.get(key);
      if (!pending) {
        pending = connectImpl(opts).catch((error: unknown) => {
          cache.delete(key);
          throw error;
        });
        cache.set(key, pending);
      }
      return pending;
    },
    close: async () => {
      const pending = [...cache.values()];
      cache.clear();
      await Promise.allSettled(pending.map(async (p) => (await p).end()));
    },
  };
}

const truncateConnections = createCachedConnect(connectTruncate);

const defaultDeps: TruncateDeps = {
  start: startMysqlOnceForWorker,
  connect: truncateConnections.connect,
};

/** Ends the worker's cached truncate connection (the integration setup calls this per file). */
export function closeTruncateConnection(): Promise<void> {
  return truncateConnections.close();
}

/**
 * Resets every application table (everything except `_prisma_migrations`) to empty
 * in the database named by DATABASE_URL. Only tables that need it are truncated:
 * one holding rows, or one whose auto-increment counter was raised by earlier
 * tests (so strict-id specs still see ids restart at 1). Counting every table in
 * one batched round trip and truncating only the dirty ones keeps a reset cheap
 * — a full 70-table TRUNCATE costs ~1.3s per test. TRUNCATE (not DELETE) resets
 * auto-increment without any ALTER TABLE (that DDL churn was a deadlock source),
 * and every dirty table's statement rides one multi-statement round trip with FK
 * checks off, so truncation order is irrelevant. Scoped to exactly one schema:
 * parallel workers each truncate only their own. Callers that inject `deps` own
 * the connection lifecycle; this function never ends it.
 */
export async function truncateAll(deps: TruncateDeps = defaultDeps): Promise<void> {
  const { port, username } = await deps.start();
  const schema = schemaNameFromUrl(process.env.DATABASE_URL ?? '');
  const conn = await deps.connect({
    host: '127.0.0.1',
    port,
    user: username,
    password: '',
    database: schema,
  });
  const [rows] = await conn.query(
    `SELECT TABLE_NAME AS name, AUTO_INCREMENT AS autoIncrement
     FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE' AND TABLE_NAME <> '_prisma_migrations'`,
    [schema],
  );
  const tables = (rows as { name: string; autoIncrement: string | null }[]).map((row) => ({
    name: row.name,
    autoIncrement: row.autoIncrement === null ? null : String(row.autoIncrement),
  }));
  if (tables.length === 0) return;

  // One round trip counts every table; the rowset per statement is in order.
  const counts = await conn.query(
    tables.map((t) => `SELECT COUNT(*) AS c FROM \`${t.name}\``).join('; '),
  );
  const rowsets = counts[0] as unknown as { c: number | string }[][];
  const dirty = tables.filter((table, index) => {
    const rowCount = Number(rowsets[index]?.[0]?.c ?? 0);
    // A raised counter means earlier tests used the table, so a strict-id spec
    // expects it back at 1 even though the table is currently empty.
    const raised = Number(table.autoIncrement ?? 0) > 1;
    return rowCount > 0 || raised;
  });
  if (dirty.length === 0) return;

  // FK checks off makes truncation order irrelevant.
  const statements = ['SET FOREIGN_KEY_CHECKS = 0'];
  for (const table of dirty) {
    statements.push(`TRUNCATE TABLE \`${table.name.replace(/`/g, '``')}\``);
  }
  statements.push('SET FOREIGN_KEY_CHECKS = 1');
  await conn.query(statements.join('; '));
}
