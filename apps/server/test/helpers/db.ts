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
    throw new Error('mysqlPort not provided: the integration globalSetup must run before test files');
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

const defaultDeps: TruncateDeps = {
  start: startMysqlOnceForWorker,
  connect: (opts) => createConnection(opts) as unknown as Promise<SqlConnection>,
};

/**
 * Resets every application table (everything except `_prisma_migrations`) to empty
 * in the database named by DATABASE_URL, with auto-increment counters back at 1.
 * TRUNCATE costs ~135ms per table on InnoDB, so this uses DELETE and only resets
 * counters that have advanced. Scoped to exactly one schema: parallel workers each
 * truncate only their own.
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
  try {
    // Statistics are cached by default; a stale AUTO_INCREMENT would skip a needed reset.
    await conn.query('SET SESSION information_schema_stats_expiry = 0');
    const [rows] = await conn.query(
      `SELECT TABLE_NAME AS name, AUTO_INCREMENT AS nextId FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE' AND TABLE_NAME <> '_prisma_migrations'`,
      [schema],
    );
    // FK checks off makes deletion order irrelevant.
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const { name, nextId } of rows as { name: string; nextId: number | null }[]) {
      await conn.query(`DELETE FROM \`${name}\``);
      if (nextId !== null && Number(nextId) > 1) {
        await conn.query(`ALTER TABLE \`${name}\` AUTO_INCREMENT = 1`);
      }
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
  } finally {
    await conn.end();
  }
}
