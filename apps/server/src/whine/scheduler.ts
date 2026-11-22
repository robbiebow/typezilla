/**
 * Whine scheduler (M4 Wave C, tasks 15-17; docs/plans/pv1-014-m4-brief.md §2
 * decisions 13-15). One tick = `runDueWhines(now)`, clock injected. Never started by
 * `buildApp()`: `server.ts` calls `startWhineScheduler()` after `listen`.
 *
 * Due/claim semantics (decision 14): a schedule's period slot is today's `hourUtc`:00 UTC
 * (daily) or the `dayOfWeek`@`hourUtc` slot of the current ISO week, Mon-Sun (weekly).
 * Claim state and successful completion are separate (migration 30): each due schedule is
 * claimed atomically — `UPDATE WhineSchedule SET lastRunAt=now, claimToken=t WHERE id=?
 * AND (completedAt IS NULL OR completedAt < slot) AND (lastRunAt IS NULL OR lastRunAt <
 * slot OR lastRunAt < now - CLAIM_TTL)` — and mailed only when the claim wins, so
 * overlapping ticks and re-runs send at most once per period. `lastRunAt` doubles as the
 * claim stamp: a claim younger than `CLAIM_TTL_MS` belongs to a tick that may still be
 * sending, but an older one is a crashed tick's leftover and is reclaimed (and the period
 * re-sent) by a competing tick. A send that completes stamps `completedAt` (and `lastRunAt`,
 * guarded by `claimToken` so a superseded tick cannot), which makes the period final: a
 * successful send is never re-sent, however stale its claim looks. The singleton
 * `WhineSchedulerState` row (id=1) is claimed for the tick
 * (`lockedAt IS NULL OR lockedAt < now - 1h`, strict) and released when the run ends —
 * but only by the tick that owns it (`lockedBy` matches), so a stale tick's late release
 * cannot clear the lock of a newer tick that reclaimed it.
 */
import { randomUUID } from 'node:crypto';
import { prisma } from '../db';
import { getSystemParameter } from '../repositories/systemParameterRepository';
import { getPreferencesForUsers } from '../repositories/emailPreferenceRepository';
import { runSavedSearch } from '../repositories/savedSearchRepository';
import { buildWhineMail, MAIL_ROW_CAP } from './mail';

const LOCK_ID = 1;
const LOCK_TTL_MS = 60 * 60 * 1000;
/**
 * Stale timeout for the per-schedule claim (the multi-instance token). A claim this old
 * is reclaimed by the next tick; a younger one is respected. Strictly longer than the
 * tick-lock TTL (61min+) so a slow-but-alive tick's claim outlives its lock, and well
 * under a period so a crashed tick's period is re-delivered within the same slot.
 */
const CLAIM_TTL_MS = 90 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_INTERVAL_MS = 5 * 60 * 1000;
const MAIL_COLUMNS = ['id', 'status', 'priority', 'summary'];

interface WhineScheduleFields {
  id: number;
  savedSearchId: number;
  createdByUserId: number;
  cadence: 'daily' | 'weekly';
  dayOfWeek: number | null;
  hourUtc: number;
  recipients: { email: string }[];
}

/**
 * Start of the schedule's current period: today's `hourUtc`:00 UTC (daily), or the
 * `dayOfWeek`@`hourUtc` slot of the current ISO week, Mon-Sun (weekly).
 *
 * Deliberately NOT the shared `isDue`/`nextDueAfter` cadence (packages/shared/src/whine/
 * cadence.ts): those anchor the next run at `lastRunAt + period` (or the next occurrence
 * after `now` for a never-run schedule), while the scheduler treats the current period
 * slot as due once it has passed — so a never-run schedule sends in its current period,
 * not the next one. The two semantics are each pinned by their own tests.
 */
function periodSlot(schedule: WhineScheduleFields, now: Date): Date {
  const slot = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), schedule.hourUtc);
  if (schedule.cadence === 'daily') return new Date(slot);
  const isoDay = now.getUTCDay() === 0 ? 7 : now.getUTCDay();
  return new Date(slot + (schedule.dayOfWeek! - isoDay) * DAY_MS);
}

/**
 * Decision 13: `WHINE_ENABLED` '1'/'0' is explicit; unset turns the scheduler on only in
 * production. `NODE_ENV=test` is a hard off switch, even with `WHINE_ENABLED=1`.
 */
export function whineEnabled(): boolean {
  if (process.env.NODE_ENV === 'test') return false;
  const explicit = process.env.WHINE_ENABLED;
  if (explicit === '1') return true;
  if (explicit === '0') return false;
  return process.env.NODE_ENV === 'production';
}

