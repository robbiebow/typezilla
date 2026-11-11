/**
 * M4 Wave C1 (task 11): whine cadence math. Pure, UTC only, injected clock.
 *
 * Contract (packages/shared/src/whine/cadence.ts):
 *   type WhineScheduleSpec = { cadence: 'daily' | 'weekly'; dayOfWeek?: number | null; hourUtc: number }
 *   nextDueAfter(lastRunAt: Date | null, schedule: WhineScheduleSpec, now: Date): Date
 *     - the next instant at/after which a run is due.
 *     - daily: the next `hourUtc`:00:00.000 UTC that is more than 24h after lastRunAt
 *       (lastRunAt null -> the next `hourUtc` occurrence at or after now... see cases below).
 *     - weekly: the next scheduled dayOfWeek (ISO 1=Mon..7=Sun) at hourUtc that is more than 7 days
 *       after lastRunAt.
 *   isDue(lastRunAt, schedule, now): boolean  === nextDueAfter(...) <= now
 *   A weekly schedule without dayOfWeek throws.
 *
 * Semantics chosen by these tests (daily): the run is due at the first `hourUtc` occurrence
 * strictly after lastRunAt+24h (or at the next occurrence >= now when lastRunAt is null).
 */
import { describe, expect, it } from 'vitest';

const load = () => import(/* @vite-ignore */ '../../src/whine/cadence');

const daily = { cadence: 'daily' as const, hourUtc: 9 };
const weekly = (dayOfWeek: number) => ({ cadence: 'weekly' as const, dayOfWeek, hourUtc: 9 });

describe('nextDueAfter — daily', () => {
  it('with no previous run, is the next hourUtc occurrence at/after now', async () => {
    const { nextDueAfter } = await load();
    const now = new Date('2026-03-02T07:30:00.000Z');
    expect(nextDueAfter(null, daily, now).toISOString()).toBe('2026-03-02T09:00:00.000Z');
  });

  it('with no previous run and now exactly at the hour, is due immediately', async () => {
    const { nextDueAfter } = await load();
    const now = new Date('2026-03-02T09:00:00.000Z');
    expect(nextDueAfter(null, daily, now).toISOString()).toBe('2026-03-02T09:00:00.000Z');
  });

  it('with no previous run and now past the hour, is the next day', async () => {
    const { nextDueAfter } = await load();
    const now = new Date('2026-03-02T10:00:00.000Z');
    expect(nextDueAfter(null, daily, now).toISOString()).toBe('2026-03-03T09:00:00.000Z');
  });

  it('runs 24h after the previous run at the same hour', async () => {
    const { nextDueAfter } = await load();
    const last = new Date('2026-03-01T09:00:00.000Z');
    expect(nextDueAfter(last, daily, new Date('2026-03-01T09:05:00.000Z')).toISOString())
      .toBe('2026-03-02T09:00:00.000Z');
  });

  it('does not run twice in the same period', async () => {
    const { isDue } = await load();
    const last = new Date('2026-03-02T09:00:00.000Z');
    expect(isDue(last, daily, new Date('2026-03-02T20:00:00.000Z'))).toBe(false);
    expect(isDue(last, daily, new Date('2026-03-03T09:00:00.000Z'))).toBe(true);
  });
});

describe('nextDueAfter — weekly', () => {
  it('with no previous run, is the next matching weekday at hourUtc', async () => {
    const { nextDueAfter } = await load();
    // 2026-03-02 is a Monday.
    expect(nextDueAfter(null, weekly(3), new Date('2026-03-02T07:30:00.000Z')).toISOString())
      .toBe('2026-03-04T09:00:00.000Z');
  });

  it('wraps to the next week when this week’s slot has passed', async () => {
    const { nextDueAfter } = await load();
    expect(nextDueAfter(null, weekly(1), new Date('2026-03-02T10:00:00.000Z')).toISOString())
      .toBe('2026-03-09T09:00:00.000Z');
  });

  it('runs seven days after the previous run', async () => {
    const { nextDueAfter } = await load();
    const last = new Date('2026-03-04T09:00:00.000Z');
    expect(nextDueAfter(last, weekly(3), new Date('2026-03-05T12:00:00.000Z')).toISOString())
      .toBe('2026-03-11T09:00:00.000Z');
  });

  it('throws when dayOfWeek is missing', async () => {
    const { nextDueAfter } = await load();
    expect(() => nextDueAfter(null, { cadence: 'weekly', hourUtc: 9 }, new Date('2026-03-02T00:00:00.000Z')))
      .toThrow(/dayOfWeek/);
  });
});

describe('cadence is UTC-only', () => {
  it('is unaffected by the process timezone', async () => {
    const { nextDueAfter } = await load();
    const now = new Date('2026-03-02T07:30:00.000Z');
    const before = nextDueAfter(null, daily, now).toISOString();
    const prev = process.env.TZ;
    process.env.TZ = 'America/Los_Angeles';
    try {
      expect(nextDueAfter(null, daily, now).toISOString()).toBe(before);
    } finally {
      if (prev === undefined) delete process.env.TZ;
      else process.env.TZ = prev;
    }
  });
});
