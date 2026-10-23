import { afterAll, beforeEach } from 'vitest';
import { startMysqlOnce, truncateAll } from '../helpers/db';

// Runs before each test file's imports, so DATABASE_URL is set before Prisma is instantiated.
await startMysqlOnce();

beforeEach(async () => {
  await truncateAll();
});

// With isolate:false this setup file re-runs per test file, so afterAll fires per file.
// The shared MySQL server must outlive it (stopped on process exit by helpers/db.ts);
// only the Prisma client is disconnected. src/db.ts is loaded lazily because it may not exist yet.
afterAll(async () => {
  try {
    const mod = await import('../../src/db');
    await mod.prisma.$disconnect();
  } catch {
    // src/db.ts missing or not yet connected: nothing to disconnect.
  }
});
