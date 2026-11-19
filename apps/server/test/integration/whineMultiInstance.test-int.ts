/**
 * Multi-instance whine claim semantics (task 3): `runDueWhines` is currently
 * single-instance by design — the global `WhineSchedulerState` tick lock serializes
 * ticks, and a per-schedule claim (`lastRunAt` advanced to the tick's `now`) makes each
 * period at-most-once. The semantics under test here are what a second instance needs:
 *
 * - Two ticks competing for the same due schedule (the first one crashing mid-send
 *   after claiming) produce exactly one send and exactly one `lastRunAt` update: the
 *   second tick reclaims the first tick's stale schedule claim (older than the claim
 *   timeout) and delivers the period itself.
 * - A schedule claim older than the timeout is reclaimable even when no second tick is
 *   in flight: a run at a later `now` re-sends the still-due period and re-stamps
 *   `lastRunAt`.
 * - A claim younger than the timeout is NOT reclaimable: the competing tick sends
 *   nothing, and the original tick's send is the only one (boundary guard).
 *
 * Two real Prisma connections are not feasible here (the scheduler uses the singleton
 * `prisma` from `src/db`), so competing instances are simulated with overlapping/
 * sequential `runDueWhines` calls against the same schedule — the claim races that
 * matter are the per-schedule ones, exactly as in whineScheduler.test-int.ts.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { prisma } from '../../src/db';
import { createSavedSearch } from '../../src/repositories/savedSearchRepository';
import { createWhine } from '../../src/repositories/whineRepository';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { createTaxonomy, createUser, insertBug } from '../helpers/fixtures';

const load = () => import(/* @vite-ignore */ '../../src/whine/scheduler');

/**
 * Transport control: a gate for the recipient's address lets a test hold one send
 * mid-flight (the tick has already claimed the schedule) and later decide whether that
 * held send completes (`open`) or crashes (`fail`), exactly like the gates in
 * whineScheduler.test-int.ts.
 */
const transportControl = vi.hoisted(() => ({
  gates: new Map<string, { hitNow: () => void; wait: Promise<void> }>(),
}));

vi.mock('../../src/notifications/transport', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/notifications/transport')>();
  const getTransport = (): import('../../src/notifications/transport').MailTransport => ({
    sendMail: (async (mail: { to?: unknown }) => {
      const to = String(mail.to);
      const gate = transportControl.gates.get(to);
      if (gate) {
        transportControl.gates.delete(to); // one-shot: holds the FIRST send ("the held send") only
        gate.hitNow();
        await gate.wait; // settles when the test opens or fails the held send
      }
      return original.getTransport().sendMail(mail as never);
    }) as unknown as import('../../src/notifications/transport').MailTransport['sendMail'],
  });
  return { ...original, getTransport };
});

/** Holds the send to `to` mid-flight; `hit` resolves once the send is attempted. */
function blockSend(to: string) {
  let hitNow!: () => void;
  const hit = new Promise<void>((resolve) => (hitNow = resolve));
  let settle!: (err?: Error) => void;
  const held = new Promise<void>((resolve, reject) => {
    settle = (err?: Error) => (err ? reject(err) : resolve());
  });
  void held.catch(() => {}); // the failing path is handled by the scheduler's containment
  transportControl.gates.set(to, { hitNow, wait: held });
  return { hit, open: () => settle(), fail: (err = new Error('smtp down')) => settle(err) };
}

const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];

/** Monday 2026-03-02, 09:05 UTC: a daily hourUtc=9 schedule with no previous run is due. */
const NOW = new Date('2026-03-02T09:05:00.000Z');
/** Monday 2026-03-02, 11:05 UTC: same daily period (slot 09:00), 2h after NOW. */
const LATER = new Date('2026-03-02T11:05:00.000Z');

beforeEach(() => {
  clearSentMails();
  transportControl.gates.clear();
});

