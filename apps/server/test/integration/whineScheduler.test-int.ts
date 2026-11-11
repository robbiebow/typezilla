/**
 * Contract for the scheduler (M4 Wave C tasks 15-16, see docs/plans/pv1-014-m4-brief.md
 * §2 decisions 13-15):
 * `src/whine/scheduler.ts` exports:
 * - `runDueWhines(now: Date): Promise<void>` — one tick with an injected clock. Sends through
 *   `getTransport()` from `notifications/transport.ts` (the capturing transport under
 *   NODE_ENV=test, exactly like bugmail). Never started by `buildApp()`; `server.ts` calls
 *   `startWhineScheduler()` after `listen` (task 17).
 * - `whineEnabled(): boolean` — env matrix, unit-tested in test/unit/whine/enabled.test.ts.
 * Behavior under test here:
 * - For every due ACTIVE schedule (isDue from @typezilla/shared whine/cadence), the saved
 *   search runs as `createdByUserId` (decision 15: Bugzilla runs whines as the whiner) and
 *   each remaining recipient gets one mail built by `buildWhineMail` (subject
 *   `[Whine] <name> (<total> bugs)`, top-20 rows, the run link).
 * - Inactive schedules, not-yet-due schedules, recipients with the WHINE preference
 *   disabled, and emails whose user was deleted are skipped (decision 11-12).
 * - Lock and duplicate-run protection (decision 14, task 16): the singleton
 *   `WhineSchedulerState` row (id=1) is claimed via a conditional UPDATE — a tick while the
 *   lock is held (lockedAt within the last hour) is a no-op; a stale lock (older than 1h)
 *   is reclaimed; the lock is released when the run ends. Each send additionally claims the
 *   schedule atomically (`UPDATE WhineSchedule SET lastRunAt=now WHERE id=? AND
 *   (lastRunAt IS NULL OR lastRunAt < cutoff)`, affected rows = 1 -> send), so a second
 *   run in the same period, or a restart after a crash mid-send, sends nothing (at-most-once).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { prisma } from '../../src/db';
import { setPreference } from '../../src/repositories/emailPreferenceRepository';
import { createSavedSearch } from '../../src/repositories/savedSearchRepository';
import { createWhine } from '../../src/repositories/whineRepository';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

const load = () => import(/* @vite-ignore */ '../../src/whine/scheduler');

const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];

/** Monday 2026-03-02, 09:05 UTC: a daily hourUtc=9 schedule with no previous run is due. */
const NOW = new Date('2026-03-02T09:05:00.000Z');

beforeEach(() => {
  clearSentMails();
});

/** A whiner, `recipientCount` recipients, one NEW bug and a due daily@9 schedule on it. */
async function seedDueWhine(recipientCount = 1, overrides: { hourUtc?: number } = {}) {
  const whiner = await createUser();
  const recipients = await Promise.all(
    Array.from({ length: recipientCount }, () => createUser()),
  );
  const tax = await createTaxonomy('w');
  await insertBug(tax, { status: 'NEW', summary: 'Crash on save' });
  const saved = await createSavedSearch(whiner.id, 'New bugs', chart);
  const whine = await createWhine(whiner.id, {
    savedSearchId: saved.id,
    recipients: recipients.map((r) => r.email),
    cadence: 'daily',
    hourUtc: overrides.hourUtc ?? 9,
  });
  return { whiner, recipients, saved, whine };
}

