import { afterAll, beforeEach } from 'vitest';
import { startMysqlOnceForWorker, truncateAll } from '../helpers/db';

// Runs before each test file's imports, so DATABASE_URL (this worker's schema) is
// set before Prisma is instantiated.
await startMysqlOnceForWorker();

beforeEach(async () => {
  await truncateAll();
});

// With isolate:false this setup file re-runs per test file, so afterAll fires per file.
// The shared MySQL server must outlive it (stopped on process exit by helpers/db.ts);
// only the Prisma client is disconnected. src/db.ts is imported lazily so that
// DATABASE_URL is set (above) before the client is instantiated.
afterAll(async () => {
  const { prisma } = await import('../../src/db');
  await prisma.$disconnect();
});
