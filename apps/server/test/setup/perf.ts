import { afterAll } from 'vitest';
import { closeTruncateConnection, startMysqlOnceForWorker } from '../helpers/db';

// The benchmark seeds its fixture once in `beforeAll`; unlike the integration
// setup this file deliberately does NOT truncate between tests, otherwise the
// 100k-bug dataset (and the login session) would be wiped before measuring.
await startMysqlOnceForWorker();

afterAll(async () => {
  const { prisma } = await import('../../src/db');
  await prisma.$disconnect();
  await closeTruncateConnection();
});
