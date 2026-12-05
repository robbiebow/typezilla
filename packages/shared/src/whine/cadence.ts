/**
 * Whine cadence math (M4 Wave C, task 11). Pure, UTC only, injected clock.
 */
export type WhineScheduleSpec = {
  cadence: 'daily' | 'weekly';
  /** ISO weekday 1=Mon … 7=Sun; required iff `cadence` is 'weekly'. */
  dayOfWeek?: number | null;
  /** 0–23; the UTC hour the run is due at. */
  hourUtc: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** UTC timestamp of `day`'s date at `hourUtc`:00:00.000. */
function slotOn(day: Date, hourUtc: number): number {
  return Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hourUtc);
}

/** ISO weekday (1=Mon … 7=Sun) of a UTC date. */
function isoDayOfWeek(day: Date): number {
  return day.getUTCDay() === 0 ? 7 : day.getUTCDay();
}

/**
 * Returns the next instant at/after which a run is due: the first `hourUtc` occurrence
 * (daily) or `dayOfWeek`@`hourUtc` occurrence (weekly) at or after `lastRunAt + 24h` /
 * `lastRunAt + 7d` — or at or after `now` when there is no previous run. UTC only.
 * Throws for a weekly schedule without `dayOfWeek`.
 */
export function nextDueAfter(lastRunAt: Date | null, schedule: WhineScheduleSpec, now: Date): Date {
  const { cadence, hourUtc, dayOfWeek } = schedule;
  if (cadence === 'weekly' && dayOfWeek == null) {
    throw new Error('weekly whine schedule requires dayOfWeek');
  }
  const from =
    lastRunAt === null
      ? now.getTime()
      : lastRunAt.getTime() + (cadence === 'weekly' ? 7 : 1) * DAY_MS;
  let due = slotOn(new Date(from), hourUtc);
  if (due < from) due += DAY_MS;
  if (cadence === 'weekly') {
    while (isoDayOfWeek(new Date(due)) !== dayOfWeek) due += DAY_MS;
  }
  return new Date(due);
}

/**
 * A schedule is due when its next due instant is at or before `now`.
 *
 * Note: the whine scheduler (apps/server/src/whine/scheduler.ts) does NOT use this —
 * it checks the current period slot instead, so a never-run schedule sends in its
 * current period rather than the next one. The two semantics are each pinned by tests.
 */
export function isDue(lastRunAt: Date | null, schedule: WhineScheduleSpec, now: Date): boolean {
  return nextDueAfter(lastRunAt, schedule, now).getTime() <= now.getTime();
}
