import { BugStatus, TRANSITIONS, validateTransition } from '@typezilla/shared';
import { describe, expect, it } from 'vitest';

const ALL = Object.values(BugStatus);

const EXPECTED: Record<string, string[]> = {
  UNCONFIRMED: ['CONFIRMED', 'RESOLVED'],
  CONFIRMED: ['IN_PROGRESS', 'RESOLVED', 'UNCONFIRMED'],
  IN_PROGRESS: ['RESOLVED', 'CONFIRMED'],
  RESOLVED: ['VERIFIED', 'REOPENED'],
  VERIFIED: ['CLOSED', 'REOPENED'],
  REOPENED: ['IN_PROGRESS', 'RESOLVED'],
  CLOSED: ['REOPENED'],
};

describe('BugStatus enum', () => {
  it('contains exactly the seven statuses from the brief', () => {
    expect([...ALL].sort()).toEqual(Object.keys(EXPECTED).sort());
  });
});

describe('TRANSITIONS table', () => {
  it.each(Object.entries(EXPECTED))('%s allows exactly %j', (from, to) => {
    expect([...TRANSITIONS[from as BugStatus]].sort()).toEqual([...to].sort());
  });
});

const validPairs = Object.entries(EXPECTED).flatMap(([from, tos]) =>
  tos.map((to) => [from, to] as const),
);
const invalidPairs = ALL.flatMap((from) =>
  ALL.filter((to) => !EXPECTED[from]!.includes(to)).map((to) => [from, to] as const),
);

describe('validateTransition', () => {
  it.each(validPairs)('accepts %s -> %s', (from, to) => {
    expect(validateTransition(from as BugStatus, to as BugStatus)).toEqual({ ok: true });
  });

  it.each(invalidPairs)('rejects %s -> %s with a message', (from, to) => {
    const result = validateTransition(from as BugStatus, to as BugStatus);

    expect(result.ok).toBe(false);
    expect(result).toMatchObject({ message: expect.stringMatching(/\S/) });
  });

  it('rejects same-status transitions', () => {
    for (const s of ALL) expect(validateTransition(s, s).ok).toBe(false);
  });

  it('rejects CLOSED -> RESOLVED', () => {
    expect(validateTransition('CLOSED' as BugStatus, 'RESOLVED' as BugStatus).ok).toBe(false);
  });
});