describe('runDueWhines — due schedules (task 15)', () => {
  it('sends one mail per recipient of a due schedule, built by buildWhineMail', async () => {
    const { recipients, saved } = await seedDueWhine(2);
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const mails = getSentMails();
    expect(mails).toHaveLength(2);
    expect(mails.map((m) => String(m.to)).sort()).toEqual(
      recipients.map((r) => r.email).sort(),
    );
    expect(mails[0].subject).toBe('[Whine] New bugs (1 bugs)');
    expect(String(mails[0].text)).toContain('Crash on save');
    expect(String(mails[0].text)).toContain(`/saved-searches/${saved.id}/run`);
    expect(mails[1].subject).toBe('[Whine] New bugs (1 bugs)');
  });

  it('skips an inactive schedule', async () => {
    const { whine } = await seedDueWhine();
    await prisma.whineSchedule.update({ where: { id: whine.id }, data: { isActive: false } });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails()).toEqual([]);
  });

  it('skips a daily schedule whose hour has not come yet', async () => {
    await seedDueWhine(1, { hourUtc: 10 });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails()).toEqual([]);
  });

  it('skips a weekly schedule whose day is not today', async () => {
    const whiner = await createUser();
    const recipient = await createUser();
    const tax = await createTaxonomy('w');
    await insertBug(tax, { status: 'NEW', summary: 'Crash on save' });
    const saved = await createSavedSearch(whiner.id, 'New bugs', chart);
    await createWhine(whiner.id, {
      savedSearchId: saved.id,
      recipients: [recipient.email],
      cadence: 'weekly',
      dayOfWeek: 5, // Friday; NOW is Monday
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails()).toEqual([]);
  });

  it('skips a schedule whose lastRunAt is in the future', async () => {
    const { whine } = await seedDueWhine();
    await prisma.whineSchedule.update({
      where: { id: whine.id },
      data: { lastRunAt: new Date(NOW.getTime() + 24 * 60 * 60 * 1000) },
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails()).toEqual([]);
  });

  it('skips a recipient who disabled the WHINE email preference', async () => {
    const { recipients } = await seedDueWhine(2);
    await setPreference(recipients[0].id, 'WHINE', false);
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(String(mails[0].to)).toBe(recipients[1].email);
  });

  it('skips a recipient email whose user was deleted', async () => {
    const { recipients } = await seedDueWhine(2);
    await prisma.user.delete({ where: { id: recipients[0].id } });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(String(mails[0].to)).toBe(recipients[1].email);
  });

  it('runs the search as createdByUserId (the whiner), not as the recipient', async () => {
    // The saved search belongs to a group member who can see the hidden bug; the whine is
    // created by a whiner outside the group; the recipient is also outside it. Only the
    // whiner's visibility may shape the mail (decision 15).
    const group = await createGroupRow('secret');
    const owner = await createUser();
    const whiner = await createUser();
    const recipient = await createUser();
    await addToGroup(owner.id, group.id);
    const open = await createTaxonomy('open');
    const hidden = await createTaxonomy('hidden');
    await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
    await insertBug(open, { status: 'NEW', summary: 'visible-to-everyone' });
    await insertBug(hidden, { status: 'NEW', summary: 'visible-only-to-the-secret-group' });
    const saved = await createSavedSearch(owner.id, 'All new', chart, true);
    await createWhine(whiner.id, { savedSearchId: saved.id, recipients: [recipient.email], cadence: 'daily' });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toBe('[Whine] All new (1 bugs)');
    expect(String(mails[0].text)).toContain('visible-to-everyone');
    expect(String(mails[0].text)).not.toContain('visible-only-to-the-secret-group');
  });
});

describe('runDueWhines — lock and duplicate-run protection (task 16, decision 14)', () => {
  /** Holds the singleton lock row with the given lockedAt/lockedBy (a missing row counts as free). */
  const holdLock = (lockedAt: Date, lockedBy = 'other-tick') =>
    prisma.whineSchedulerState.upsert({
      where: { id: 1 },
      create: { id: 1, lockedAt, lockedBy },
      update: { lockedAt, lockedBy },
    });

  it('is a no-op while another tick holds the lock', async () => {
    const { whine } = await seedDueWhine();
    await holdLock(new Date(NOW.getTime() - 5 * 60 * 1000)); // held 5 min ago, well under 1h
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails()).toEqual([]);
    expect(
      (await prisma.whineSchedule.findUnique({ where: { id: whine.id } }))!.lastRunAt,
    ).toBeNull();
  });

  it('does not reclaim a lock that is exactly 1h old', async () => {
    await seedDueWhine();
    await holdLock(new Date(NOW.getTime() - 60 * 60 * 1000));
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails()).toEqual([]);
  });

  it('reclaims a stale lock older than 1h and sends', async () => {
    await seedDueWhine();
    await holdLock(new Date(NOW.getTime() - 2 * 60 * 60 * 1000));
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails()).toHaveLength(1);
  });

  it('releases the lock when the run ends', async () => {
    await seedDueWhine();
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const state = await prisma.whineSchedulerState.findUnique({ where: { id: 1 } });
    expect(state?.lockedAt ?? null).toBeNull();
  });

  it('sends nothing on a second run in the same period (per-schedule lastRunAt claim)', async () => {
    await seedDueWhine();
    const { runDueWhines } = await load();

    await runDueWhines(NOW);
    expect(getSentMails()).toHaveLength(1);

    await runDueWhines(new Date(NOW.getTime() + 10 * 60 * 1000));
    expect(getSentMails()).toHaveLength(1);
  });

  it('does not resend a period that was claimed before a mid-send crash', async () => {
    // The tick claimed the schedule (lastRunAt = now) but crashed before sending.
    const { whine } = await seedDueWhine();
    await prisma.whineSchedule.update({ where: { id: whine.id }, data: { lastRunAt: NOW } });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails()).toEqual([]);
  });
});
