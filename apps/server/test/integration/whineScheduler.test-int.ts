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
import { beforeEach, describe, expect, it, vi } from 'vitest';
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

/**
 * Transport control for the interleaving and failure tests below. The wrapper delegates
 * to the real capturing transport, so `getSentMails`/`clearSentMails` behave exactly as
 * before for every test; only addresses registered via `blockSend`/`failSend` deviate.
 */
const transportControl = vi.hoisted(() => ({
  gates: new Map<string, { hitNow: () => void; open: Promise<void> }>(),
  failures: new Map<string, { error: Error; attempts: number }>(),
}));

vi.mock('../../src/notifications/transport', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/notifications/transport')>();
  const getTransport = (): import('../../src/notifications/transport').MailTransport => ({
    sendMail: (async (mail: { to?: unknown }) => {
      const to = String(mail.to);
      const failure = transportControl.failures.get(to);
      if (failure) {
        failure.attempts += 1;
        throw failure.error;
      }
      const gate = transportControl.gates.get(to);
      if (gate) {
        gate.hitNow();
        await gate.open;
      }
      return original.getTransport().sendMail(mail as never);
    }) as unknown as import('../../src/notifications/transport').MailTransport['sendMail'],
  });
  return { ...original, getTransport };
});

/** Blocks the send to `to` until `open()`; `hit` resolves once the send is attempted. */
function blockSend(to: string) {
  let hitNow!: () => void;
  let open!: () => void;
  const hit = new Promise<void>((resolve) => (hitNow = resolve));
  const gate = new Promise<void>((resolve) => (open = resolve));
  transportControl.gates.set(to, { hitNow, open: gate });
  return { hit, open };
}

/** Makes the send to `to` throw; the returned object counts the attempts. */
function failSend(to: string, error = new Error('smtp down')) {
  const failure = { error, attempts: 0 };
  transportControl.failures.set(to, failure);
  return failure;
}

const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];

/** Monday 2026-03-02, 09:05 UTC: a daily hourUtc=9 schedule with no previous run is due. */
const NOW = new Date('2026-03-02T09:05:00.000Z');

beforeEach(() => {
  clearSentMails();
  transportControl.gates.clear();
  transportControl.failures.clear();
});

