import {
  canCast,
  castVoteSchema,
  exceedsBudget,
  remainingBudget,
  shouldAutoConfirm,
} from '@typezilla/shared';
import { describe, expect, it } from 'vitest';

describe('castVoteSchema', () => {
  it('accepts a positive integer count', () => {
    expect(castVoteSchema.safeParse({ count: 1 }).success).toBe(true);
    expect(castVoteSchema.safeParse({ count: 100 }).success).toBe(true);
  });

  it('rejects zero', () => {
    expect(castVoteSchema.safeParse({ count: 0 }).success).toBe(false);
  });

  it('rejects negative counts', () => {
    expect(castVoteSchema.safeParse({ count: -1 }).success).toBe(false);
  });

  it('rejects non-integer counts', () => {
    expect(castVoteSchema.safeParse({ count: 1.5 }).success).toBe(false);
  });

  it('rejects non-numeric counts', () => {
    expect(castVoteSchema.safeParse({ count: '2' }).success).toBe(false);
  });

  it('accepts a count at the 32-bit integer limit', () => {
    expect(castVoteSchema.safeParse({ count: 2147483647 }).success).toBe(true);
  });

  it('rejects a count above the 32-bit integer limit', () => {
    expect(castVoteSchema.safeParse({ count: 2147483648 }).success).toBe(false);
    expect(castVoteSchema.safeParse({ count: Number.MAX_SAFE_INTEGER + 2 }).success).toBe(false);
  });

  it('rejects a missing or unknown-shaped body', () => {
    expect(castVoteSchema.safeParse({}).success).toBe(false);
    expect(castVoteSchema.safeParse({ count: 1, extra: true }).success).toBe(false);
  });
});

// M5 follow-up: the helpers take the caller's numeric vote usage (already aggregated
// DB-side by SUM(BugVote.count)) instead of the full vote-row list.
describe('remainingBudget', () => {
  it('returns budget minus votes used', () => {
    expect(remainingBudget(3, 5)).toBe(2);
  });

  it('returns the full budget with no votes cast', () => {
    expect(remainingBudget(0, 5)).toBe(5);
  });

  it('never returns a negative remaining budget', () => {
    expect(remainingBudget(4, 3)).toBe(0);
  });

  it('returns zero when the budget is exactly exhausted', () => {
    expect(remainingBudget(5, 5)).toBe(0);
  });
});

describe('canCast', () => {
  it('allows a cast that fits within the remaining budget', () => {
    expect(canCast(3, 1, 5)).toBe(true);
  });

  it('allows a cast that exactly exhausts the budget', () => {
    expect(canCast(3, 2, 5)).toBe(true);
    expect(canCast(0, 5, 5)).toBe(true);
  });

  it('rejects a cast that exceeds the budget by one', () => {
    expect(canCast(3, 3, 5)).toBe(false);
  });

  it('rejects any cast when the budget is zero (voting disabled)', () => {
    expect(canCast(0, 1, 0)).toBe(false);
  });

  it('allows a first vote with no prior usage', () => {
    expect(canCast(0, 1, 1)).toBe(true);
  });
});

describe('exceedsBudget', () => {
  it('is false when used plus count is below the budget', () => {
    expect(exceedsBudget(2, 2, 5)).toBe(false);
  });

  it('is false at the exact boundary (used plus count equals the budget)', () => {
    expect(exceedsBudget(3, 2, 5)).toBe(false);
  });

  it('is true one past the exact boundary', () => {
    expect(exceedsBudget(3, 3, 5)).toBe(true);
  });

  it('is true for any positive count with a zero budget', () => {
    expect(exceedsBudget(0, 1, 0)).toBe(true);
  });
});

describe('shouldAutoConfirm', () => {
  it('is false below the threshold', () => {
    expect(shouldAutoConfirm(1, 3)).toBe(false);
  });

  it('is true when the total exactly reaches the threshold', () => {
    expect(shouldAutoConfirm(3, 3)).toBe(true);
  });

  it('is true when the total exceeds the threshold (already reached)', () => {
    expect(shouldAutoConfirm(5, 3)).toBe(true);
  });

  it('is false when the threshold is zero (promotion disabled)', () => {
    expect(shouldAutoConfirm(5, 0)).toBe(false);
  });

  it('is false with zero votes and a positive threshold', () => {
    expect(shouldAutoConfirm(0, 3)).toBe(false);
  });
});
