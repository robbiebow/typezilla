import { afterAll, beforeEach } from 'vitest';
import { closeTruncateConnection, startMysqlOnceForWorker, truncateAll } from '../helpers/db';

// Runs before each test file's imports, so DATABASE_URL (this worker's schema) is
// set before Prisma is instantiated.
await startMysqlOnceForWorker();

/**
 * truncateAll resets rows, not in-process state. With isolate:false the module
 * singletons below survive across that worker's test files, so the reset clears
 * them too: cached parameter values (5s TTL), cached shadow Prisma clients, and
 * the test sent-mail buffer. Imported dynamically, like src/db.ts, so DATABASE_URL
 * is set (above) before Prisma is instantiated.
 */
async function resetInProcessState(): Promise<void> {
  const { invalidateParameterCache } = await import(
    '../../src/repositories/systemParameterRepository'
  );
  const { closeShadowClients } = await import('../../src/infra/shadowDb');
  const { clearSentMails } = await import('../../src/notifications/transport');
  invalidateParameterCache();
  await closeShadowClients();
  clearSentMails();
}

beforeEach(async () => {
  await truncateAll();
  await resetInProcessState();
});

// With isolate:false this setup file re-runs per test file, so afterAll fires per file.
// The shared MySQL server must outlive it (stopped on process exit by helpers/db.ts);
// only the Prisma client is disconnected. src/db.ts is imported lazily so that
// DATABASE_URL is set (above) before the client is instantiated.
afterAll(async () => {
  await resetInProcessState();
  const { prisma } = await import('../../src/db');
  await prisma.$disconnect();
  // The cached truncate connection outlives resets but not this file.
  await closeTruncateConnection();
});
