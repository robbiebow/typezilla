/**
 * M5 digest production durability (task 84): the per-user bugmail digest queue
 * is durable (`PendingDigestEntry` rows), not the in-memory map.
 *
 * - Entries survive a restart: a fresh process flushes what an earlier process
 *   queued (a restart drops in-memory state; the DB does not).
 * - The per-user claim is atomic across instances: two competing flushes hand
 *   one user's entries to exactly one sender.
 * - A failed send is retried: the failed claim is released (the entry is
 *   pending again — not delivered) and the next flush redelivers.
 *
 * A real second server is not feasible in the suite (as in
 * whineMultiInstance.test-int.ts): the restart is a child process running the
 * same modules against the same schema, and the competing instances are
 * overlapping flushes against the same rows. Send failures are injected at the
 * transport seam (module mock), the same seam the whine multi-instance and the
 * bugmail digest unit specs use — `transport.send` contains SMTP failures on
 * the immediate path by design, so a deeper mock would never reach the flush.
 */
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { flushBugDigests, sendBugMail } from '../../src/notifications/bugmail';
import { createTaxonomy, createUser, insertBug } from '../helpers/fixtures';

const transportGate = vi.hoisted(() => ({ failNext: 0 }));
vi.mock('../../src/notifications/transport', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/notifications/transport')>();
  return {
    ...original,
    getTransport: () => ({
      sendMail: (async (mail: unknown) => {
        if (transportGate.failNext > 0) {
          transportGate.failNext--;
          throw new Error('send unavailable');
        }
        return original.getTransport().sendMail(mail as never);
      }) as ReturnType<typeof import('../../src/notifications/transport').getTransport>['sendMail'],
    }),
  };
});

const SERVER_DIR = fileURLToPath(new URL('../../', import.meta.url));

beforeEach(async () => {
  clearSentMails();
  transportGate.failNext = 0;
  await prisma.pendingDigestEntry.deleteMany();
});

/** A registered user whose bugmail is delivered as a digest. */
async function makeDigestUser() {
  const user = await createUser();
  await prisma.userSettingPreference.create({
    data: { userId: user.id, name: 'bugmail_delivery', value: 'digest' },
  });
  return user;
}

/** Queues `count` digest entries (one per bug, reporter = the digest user). */
async function enqueue(count: number, user: { email: string }) {
  const taxonomy = await createTaxonomy();
  const actor = await createUser();
  for (let i = 0; i < count; i++) {
    const bug = await insertBug(taxonomy, { reporterEmail: user.email });
    await sendBugMail(
      bug.id,
      actor.email,
      [
        {
          field: 'summary',
          oldValue: 'old',
          newValue: `digest-${i}`,
          createdAt: new Date(Date.UTC(2026, 0, 1, 10, i)),
        },
      ],
      'FIELD_CHANGE',
    );
  }
}

describe('durable digest queue (M5)', () => {
  it('persists pending entries across a process restart and delivers them from the DB', async () => {
    const user = await makeDigestUser();
    await enqueue(2, user);

    expect(getSentMails()).toHaveLength(0);
    const pending = await prisma.pendingDigestEntry.findMany();
    expect(pending).toHaveLength(2);
    expect(
      pending.every((r) => r.userId === user.id && r.deliveredAt === null && r.claimedAt === null),
    ).toBe(true);

    // A fresh process stands in for the restart: it shares no memory with this
    // one and can only deliver what the database holds.
    execSync('corepack pnpm exec tsx test/helpers/flushDigestsCli.ts', {
      cwd: SERVER_DIR,
      env: process.env,
      stdio: 'pipe',
      timeout: 120_000,
    });

    const after = await prisma.pendingDigestEntry.findMany();
    expect(after).toHaveLength(2);
    expect(after.every((r) => r.deliveredAt !== null)).toBe(true);
  });

  it('hands one user\'s pending entries to exactly one of two competing flushes', async () => {
    const user = await makeDigestUser();
    await enqueue(2, user);

    await Promise.all([flushBugDigests(), flushBugDigests()]);

    expect(getSentMails().map((m) => m.to)).toEqual([user.email]);
    const after = await prisma.pendingDigestEntry.findMany();
    expect(after.every((r) => r.deliveredAt !== null)).toBe(true);
  });

  it('retries a failed digest send on the next flush', async () => {
    const user = await makeDigestUser();
    await enqueue(1, user);
    transportGate.failNext = 1;
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await flushBugDigests();

    expect(getSentMails()).toHaveLength(0);
    const [row] = await prisma.pendingDigestEntry.findMany();
    // A failed send releases the claim: the entry is pending again, not
    // delivered.
    expect(row.deliveredAt).toBeNull();
    expect(row.claimedAt).toBeNull();
    expect(row.claimToken).toBeNull();

    await flushBugDigests();

    expect(getSentMails().map((m) => m.to)).toEqual([user.email]);
    const [done] = await prisma.pendingDigestEntry.findMany();
    expect(done.deliveredAt).not.toBeNull();
    errorSpy.mockRestore();
  });
});