export async function runDueWhines(now: Date): Promise<void> {
  // Per-tick identity: two ticks of one process must not share lock ownership.
  const identity = `whine-${process.pid}-${randomUUID()}`;
  if (!(await claimTick(now, identity))) return; // another tick holds the lock
  try {
    const schedules = await prisma.whineSchedule.findMany({
      where: { isActive: true },
      include: { recipients: true },
    });
    for (const schedule of schedules) await runIfDue(schedule, now);
    await nagStaleAssignees(now).catch((err) => console.error('whinedays nag failed:', err));
  } finally {
    await releaseTick(identity);
  }
}

/**
 * MTA `whinedays`: once per UTC day, mails each assignee the open bugs assigned to them
 * that were untouched for longer than the window. 0 (or unset/invalid) disables it with
 * no state write. The once-per-UTC-day guard is the `WhineNagState` singleton row (id=1),
 * claimed atomically after a non-empty scan, so N instances send one nag per day and the
 * guard holds across processes and restarts; a lost claim means another instance already
 * sent today's nag.
 */
async function nagStaleAssignees(now: Date): Promise<void> {
  const days = Number((await getSystemParameter('whinedays').catch(() => null)) ?? 7);
  if (!(days > 0)) return;
  const day = now.toISOString().slice(0, 10);
  const stale = await prisma.bug.findMany({
    where: {
      status: { notIn: ['RESOLVED', 'VERIFIED', 'CLOSED'] },
      assigneeEmail: { not: null },
      updatedAt: { lt: new Date(now.getTime() - days * DAY_MS) },
    },
    select: { id: true, summary: true, status: true, priority: true, assigneeEmail: true },
    orderBy: { id: 'asc' },
  });
  if (stale.length === 0) return; // an empty scan consumes no day and writes no state
  await prisma.whineNagState.upsert({ where: { id: 1 }, create: { id: 1 }, update: {} });
  const claimed = await prisma.whineNagState.updateMany({
    where: { id: 1, OR: [{ lastNagDay: null }, { lastNagDay: { lt: day } }] },
    data: { lastNagDay: day },
  });
  if (claimed.count === 0) return; // another instance already sent today's nag
  const byAssignee = new Map<string, typeof stale>();
  for (const bug of stale) {
    const list = byAssignee.get(bug.assigneeEmail!) ?? [];
    list.push(bug);
    byAssignee.set(bug.assigneeEmail!, list);
  }
  const { getTransport } = await import('../notifications/transport');
  const transport = getTransport();
  for (const [email, bugs] of byAssignee) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.disabledText) continue;
    if ((await getPreferencesForUsers([user.id], 'WHINE')).has(user.id)) continue;
    const { subject, text } = buildWhineMail({
      searchId: 0,
      searchName: `bugs untouched for ${days} days`,
      total: bugs.length,
      rows: bugs.map((b) => ({ id: b.id, status: b.status, priority: b.priority, summary: b.summary })),
      locale: user.locale ?? 'en',
    });
    await transport.sendMail({ to: email, subject, text });
  }
}

/**
 * Claims the singleton tick lock (decision 14). The row is upserted first because
 * migration 24 does not seed it; a missing row counts as free. The claim only wins while
 * the lock is free or stale (held for over 1h, strictly).
 */
async function claimTick(now: Date, identity: string): Promise<boolean> {
  await prisma.whineSchedulerState.upsert({ where: { id: LOCK_ID }, create: { id: LOCK_ID }, update: {} });
  const claimed = await prisma.whineSchedulerState.updateMany({
    where: {
      id: LOCK_ID,
      OR: [{ lockedAt: null }, { lockedAt: { lt: new Date(now.getTime() - LOCK_TTL_MS) } }],
    },
    data: { lockedAt: now, lockedBy: identity },
  });
  return claimed.count > 0;
}

/** Releases the lock only while this tick still owns it (a reclaim may have superseded it). */
async function releaseTick(identity: string): Promise<void> {
  await prisma.whineSchedulerState.updateMany({
    where: { id: LOCK_ID, lockedBy: identity },
    data: { lockedAt: null, lockedBy: null },
  });
}

