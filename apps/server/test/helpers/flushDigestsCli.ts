/**
 * Throwaway entry point for the digest restart-durability spec
 * (test/integration/digestQueue.test-int.ts): a fresh process that flushes
 * pending bug digest entries from the database and exits — the restart half of
 * the persistence test. The child shares DATABASE_URL with the test worker.
 */
import { prisma } from '../../src/db';
import { flushBugDigests } from '../../src/notifications/bugmail';

try {
  await flushBugDigests();
} finally {
  await prisma.$disconnect();
  process.exit(0);
}
