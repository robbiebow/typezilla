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

  // Throwaway data: trade durability for speed (fsync on every commit and DDL dominates test time).
  const tuning = await createConnection({
    host: '127.0.0.1',
    port: db.port,
    user: db.username,
    password: '',
  });
  try {
    await tuning.query('SET GLOBAL innodb_flush_log_at_trx_commit = 0');
    await tuning.query('SET GLOBAL sync_binlog = 0');
    await tuning.query('SET GLOBAL innodb_doublewrite = OFF');
  } finally {
    await tuning.end();
  }

  // The server also stops itself on process exit; this is a best-effort early stop.
  process.once('beforeExit', () => {
    void db.stop();
  });
  return db;
}

/**
 * Resets every application table (everything except `_prisma_migrations`) to empty,
 * with auto-increment counters back at 1. TRUNCATE costs ~135ms per table on InnoDB,
 * so this uses DELETE and only resets counters that have advanced.
 */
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
    // Statistics are cached by default; a stale AUTO_INCREMENT would skip a needed reset.
    await conn.query('SET SESSION information_schema_stats_expiry = 0');
    const [rows] = await conn.query(
      `SELECT TABLE_NAME AS name, AUTO_INCREMENT AS nextId FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE' AND TABLE_NAME <> '_prisma_migrations'`,
      [DB_NAME],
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
