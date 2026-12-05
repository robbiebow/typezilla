/**
 * Whine scheduler (M4 Wave C, tasks 15-17; docs/plans/pv1-014-m4-brief.md §2
 * decisions 13-15). One tick = `runDueWhines(now)`, clock injected. Never started by
 * `buildApp()`: `server.ts` calls `startWhineScheduler()` after `listen`.
 *
 * Due/claim semantics (decision 14, M5 recipient-local): `hourUtc` is the wall-clock
 * hour in each recipient's IANA timezone (their `timezone` user setting, UTC when unset
 * or invalid; the legacy column name is retained at the API boundary). A recipient's
 * period slot is their local `hourUtc`:00 (daily) or their ISO week's local
 * `dayOfWeek`@`hourUtc` (weekly, Mon-Sun), and they are deliverable once it has passed.
 * Claim state and successful completion are separate (migration 30): the schedule is
 * claimed atomically — `UPDATE WhineSchedule SET lastRunAt=now, claimToken=t WHERE id=?
 * AND (completedAt IS NULL OR completedAt < slot) AND (lastRunAt IS NULL OR lastRunAt <
 * slot OR lastRunAt < now - CLAIM_TTL)` — at the LATEST deliverable recipient's slot,
 * and mailed only when the claim wins. Recipients in earlier slots were already
 * delivered by an earlier tick (their slot is at or before the claim/completion stamp),
 * so each recipient gets exactly one mail per period, and overlapping ticks and re-runs
 * send at most once per period. `lastRunAt` doubles as the claim stamp: a claim younger
 * than `CLAIM_TTL_MS` belongs to a tick that may still be sending, but an older one is a
 * crashed tick's leftover and is reclaimed (and the period re-sent) by a competing tick.
 * A fully successful send stamps `completedAt` (and `lastRunAt`, guarded by `claimToken`
 * so a superseded tick cannot), which makes the period final: a successful send is never
 * re-sent, however stale its claim looks. Per-recipient durable records (`WhineDelivery`,
 * M5 review) make partial failures final per recipient: a retried period skips recipients
 * already mailed and re-mails only the failed ones. Searches run as each recipient (M5 parity: a
 * recipient sees the bugs they can see, never the whiner's wider visibility), every
 * search becomes a named section of the single mail, group recipients expand at
 * delivery time, and an `only_if_results` event whose searches are all empty sends
 * nothing. The singleton `WhineSchedulerState` row (id=1) is claimed for the tick
 * (`lockedAt IS NULL OR lockedAt < now - 1h`, strict) and released when the run ends —
 * but only by the tick that owns it (`lockedBy` matches), so a stale tick's late release
 * cannot clear the lock of a newer tick that reclaimed it.
 */
import { randomUUID } from 'node:crypto';
import type { BooleanChart } from '@typezilla/shared';
import { prisma } from '../db';
import { getSystemParameter } from '../repositories/systemParameterRepository';
import { getPreferencesForUsers } from '../repositories/emailPreferenceRepository';
import { getUserPreference } from '../repositories/userPreferenceRepository';
import { listBugs } from '../repositories/bugRepository';
import { buildWhineMail, MAIL_ROW_CAP, type WhineRow } from './mail';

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
  /** null on imported schedules (M5): they run through the whine event, not the legacy single search. */
  savedSearchId: number | null;
  createdByUserId: number;
  cadence: 'daily' | 'weekly';
  dayOfWeek: number | null;
  hourUtc: number;
  lastRunAt: Date | null;
  completedAt: Date | null;
  mailtoGroupId: number | null;
  recipients: { email: string }[];
  mailtoUser: {
    id: number;
    email: string;
    locale: string | null;
    isActive: boolean;
    disabledText: string | null;
  } | null;
  event: {
    mailIfNoBugs: boolean;
    queries: {
      sortKey: number;
      savedSearch: { id: number; name: string; chart: unknown };
    }[];
  } | null;
}

