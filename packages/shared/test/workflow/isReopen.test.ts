import { BugStatus, isReopen } from '@typezilla/shared';
import { describe, expect, it } from 'vitest';

const S = BugStatus;

describe('isReopen', () => {
  it.each([
    [S.RESOLVED, S.REOPENED, true],
    [S.VERIFIED, S.REOPENED, true],
    [S.CLOSED, S.REOPENED, true],
    [S.CONFIRMED, S.UNCONFIRMED, false],
    [S.IN_PROGRESS, S.RESOLVED, false],
    [S.RESOLVED, S.VERIFIED, false],   // resolved-from but non-reopen target
    [S.VERIFIED, S.CLOSED, false],     // resolved-from but non-reopen target
    [S.UNCONFIRMED, S.CONFIRMED, false], // non-resolved from
  ])('%s -> %s is %s', (from, to, expected) => {
    expect(isReopen(from, to)).toBe(expected);
  });
});
