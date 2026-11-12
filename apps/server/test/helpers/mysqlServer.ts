import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createConnection } from 'mysql2/promise';

/** Shared MySQL boot plumbing for the test helpers and the integration globalSetup. */

export const SERVER_DIR = fileURLToPath(new URL('../../', import.meta.url));

/** Runs a `corepack pnpm exec ...` command in the server directory. */
export function runPrisma(cmd: string): void {
  try {
    execSync(cmd, { cwd: SERVER_DIR, env: process.env, stdio: 'pipe' });
  } catch (err) {
    const e = err as { stdout?: Buffer; stderr?: Buffer; message: string };
    throw new Error(
      `${cmd} failed: ${e.message}\n${e.stdout?.toString() ?? ''}\n${e.stderr?.toString() ?? ''}`,
    );
  }
}

/**
 * Throwaway data: trade durability for speed (fsync on every commit and DDL
 * dominates test time). One server-wide setting; apply once per server.
 */
export async function applyDurabilityTuning(port: number, username: string): Promise<void> {
  const tuning = await createConnection({ host: '127.0.0.1', port, user: username, password: '' });
  try {
    await tuning.query('SET GLOBAL innodb_flush_log_at_trx_commit = 0');
    await tuning.query('SET GLOBAL sync_binlog = 0');
    await tuning.query('SET GLOBAL innodb_doublewrite = OFF');
  } finally {
    await tuning.end();
  }
}