/**
 * Start of a recipient's current period: their local `hourUtc`:00 (daily), or their
 * ISO week's local `dayOfWeek`@`hourUtc` (weekly, Mon-Sun), as a UTC instant.
 * `timeZone` is the recipient's IANA zone ('UTC' when they have no usable setting), so
 * the legacy `hourUtc` column is the recipient-local wall-clock hour.
 *
 * Deliberately NOT the shared `isDue`/`nextDueAfter` cadence (packages/shared/src/whine/
 * cadence.ts): those anchor the next run at `lastRunAt + period` (or the next occurrence
 * after `now` for a never-run schedule), while the scheduler treats the current period
 * slot as due once it has passed — so a never-run schedule sends in its current period,
 * not the next one. The two semantics are each pinned by their own tests.
 */
function zonedSlot(schedule: WhineScheduleFields, timeZone: string, now: Date): Date {
  const dateParts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(now);
  const part = (type: string) => Number(dateParts.find((p) => p.type === type)!.value);
  const year = part('year');
  const month = part('month');
  const day = part('day');
  // ISO weekday (1=Mon … 7=Sun) of the recipient's local calendar day.
  const isoDay = ((new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7) + 1;
  const dayOffset = schedule.cadence === 'weekly' ? schedule.dayOfWeek! - isoDay : 0;
  const wallClock = Date.UTC(year, month - 1, day + dayOffset, schedule.hourUtc);
  // Local wall clock -> UTC instant: subtract the zone offset, re-evaluated at the
  // approximate instant (one refinement pass; whine hours sit clear of DST transitions).
  let instant = wallClock - tzOffsetMs(timeZone, wallClock);
  instant = wallClock - tzOffsetMs(timeZone, instant);
  return new Date(instant);
}

/** The zone offset (local wall clock minus UTC) at `instant`, in ms. */
function tzOffsetMs(timeZone: string, instant: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(new Date(instant));
  const part = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const asUtc = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour') % 24,
    part('minute'),
    part('second'),
  );
  return asUtc - instant;
}

/**
 * The recipient's IANA zone for scheduling: the `timezone` user setting when it names a
 * real zone; 'UTC' otherwise (no setting, the 'local' default, or an invalid value).
 */
async function recipientTimezone(userId: number): Promise<string> {
  let value: string;
  try {
    value = (await getUserPreference(userId, 'timezone')).value;
  } catch {
    return 'UTC';
  }
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return value;
  } catch {
    return 'UTC';
  }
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
      include: {
        recipients: true,
        mailtoUser: {
          select: { id: true, email: true, locale: true, isActive: true, disabledText: true },
        },
        event: {
          include: {
            queries: {
              orderBy: { sortKey: 'asc' },
              include: { savedSearch: { select: { id: true, name: true, chart: true } } },
            },
          },
        },
      },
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
      rows: bugs.map((b) => ({
        id: b.id,
        status: b.status,
        priority: b.priority,
        summary: b.summary,
      })),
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
  await prisma.whineSchedulerState.upsert({
    where: { id: LOCK_ID },
    create: { id: LOCK_ID },
    update: {},
  });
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
 * Sends `schedule`'s whine for the current period. A recipient is deliverable once their
 * local slot (their IANA `timezone` setting, UTC when unset) has passed, the period is
 * not already completed for them (`completedAt` at or after their slot — a successful
 * send is final), and no live claim covers their slot (`lastRunAt` at or after their
 * slot, including a future `lastRunAt`, by a claim younger than `CLAIM_TTL_MS`; a stale
 * claim is a crashed tick's leftover and is reclaimed). The whole delivery is then
 * claimed atomically at the latest deliverable recipient's slot (see the module
 * header). A send that throws is logged per recipient and contained — one broken
 * recipient must not block the rest of the tick, and the period stays
 * claimed-but-uncompleted (at-most-once within the claim TTL, decision 14; reclaimable
 * once stale). The winning claim carries a `claimToken`; only the tick whose token still
 * owns the row writes the completion (`lastRunAt` + `completedAt`), and only when every
 * deliverable send succeeded, so a superseded tick cannot mark the period delivered.
 */
