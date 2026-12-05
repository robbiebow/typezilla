/**
 * Regression: the shared integration reset (test/setup/integration.ts) truncates
 * the database, but with isolate:false the module singletons survive across that
 * worker's test files. State written by a previous test must not be observable
 * after the reset: cached parameter values (5s TTL), the test sent-mail buffer,
 * and cached shadow Prisma clients.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { shadowClientFor } from '../../src/infra/shadowDb';
import { getTransport, getSentMails } from '../../src/notifications/transport';
import {
  getSystemParameterValues,
  setSystemParameter,
} from '../../src/repositories/systemParameterRepository';
import { truncateAll } from '../helpers/db';
import { createTaxonomy, insertBug } from '../helpers/fixtures';

const shadowConfig = {
  host: '127.0.0.1',
  port: '3306',
  socket: '',
  database: 'state_reset_shadow',
};

let firstShadowClient: unknown;

describe('shared integration reset clears in-process state', () => {
  it('stores a parameter and primes the in-process read cache', async () => {
    await setSystemParameter('mailfrom', 'leaky@example.com');
    const values = await getSystemParameterValues(['mailfrom']);
    expect(values.mailfrom).toBe('leaky@example.com');
  });

  it("does not expose the previous test's cached parameter after the reset", async () => {
    const values = await getSystemParameterValues(['mailfrom']);
    // The stored row was truncated; only the registry default remains.
    expect(values.mailfrom).toBe('bugzilla-daemon');
  });

  it('sends a mail through the test transport', async () => {
    await getTransport().sendMail({ to: 'dest@example.com', subject: 's', text: 't' });
    expect(getSentMails()).toHaveLength(1);
  });

  it('clears previously sent mails on the reset', async () => {
    expect(getSentMails()).toHaveLength(0);
  });

  it('caches a shadow client for a config', () => {
    firstShadowClient = shadowClientFor(shadowConfig);
    expect(firstShadowClient).not.toBeNull();
    expect(shadowClientFor(shadowConfig)).toBe(firstShadowClient);
  });

  it('forgets cached shadow clients on the reset', () => {
    expect(firstShadowClient).toBeDefined();
    // Boolean comparison: PrismaClient is a recursive object that cannot be
    // rendered into an assertion failure message.
    expect(shadowClientFor(shadowConfig) === firstShadowClient).toBe(false);
  });
});

describe('truncateAll clears seeded table rows', () => {
  it('seeds a BugVote row and truncateAll removes it', async () => {
    const taxonomy = await createTaxonomy();
    const bug = await insertBug(taxonomy);
    await prisma.bugVote.create({ data: { bugId: bug.id, email: 'voter@x.io', count: 2 } });
    expect(await prisma.bugVote.count()).toBe(1);

    await truncateAll();

    expect(await prisma.bugVote.count()).toBe(0);
  });
});
