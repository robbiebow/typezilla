import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createDB } from 'mysql-memory-server';
import { createConnection } from 'mysql2/promise';

const SERVER_DIR = fileURLToPath(new URL('../../', import.meta.url));
const DB_NAME = 'bugzilla_test';

// mysql-memory-server does not export its DB type; infer it from createDB.
type MySQLDB = Awaited<ReturnType<typeof createDB>>;

let started: Promise<MySQLDB> | undefined;

/**
 * Starts mysql-memory-server once per process, creates `bugzilla_test`,
 * sets DATABASE_URL, then runs `prisma generate` and `prisma migrate deploy`.
 * Never uses `db push`. Safe to call repeatedly: returns the same instance.
 */
export function startMysqlOnce(): Promise<MySQLDB> {
  started ??= boot();
  return started;
}

async function boot(): Promise<MySQLDB> {
  const db = await createDB({ dbName: DB_NAME });
  process.env.DATABASE_URL = `mysql://root@127.0.0.1:${db.port}/${DB_NAME}`;

  const run = (cmd: string) =>
    execSync(cmd, { cwd: SERVER_DIR, env: process.env, stdio: 'pipe' });
  try {
    run('corepack pnpm exec prisma generate');
    run('corepack pnpm exec prisma migrate deploy');
  } catch (err) {
    const e = err as { stdout?: Buffer; stderr?: Buffer; message: string };
    throw new Error(
      `prisma setup failed: ${e.message}\n${e.stdout?.toString() ?? ''}\n${e.stderr?.toString() ?? ''}`,
    );
  }

  // The server also stops itself on process exit; this is a best-effort early stop.
  process.once('beforeExit', () => {
    void db.stop();
  });
  return db;
}

/** Truncates every application table (everything except `_prisma_migrations`). */
export async function truncateAll(): Promise<void> {
  const db = await startMysqlOnce();
  const conn = await createConnection({
    host: '127.0.0.1',
    port: db.port,
    user: db.username,
    password: '',
    database: DB_NAME,
  });
  try {
    const [rows] = await conn.query(
      `SELECT TABLE_NAME AS name FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE' AND TABLE_NAME <> '_prisma_migrations'`,
      [DB_NAME],
    );
    // FK checks off makes truncation order irrelevant.
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const { name } of rows as { name: string }[]) {
      await conn.query(`TRUNCATE TABLE \`${name}\``);
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
  } finally {
    await conn.end();
  }
}