async function runIfDue(schedule: WhineScheduleFields, now: Date): Promise<void> {
  if (schedule.cadence === 'weekly' && schedule.dayOfWeek === null) return;
  const staleBefore = new Date(now.getTime() - CLAIM_TTL_MS);
  const candidates = await deliveryRecipients(schedule);
  // Durable per-recipient completion (M5 review): a successful send stamps (scheduleId,
  // email), so a retried period skips recipients already mailed and re-mails only the
  // failed ones.
  const deliveredRows = await prisma.whineDelivery.findMany({
    where: { scheduleId: schedule.id },
    select: { email: true, completedAt: true },
  });
  const deliveredAt = new Map(
    deliveredRows.map((d) => [d.email.toLowerCase(), d.completedAt.getTime()]),
  );
  const deliverable: { email: string; userId: number; locale: string }[] = [];
  let cutoff: Date | null = null;
  for (const candidate of candidates) {
    const slot = zonedSlot(schedule, await recipientTimezone(candidate.userId), now);
    if (slot.getTime() > now.getTime()) continue; // this period's slot has not passed
    // not completed: a successful send for this recipient's period is final (schedule-level
    // stamp, final for every recipient)
    if (schedule.completedAt !== null && schedule.completedAt.getTime() >= slot.getTime()) continue;
    // ... or this recipient's own durable record covers the period
    const prior = deliveredAt.get(candidate.email.toLowerCase());
    if (prior !== undefined && prior >= slot.getTime()) continue;
    // no live claim covering this recipient's slot (a stale one is a crashed tick's leftover)
    if (
      schedule.lastRunAt !== null &&
      schedule.lastRunAt.getTime() >= slot.getTime() &&
      schedule.lastRunAt.getTime() >= staleBefore.getTime()
    ) {
      continue;
    }
    deliverable.push(candidate);
    if (cutoff === null || slot.getTime() > cutoff.getTime()) cutoff = slot;
  }
  if (cutoff === null) return; // no deliverable recipient: nothing to claim or send
  const claimToken = randomUUID();
  const won = await prisma.whineSchedule.updateMany({
    where: {
      id: schedule.id,
      AND: [
        // not completed: a successful send for this period is final
        { OR: [{ completedAt: null }, { completedAt: { lt: cutoff } }] },
        // no live claim: none, from an earlier period, or a stale one (crashed tick)
        {
          OR: [
            { lastRunAt: null },
            { lastRunAt: { lt: cutoff } },
            { lastRunAt: { lt: staleBefore } },
          ],
        },
      ],
    },
    data: { lastRunAt: now, claimToken },
  });
  if (won.count === 0) return; // claimed by a live tick, or the period is already delivered
  try {
    const delivered = await sendWhine(schedule, deliverable, now);
    if (!delivered) return; // stays claimed-but-uncompleted: reclaimable once stale
    // Completion, guarded by the claim token: only the owning tick may mark the period
    // delivered (completedAt) and restamp lastRunAt with the completion time.
    await prisma.whineSchedule.updateMany({
      where: { id: schedule.id, claimToken },
      data: { lastRunAt: now, completedAt: now },
    });
  } catch (err) {
    console.error(`whine schedule ${schedule.id} failed:`, err);
  }
}

/**
 * Builds and sends one mail per deliverable recipient: every search of the whine runs
 * as the recipient (M5 parity — a recipient sees the bugs they can see, never the
 * whiner's wider visibility) and becomes a named section of the single mail. An
 * `only_if_results` event (the event's `mailIfNoBugs` flag, inverted) whose searches
 * are all empty for a recipient sends that recipient nothing. A send that throws is
 * logged for that recipient and contained: the others still get their mail, and the
 * returned flag keeps the period claimed-but-uncompleted so it is reclaimable once
 * stale.
 */
async function sendWhine(
  schedule: WhineScheduleFields,
  deliverable: { email: string; userId: number; locale: string }[],
  now: Date,
): Promise<boolean> {
  const searches = await whineSearches(schedule);
  if (searches.length === 0) return true;
  const onlyIfResults = schedule.event ? !schedule.event.mailIfNoBugs : false;

  // Resolved lazily so a per-file transport mock applies even when this module is cached.
  const { getTransport } = await import('../notifications/transport');
  const transport = getTransport();
  let delivered = true;
  for (const recipient of deliverable) {
    try {
      const sections: { searchId: number; searchName: string; total: number; rows: WhineRow[] }[] =
        [];
      for (const search of searches) {
        const { bugs, total } = await listBugs(recipient.userId, {
          chart: search.chart as BooleanChart,
          columns: MAIL_COLUMNS,
          limit: MAIL_ROW_CAP,
        });
        sections.push({
          searchId: search.id,
          searchName: search.name,
          total,
          rows: bugs.map((b) => ({
            id: b.id,
            status: b.status,
            priority: b.priority,
            summary: b.summary,
          })),
        });
      }
      if (onlyIfResults && sections.every((s) => s.total === 0)) continue; // nothing to report
      const [first, ...rest] = sections;
      const { subject, text } = buildWhineMail({
        searchId: first.searchId,
        searchName: first.searchName,
        total: first.total,
        rows: first.rows,
        extraSections: rest,
        locale: recipient.locale,
      });
      await transport.sendMail({ to: recipient.email, subject, text });
      // Durable per-recipient completion: a retried period must not re-mail this recipient.
      await prisma.whineDelivery.upsert({
        where: { scheduleId_email: { scheduleId: schedule.id, email: recipient.email } },
        create: { scheduleId: schedule.id, email: recipient.email, completedAt: now },
        update: { completedAt: now },
      });
    } catch (err) {
      delivered = false;
      console.error(`whine schedule ${schedule.id} send to ${recipient.email} failed:`, err);
    }
  }
  return delivered;
}