/** A whiner, one recipient, one NEW bug and a due daily@9 schedule on it. */
let seedSeq = 0;
async function seedDueWhine() {
  const whiner = await createUser();
  const recipient = await createUser();
  const tax = await createTaxonomy(`mi${++seedSeq}`);
  await insertBug(tax, { status: 'NEW', summary: 'Crash on save' });
  const saved = await createSavedSearch(whiner.id, 'New bugs', chart);
  const whine = await createWhine(whiner.id, {
    savedSearchId: saved.id,
    recipients: [recipient.email],
    cadence: 'daily',
    hourUtc: 9,
  });
  return { whiner, recipient, saved, whine };
}

describe('runDueWhines — multi-instance claim semantics', () => {
  it('two competing ticks on one due schedule: a stale claim from a crashed tick is reclaimed, exactly one send and one lastRunAt update', async () => {
    const { recipient, whine } = await seedDueWhine();
    const gate = blockSend(recipient.email);
    const { runDueWhines } = await load();

    // Instance A claims the schedule and crashes mid-send (its send is held and will fail).
    const tickA = runDueWhines(NOW);
    await gate.hit; // A has claimed (lastRunAt = NOW) and is inside its send

    // Instance B, two hours later in the same period, reclaims A's stale schedule claim
    // (the tick lock is stale too) and delivers the period itself.
    await runDueWhines(LATER);

    // A's held send now fails — it must not deliver a second mail nor re-stamp lastRunAt.
    gate.fail();
    await tickA;

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(String(mails[0].to)).toBe(recipient.email);
    const row = await prisma.whineSchedule.findUnique({ where: { id: whine.id } });
    expect(row!.lastRunAt).toEqual(LATER); // one update: B's stamp, not overwritten by A
  });

  it('a schedule claim older than the claim timeout is reclaimable by a later tick', async () => {
    const { recipient, whine } = await seedDueWhine();
    // A previous instance claimed this period at 09:02 (after the 09:00 slot start, so
    // the period is claimed, not merely past) and crashed; the claim is now ~2h stale.
    await prisma.whineSchedule.update({
      where: { id: whine.id },
      data: { lastRunAt: new Date('2026-03-02T09:02:00.000Z') },
    });
    const { runDueWhines } = await load();

    await runDueWhines(LATER);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(String(mails[0].to)).toBe(recipient.email);
    const row = await prisma.whineSchedule.findUnique({ where: { id: whine.id } });
    expect(row!.lastRunAt).toEqual(LATER);
  });

  it('a claim younger than the claim timeout is not reclaimable by a competing tick (boundary)', async () => {
    const { recipient, whine } = await seedDueWhine();
    const gate = blockSend(recipient.email);
    const { runDueWhines } = await load();

    // Instance A claims the schedule and is mid-send.
    const tickA = runDueWhines(NOW);
    await gate.hit;

    // Instance B ten minutes later: the claim is fresh, so B must send nothing.
    await runDueWhines(new Date(NOW.getTime() + 10 * 60 * 1000));
    expect(getSentMails()).toHaveLength(0);

    // A completes its own send: exactly one mail, one lastRunAt stamp (A's).
    gate.open();
    await tickA;
    expect(getSentMails()).toHaveLength(1);
    expect(String(getSentMails()[0].to)).toBe(recipient.email);
    const row = await prisma.whineSchedule.findUnique({ where: { id: whine.id } });
    expect(row!.lastRunAt).toEqual(NOW);
  });

  it('a successful send is not re-sent by a later tick in the same period, even past the claim timeout', async () => {
    const { recipient, whine } = await seedDueWhine();
    const { runDueWhines } = await load();

    // The period is delivered successfully at 09:05 (one mail, claim stamped NOW).
    await runDueWhines(NOW);
    expect(getSentMails()).toHaveLength(1);

    // 95 minutes later, still inside the same daily period (slot 09:00): the stale-
    // reclaim branch must not fire for a claim whose send completed — the period is
    // already delivered, so no second claim, no second mail, no lastRunAt re-stamp.
    const later = new Date(NOW.getTime() + 95 * 60 * 1000);
    await runDueWhines(later);

    expect(getSentMails()).toHaveLength(1);
    expect(String(getSentMails()[0].to)).toBe(recipient.email);
    const row = await prisma.whineSchedule.findUnique({ where: { id: whine.id } });
    expect(row!.lastRunAt).toEqual(NOW);
  });
});