/** A whiner, `recipientCount` recipients, one NEW bug and a due daily@9 schedule on it. */
let seedSeq = 0;
async function seedDueWhine(recipientCount = 1, overrides: { hourUtc?: number } = {}) {
  const whiner = await createUser();
  const recipients = await Promise.all(Array.from({ length: recipientCount }, () => createUser()));
  const tax = await createTaxonomy(`w${++seedSeq}`); // unique: one test may seed several whines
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
    expect(mails.map((m) => String(m.to)).sort()).toEqual(recipients.map((r) => r.email).sort());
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

  it('sends on the tick for a weekly schedule whose dayOfWeek is today and whose hour has passed', async () => {
    const whiner = await createUser();
    const recipient = await createUser();
    const tax = await createTaxonomy('wdue');
    await insertBug(tax, { status: 'NEW', summary: 'Crash on save' });
    const saved = await createSavedSearch(whiner.id, 'New bugs', chart);
    await createWhine(whiner.id, {
      savedSearchId: saved.id,
      recipients: [recipient.email],
      cadence: 'weekly',
      dayOfWeek: 1, // Monday (ISO); NOW is Monday 2026-03-02 09:05 UTC, past the 09:00 slot
      hourUtc: 9,
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(String(mails[0].to)).toBe(recipient.email);
    expect(mails[0].subject).toBe('[Whine] New bugs (1 bugs)');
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
    await createWhine(whiner.id, {
      savedSearchId: saved.id,
      recipients: [recipient.email],
      cadence: 'daily',
    });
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

describe('runDueWhines — per-schedule failure containment (M4 review finding 3)', () => {
  it('a send that throws for one schedule does not block the rest of the tick and its period stays claimed', async () => {
    // Seeded first so the failing send is attempted before the healthy schedule's send.
    const failing = await seedDueWhine();
    const failure = failSend(failing.recipients[0].email);
    const healthy = await seedDueWhine();
    const { runDueWhines } = await load();

    await runDueWhines(NOW); // resolves despite the throwing send

    expect(failure.attempts).toBe(1);
    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(String(mails[0].to)).toBe(healthy.recipients[0].email);

    // At-most-once (decision 14): the failed period stays claimed, so a re-run sends nothing for it.
    await runDueWhines(new Date(NOW.getTime() + 10 * 60 * 1000));
    expect(getSentMails()).toHaveLength(1);
    const row = await prisma.whineSchedule.findUnique({ where: { id: failing.whine.id } });
    expect(row!.lastRunAt).not.toBeNull();
  });
});

describe('runDueWhines — imported (event-based) schedules (M5 gate)', () => {
  /**
   * Seeds the graph the importer produces: a whine event with one query per search
   * and a schedule with `savedSearchId: null` (the event is its source of searches).
   */
  async function seedImportedSchedule(
    opts: {
      onlyIfResults?: boolean;
      searchNames?: string[];
      mailtoUserId?: number;
      mailtoGroupId?: number;
    } = {},
  ) {
    const whiner = await createUser();
    const tax = await createTaxonomy(`wi${++seedSeq}`);
    await insertBug(tax, { status: 'NEW', summary: 'imported whine bug' });
    const searches = await Promise.all(
      (opts.searchNames ?? ['Imported search']).map((name) =>
        createSavedSearch(whiner.id, name, chart),
      ),
    );
    const event = await prisma.whineEvent.create({
      data: {
        ownerUserId: whiner.id,
        subject: 'Imported whine',
        body: 'imported body',
        mailIfNoBugs: !(opts.onlyIfResults ?? false),
        queries: {
          create: searches.map((s, i) => ({ savedSearchId: s.id, sortKey: i, title: s.name })),
        },
      },
    });
    const schedule = await prisma.whineSchedule.create({
      data: {
        savedSearchId: null,
        createdByUserId: whiner.id,
        cadence: 'daily',
        hourUtc: 9,
        eventId: event.id,
        mailtoUserId: opts.mailtoUserId ?? null,
        mailtoGroupId: opts.mailtoGroupId ?? null,
      },
    });
    return { whiner, event, schedule, searches };
  }

  it('runs the event searches and mails the mailto user, named, with the run link', async () => {
    const recipient = await createUser();
    const { searches } = await seedImportedSchedule({ mailtoUserId: recipient.id });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(String(mails[0].to)).toBe(recipient.email);
    expect(mails[0].subject).toBe('[Whine] Imported search (1 bugs)');
    expect(String(mails[0].text)).toContain('imported whine bug');
    expect(String(mails[0].text)).toContain(`/saved-searches/${searches[0].id}/run`);
  });

  it("runs each search as its recipient, never the whiner's wider visibility", async () => {
    // The event owner (whiner) sits in a secret group that sees a second NEW bug;
    // the mailto recipient is outside it. Only the recipient's visibility may shape the mail.
    const ownerGroup = await prisma.group.findUnique({ where: { name: 'whine-imported-secret2' } });
    const group = ownerGroup ?? (await createGroupRow('whine-imported-secret2'));
    const recipient = await createUser();
    const whiner = await createUser();
    await addToGroup(whiner.id, group.id);
    const open = await createTaxonomy('wio');
    const hidden = await createTaxonomy('wih');
    await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
    await insertBug(open, { status: 'NEW', summary: 'imported-visible-to-everyone' });
    await insertBug(hidden, {
      status: 'NEW',
      summary: 'imported-visible-only-to-the-secret-group',
    });
    const search = await createSavedSearch(whiner.id, 'All new', chart, true);
    const event = await prisma.whineEvent.create({
      data: {
        ownerUserId: whiner.id,
        mailIfNoBugs: true,
        queries: { create: [{ savedSearchId: search.id, sortKey: 0, title: search.name }] },
      },
    });
    await prisma.whineSchedule.create({
      data: {
        savedSearchId: null,
        createdByUserId: whiner.id,
        cadence: 'daily',
        hourUtc: 9,
        eventId: event.id,
        mailtoUserId: recipient.id,
      },
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toBe('[Whine] All new (1 bugs)');
    expect(String(mails[0].text)).toContain('imported-visible-to-everyone');
    expect(String(mails[0].text)).not.toContain('imported-visible-only-to-the-secret-group');
  });

  it('applies the event only-if-results policy: mails when there are bugs, nothing when empty', async () => {
    const withResults = await createUser();
    await seedImportedSchedule({ onlyIfResults: true, mailtoUserId: withResults.id });
    const empty = await createUser();
    // The event's search matches no bug: a regexp summary filter that nothing in the
    // test satisfies, so the only-if-results policy must suppress the mail.
    const whiner2 = await createUser();
    const emptyChart: BooleanChart = [
      [{ field: 'summary', operator: 'regexp', value: 'no-such-bug-in-this-test' }],
    ];
    const search2 = await createSavedSearch(whiner2.id, 'Imported empty', emptyChart);
    const event2 = await prisma.whineEvent.create({
      data: {
        ownerUserId: whiner2.id,
        mailIfNoBugs: false,
        queries: { create: [{ savedSearchId: search2.id, sortKey: 0, title: search2.name }] },
      },
    });
    await prisma.whineSchedule.create({
      data: {
        savedSearchId: null,
        createdByUserId: whiner2.id,
        cadence: 'daily',
        hourUtc: 9,
        eventId: event2.id,
        mailtoUserId: empty.id,
      },
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(String(mails[0].to)).toBe(withResults.email);
  });

  it('names every event search as a section of one mail', async () => {
    const recipient = await createUser();
    const { searches } = await seedImportedSchedule({
      mailtoUserId: recipient.id,
      searchNames: ['First imported', 'Second imported'],
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    expect(String(mails[0].to)).toBe(recipient.email);
    expect(mails[0].subject).toBe('[Whine] First imported, Second imported (2 bugs)');
    expect(String(mails[0].text)).toContain('First imported');
    expect(String(mails[0].text)).toContain('Second imported');
    expect(String(mails[0].text)).toContain(`/saved-searches/${searches[1].id}/run`);
  });

  it('skips a disabled or inactive imported mailto user', async () => {
    const disabled = await createUser();
    await prisma.user.update({
      where: { id: disabled.id },
      data: { disabledText: 'account disabled' },
    });
    const inactive = await createUser({ active: false });
    await seedImportedSchedule({ mailtoUserId: disabled.id });
    await seedImportedSchedule({ mailtoUserId: inactive.id });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails()).toEqual([]);
  });
});

describe('runDueWhines — direct and group recipient filtering (M5 review finding)', () => {
  it('skips disabled and inactive direct recipients', async () => {
    const whiner = await createUser();
    const active = await createUser();
    const inactive = await createUser({ active: false });
    const disabled = await createUser();
    await prisma.user.update({
      where: { id: disabled.id },
      data: { disabledText: 'account disabled' },
    });

    const tax = await createTaxonomy(`wd${++seedSeq}`);
    await insertBug(tax, { status: 'NEW', summary: 'direct mail' });
    const saved = await createSavedSearch(whiner.id, 'Direct mail', chart);
    await createWhine(whiner.id, {
      savedSearchId: saved.id,
      recipients: [active.email, inactive.email, disabled.email],
      cadence: 'daily',
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails().map((m) => String(m.to))).toEqual([active.email]);
  });
  it('expands the recipient group but skips disabled and inactive accounts', async () => {
    // The whiner is an admin (blessed authorization), so the group may be mailed without membership.
    const whiner = await createUser();
    const adminGroup =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(whiner.id, adminGroup.id);

    const group = await createGroupRow('whine-disabled-members');
    const active = await createUser();
    const inactive = await createUser({ active: false });
    const disabled = await createUser();
    await prisma.user.update({
      where: { id: disabled.id },
      data: { disabledText: 'account disabled' },
    });
    await addToGroup(active.id, group.id);
    await addToGroup(inactive.id, group.id);
    await addToGroup(disabled.id, group.id);

    const tax = await createTaxonomy(`wd${++seedSeq}`);
    await insertBug(tax, { status: 'NEW', summary: 'group mail' });
    const saved = await createSavedSearch(whiner.id, 'Group mail', chart);
    await createWhine(whiner.id, {
      savedSearchId: saved.id,
      recipients: [],
      recipientGroupIds: [group.id],
      cadence: 'daily',
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails().map((m) => String(m.to))).toEqual([active.email]);
  });
});

describe('runDueWhines — per-recipient completion (M5 review finding)', () => {
  it('a partial failure re-mails only the failed recipients when the period is retried', async () => {
    const { recipients, whine } = await seedDueWhine(2);
    const [a, b] = recipients;
    const failure = failSend(b.email);
    const { runDueWhines } = await load();

    await runDueWhines(NOW); // A is mailed, B fails; the period stays claimed-but-uncompleted
    expect(failure.attempts).toBe(1);
    expect(getSentMails().map((m) => String(m.to))).toEqual([a.email]);
    clearSentMails();

    // The send recovers, and the tick runs past the 90-minute claim TTL: the same period
    // is retried and B must be re-mailed, but A's successful send is never repeated.
    transportControl.failures.delete(b.email);
    await runDueWhines(new Date(NOW.getTime() + 95 * 60 * 1000));

    expect(getSentMails().map((m) => String(m.to))).toEqual([b.email]);
    const row = await prisma.whineSchedule.findUnique({ where: { id: whine.id } });
    expect(row!.completedAt).not.toBeNull();
  });
});

describe('runDueWhines — stale lock reclaim vs. late release (M4 review finding 2)', () => {
  it("a stale tick's late release does not clear the lock of the tick that reclaimed it", async () => {
    const T = NOW; // tick A claims at 09:05
    const T1 = new Date(NOW.getTime() + 61 * 60 * 1000); // tick B reclaims the stale lock at 10:06
    const T2 = new Date(NOW.getTime() + 65 * 60 * 1000); // tick C at 10:10 must be a no-op

    const a = await seedDueWhine(1, { hourUtc: 9 });
    const b = await seedDueWhine(1, { hourUtc: 10 });
    const blockA = blockSend(a.recipients[0].email);
    const blockB = blockSend(b.recipients[0].email);
    const { runDueWhines } = await load();

    const tickA = runDueWhines(T);
    await blockA.hit; // A holds the lock and is mid-send

    const tickB = runDueWhines(T1);
    await blockB.hit; // B reclaimed A's stale lock and is mid-send

    // Due at the 10:00 slot but seeded only after both ticks listed their schedules, so a
    // send for it proves that some tick claimed the lock after B.
    const later = await seedDueWhine(1, { hourUtc: 10 });

    blockA.open(); // A finishes; its late release must not clear B's lock
    await tickA;

    const state = await prisma.whineSchedulerState.findUnique({ where: { id: 1 } });
    expect(state?.lockedAt).toEqual(T1); // B's lock survives A's release

    await runDueWhines(T2); // third tick while B still holds the lock: a no-op
    expect(getSentMails().map((m) => String(m.to))).toEqual([a.recipients[0].email]);
    const laterRow = await prisma.whineSchedule.findUnique({ where: { id: later.whine.id } });
    expect(laterRow!.lastRunAt).toBeNull();

    blockB.open();
    await tickB;
    expect(
      getSentMails()
        .map((m) => String(m.to))
        .sort(),
    ).toEqual([a.recipients[0].email, b.recipients[0].email].sort());
  });
});