/**
 * The whine's searches in mail-section order: the event's queries by `sortKey` (M5), or
 * the legacy single `savedSearchId` when the schedule has no event (deleted searches are
 * cascaded away, so the row is always present); an event with no queries delivers
 * nothing.
 */
async function whineSearches(
  schedule: WhineScheduleFields,
): Promise<{ id: number; name: string; chart: unknown }[]> {
  if (schedule.event) {
    return schedule.event.queries.map((q) => ({
      id: q.savedSearch.id,
      name: q.savedSearch.name,
      chart: q.savedSearch.chart,
    }));
  }
  if (schedule.savedSearchId === null) return [];
  const search = await prisma.savedSearch.findUnique({ where: { id: schedule.savedSearchId } });
  return search ? [{ id: search.id, name: search.name, chart: search.chart }] : [];
}

/**
 * The schedule's deliverable recipients, direct addresses first, then the members of
 * its recipient group (Bugzilla 5.2 `mailto_type = 1`, expanded at delivery time so
 * later joiners are mailed too), then an imported user mailto. De-duplicated
 * case-insensitively, so a direct address and a group membership of the same user
 * collapse to one mail. Each entry is the user's row (locale for mail localization);
 * a deleted user, a disabled or inactive account — as a direct recipient, a group
 * member or the imported mailto — or a recipient who disabled the WHINE email
 * preference is skipped (decisions 11-12; M5 review: disabled/inactive direct
 * recipients are filtered too).
 */
async function deliveryRecipients(
  schedule: WhineScheduleFields,
): Promise<{ email: string; userId: number; locale: string }[]> {
  const directEmails = schedule.recipients.map((r) => r.email);
  const mailtoUser = schedule.mailtoUser;
  const memberIds =
    schedule.mailtoGroupId === null
      ? []
      : (
          await prisma.groupMember.findMany({
            where: { groupId: schedule.mailtoGroupId },
            select: { userId: true },
          })
        ).map((m) => m.userId);
  if (directEmails.length === 0 && memberIds.length === 0 && mailtoUser === null) return [];
  const users = await prisma.user.findMany({
    where: {
      // Disabled or inactive accounts are never mailed, as direct recipients or
      // through group expansion.
      AND: [{ isActive: true }, { disabledText: null }],
      OR: [
        ...(directEmails.length > 0 ? [{ email: { in: directEmails } }] : []),
        ...(memberIds.length > 0 ? [{ id: { in: memberIds } }] : []),
      ],
    },
  });
  const byEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));
  const byId = new Map(users.map((u) => [u.id, u]));
  const seen = new Set<string>();
  const out: { email: string; userId: number; locale: string }[] = [];
  const add = (email: string, user: { id: number; locale: string | null }) => {
    const key = email.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ email, userId: user.id, locale: user.locale ?? 'en' });
  };
  for (const email of directEmails) {
    const user = byEmail.get(email.toLowerCase());
    if (user) add(email, user);
  }
  for (const id of memberIds) {
    const user = byId.get(id);
    if (user) add(user.email, user);
  }
  if (mailtoUser && mailtoUser.isActive && mailtoUser.disabledText === null)
    add(mailtoUser.email, mailtoUser);
  const optedOut = await getPreferencesForUsers(
    out.map((r) => r.userId),
    'WHINE',
  );
  return out.filter((r) => !optedOut.has(r.userId));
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
