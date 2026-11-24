import { startMysqlOnce } from '../../server/test/helpers/db';

export const API_PORT = 3001;

export default async function globalSetup(): Promise<void> {
  process.env.BCRYPT_ROUNDS = '4';
  // The full serial suite issues well over 600 requests per user per minute,
  // which would 429 the later specs; raise the per-user bucket for e2e only.
  process.env.RATE_LIMIT_AUTHED_MAX = '100000';
  const db = await startMysqlOnce(); // sets DATABASE_URL and migrates
  process.env.E2E_DB_PORT = String(db.port);
  process.env.API_URL = `http://localhost:${API_PORT}`;

  // Import after DATABASE_URL is set: the Prisma client reads it at import time.
  const { runSeed } = await import('../../server/src/db/seed');
  const { runSeedUsers } = await import('../../server/src/db/seedUsers');
  const { startServer } = await import('../../server/src/server');
  await runSeed();
  await runSeedUsers();
  const server = await startServer({ port: API_PORT });
  (globalThis as Record<string, unknown>).__e2e = { server, db };
}
