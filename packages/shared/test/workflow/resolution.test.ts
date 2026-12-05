import { type BugStatus, Resolution, validateResolution } from '@typezilla/shared';
import { describe, expect, it } from 'vitest';

const NEEDS = ['RESOLVED', 'VERIFIED', 'CLOSED'] as const;
const OPEN = ['UNCONFIRMED', 'CONFIRMED', 'IN_PROGRESS', 'REOPENED'] as const;
const s = (x: string) => x as BugStatus;
const r = (x: string | null) => x as Resolution | null;

describe('Resolution enum', () => {
  it('contains exactly the six resolutions from the brief', () => {
    expect(Object.values(Resolution).sort()).toEqual([
      'DUPLICATE',
      'FIXED',
      'INVALID',
      'MOVED',
      'WONTFIX',
      'WORKSFORME',
    ]);
  });
});

describe('validateResolution', () => {
  it.each(NEEDS)('%s with FIXED and no duplicate is ok', (status) => {
    expect(validateResolution(s(status), r('FIXED'))).toEqual({ ok: true });
  });

  it.each(NEEDS)('%s without a resolution is rejected', (status) => {
    const result = validateResolution(s(status), null);
    expect(result.ok).toBe(false);
    expect(result).toMatchObject({ message: expect.stringMatching(/\S/) });
  });

  it.each(OPEN)('%s with null resolution is ok', (status) => {
    expect(validateResolution(s(status), null)).toEqual({ ok: true });
  });

  it.each(OPEN)('%s with a resolution is rejected', (status) => {
    const result = validateResolution(s(status), r('FIXED'));
    expect(result.ok).toBe(false);
    expect(result).toMatchObject({ message: expect.stringMatching(/\S/) });
  });

  it.each(NEEDS)('%s + DUPLICATE with duplicateOfId is ok', (status) => {
    expect(validateResolution(s(status), r('DUPLICATE'), 7)).toEqual({ ok: true });
  });

  it.each([undefined, null])('DUPLICATE with duplicateOfId=%s is rejected', (dup) => {
    expect(validateResolution(s('RESOLVED'), r('DUPLICATE'), dup).ok).toBe(false);
  });

  it.each(['FIXED', 'INVALID', 'WONTFIX', 'WORKSFORME', 'MOVED'])(
    '%s with duplicateOfId is rejected',
    (res) => {
      expect(validateResolution(s('RESOLVED'), r(res), 7).ok).toBe(false);
    },
  );

  it.each(OPEN)('%s with duplicateOfId and null resolution is rejected', (status) => {
    expect(validateResolution(s(status), null, 7).ok).toBe(false);
  });
});