/**
 * Sends `schedule`'s whine for the current period: skips it when its slot has not
 * passed, the cadence is invalid (weekly without dayOfWeek), the period is already
 * completed (`completedAt` at or after the slot — a successful send is final), or the
 * period is claimed (`lastRunAt` at or after the slot, including a future `lastRunAt`) by
 * a claim younger than `CLAIM_TTL_MS`. A stale claim (a crashed tick's leftover) is
 * reclaimed atomically and the period re-sent. A failed send is logged and contained —
 * one broken schedule must not block the rest of the tick, and its period stays
 * claimed-but-uncompleted (at-most-once within the claim TTL, decision 14; reclaimable
 * once stale). The winning claim carries a `claimToken`; only the tick whose token still
 * owns the row writes the completion (`lastRunAt` + `completedAt`), so a superseded tick
 * cannot mark the period delivered.
 */
async function runIfDue(schedule: WhineScheduleFields, now: Date): Promise<void> {
  if (schedule.cadence === 'weekly' && schedule.dayOfWeek === null) return;
  const cutoff = periodSlot(schedule, now);
  if (cutoff.getTime() > now.getTime()) return; // this period's slot has not passed
  const staleBefore = new Date(now.getTime() - CLAIM_TTL_MS);
  const claimToken = randomUUID();
  const won = await prisma.whineSchedule.updateMany({
    where: {
      id: schedule.id,
      AND: [
        // not completed: a successful send for this period is final
        { OR: [{ completedAt: null }, { completedAt: { lt: cutoff } }] },
        // no live claim: none, from an earlier period, or a stale one (crashed tick)
        { OR: [{ lastRunAt: null }, { lastRunAt: { lt: cutoff } }, { lastRunAt: { lt: staleBefore } }] },
      ],
    },
    data: { lastRunAt: now, claimToken },
  });
  if (won.count === 0) return; // claimed by a live tick, or the period is already delivered
  try {
    await sendWhine(schedule);
  } catch (err) {
    console.error(`whine schedule ${schedule.id} failed:`, err);
    return; // stays claimed-but-uncompleted: reclaimable once stale
  }
  // Completion, guarded by the claim token: only the owning tick may mark the period
  // delivered (completedAt) and restamp lastRunAt with the completion time.
  await prisma.whineSchedule.updateMany({
    where: { id: schedule.id, claimToken },
    data: { lastRunAt: now, completedAt: now },
  });
}

async function sendWhine(schedule: WhineScheduleFields): Promise<void> {
  const search = await prisma.savedSearch.findUnique({ where: { id: schedule.savedSearchId } });
  if (!search) return;

  // Decision 15: the search runs as the whiner (createdByUserId), so the mail reflects
  // the whiner's visibility, not the search owner's or the recipient's.
  const { bugs, total } = await runSavedSearch(schedule.savedSearchId, schedule.createdByUserId, {
    columns: MAIL_COLUMNS,
    limit: MAIL_ROW_CAP,
  });
  const recipients = await sendableRecipients(schedule);
  if (recipients.length === 0) return;

  // Resolved lazily so a per-file transport mock applies even when this module is cached.
  const { getTransport } = await import('../notifications/transport');
  const transport = getTransport();
  for (const { email, locale } of recipients) {
    const { subject, text } = buildWhineMail({
      searchId: schedule.savedSearchId,
      searchName: search.name,
      total,
      rows: bugs.map((b) => ({ id: b.id, status: b.status, priority: b.priority, summary: b.summary })),
      locale,
    });
    await transport.sendMail({ to: email, subject, text });
  }
}

/**
 * The schedule's recipients that can still be mailed, each with its stored locale
 * (User.locale, default 'en') for mail localization: the address's user exists
 * and has not disabled the WHINE email preference. Email matching is case-insensitive
 * (decision 11-12: a deleted user or an opted-out recipient is skipped).
 */
async function sendableRecipients(
  schedule: WhineScheduleFields,
): Promise<{ email: string; locale: string }[]> {
  const emails = schedule.recipients.map((r) => r.email);
  const users = await prisma.user.findMany({ where: { email: { in: emails } } });
  const userByEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));
  const optedOut = await getPreferencesForUsers(users.map((u) => u.id), 'WHINE');
  return emails.flatMap((email) => {
    const user = userByEmail.get(email.toLowerCase());
    if (user === undefined || optedOut.has(user.id)) return [];
    return [{ email, locale: user.locale ?? 'en' }];
  });
}

/** Decision 13: call from `server.ts` after `listen`, never from `buildApp()`. */
export function startWhineScheduler(): void {
  if (!whineEnabled()) return;
  const intervalMs = Number(process.env.WHINE_INTERVAL_MS) || DEFAULT_INTERVAL_MS;
  const timer = setInterval(() => {
    void runDueWhines(new Date()).catch((err) => console.error('whine tick failed:', err));
  }, intervalMs);
  timer.unref();
}
