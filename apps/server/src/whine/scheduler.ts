/**
 * Whine scheduler (M4 Wave C, tasks 15-17; docs/plans/pv1-014-m4-brief.md §2
 * decisions 13-15). One tick = `runDueWhines(now)`, clock injected. Never started by
 * `buildApp()`: `server.ts` calls `startWhineScheduler()` after `listen`.
 *
 * Due/claim semantics (decision 14): a schedule's period slot is today's `hourUtc`:00 UTC
 * (daily) or the `dayOfWeek`@`hourUtc` slot of the current ISO week, Mon-Sun (weekly).
 * Each due schedule is claimed atomically — `UPDATE WhineSchedule SET lastRunAt=now
 * WHERE id=? AND (lastRunAt IS NULL OR lastRunAt < slot)` — and mailed only when the
 * claim wins, so overlapping ticks, re-runs and crash-restarts send at most once per
 * period. The singleton `WhineSchedulerState` row (id=1) is claimed for the tick
 * (`lockedAt IS NULL OR lockedAt < now - 1h`, strict) and released when the run ends.
 */
import { prisma } from '../db';
import { getPreferencesForUsers } from '../repositories/emailPreferenceRepository';
import { runSavedSearch } from '../repositories/savedSearchRepository';
import { buildWhineMail } from './mail';

const LOCK_ID = 1;
const LOCK_TTL_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_INTERVAL_MS = 5 * 60 * 1000;
const MAIL_COLUMNS = ['id', 'status', 'priority', 'summary'];
const MAIL_ROW_LIMIT = 20;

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
  // The lock row is not seeded by migration 24; a missing row counts as free.
  await prisma.whineSchedulerState.upsert({ where: { id: LOCK_ID }, create: { id: LOCK_ID }, update: {} });
  const claimed = await prisma.whineSchedulerState.updateMany({
    where: {
      id: LOCK_ID,
      OR: [{ lockedAt: null }, { lockedAt: { lt: new Date(now.getTime() - LOCK_TTL_MS) } }],
    },
    data: { lockedAt: now, lockedBy: `whine-${process.pid}` },
  });
  if (claimed.count === 0) return; // another tick holds the lock

  try {
    const schedules = await prisma.whineSchedule.findMany({
      where: { isActive: true },
      include: { recipients: true },
    });
    for (const schedule of schedules) {
      if (schedule.cadence === 'weekly' && schedule.dayOfWeek === null) continue;
      const cutoff = periodSlot(schedule, now);
      if (cutoff.getTime() > now.getTime()) continue; // this period's slot has not passed
      const won = await prisma.whineSchedule.updateMany({
        where: { id: schedule.id, OR: [{ lastRunAt: null }, { lastRunAt: { lt: cutoff } }] },
        data: { lastRunAt: now },
      });
      if (won.count === 0) continue; // this period was already claimed, or lastRunAt is in the future
      try {
        await sendWhine(schedule);
      } catch (err) {
        // One broken schedule must not block the rest of the tick; its period stays
        // claimed (at-most-once, decision 14).
        console.error(`whine schedule ${schedule.id} failed:`, err);
      }
    }
  } finally {
    await prisma.whineSchedulerState.updateMany({
      where: { id: LOCK_ID },
      data: { lockedAt: null, lockedBy: null },
    });
  }
}

async function sendWhine(schedule: WhineScheduleFields): Promise<void> {
  const search = await prisma.savedSearch.findUnique({ where: { id: schedule.savedSearchId } });
  if (!search) return;

  // Decision 15: the search runs as the whiner (createdByUserId), so the mail reflects
  // the whiner's visibility, not the search owner's or the recipient's.
  const { bugs, total } = await runSavedSearch(schedule.savedSearchId, schedule.createdByUserId, {
    columns: MAIL_COLUMNS,
    limit: MAIL_ROW_LIMIT,
  });
  const { subject, text } = buildWhineMail({
    searchId: schedule.savedSearchId,
    searchName: search.name,
    total,
    rows: bugs.map((b) => ({ id: b.id, status: b.status, priority: b.priority, summary: b.summary })),
  });

  const emails = schedule.recipients.map((r) => r.email);
  const users = await prisma.user.findMany({ where: { email: { in: emails } } });
  const userByEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));
  const optedOut = await getPreferencesForUsers(users.map((u) => u.id), 'WHINE');
  // Decision 11-12: an email whose user was since deleted is skipped, and so is a
  // recipient who disabled the WHINE email preference.
  const tos = emails.filter((email) => {
    const user = userByEmail.get(email.toLowerCase());
    return user !== undefined && !optedOut.has(user.id);
  });
  if (tos.length === 0) return;

  // Resolved lazily so a per-file transport mock applies even when this module is cached.
  const { getTransport } = await import('../notifications/transport');
  const transport = getTransport();
  for (const to of tos) await transport.sendMail({ to, subject, text });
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
