import { describe, expect, it } from 'vitest';
import { createBugSchema } from '@typezilla/shared';

const validBug = {
  summary: 'Time tracking',
  productId: 1,
  componentId: 1,
  versionId: 1,
  reporterEmail: 'reporter@example.com',
};

function parseTime(estimatedTime: unknown, remainingTime: unknown = estimatedTime) {
  return createBugSchema.safeParse({ ...validBug, estimatedTime, remainingTime });
}

describe('createBugSchema time input acceptance', () => {
  it('allows both time fields to be omitted', () => {
    expect(createBugSchema.safeParse(validBug).success).toBe(true);
  });

  it.each([null, 0, 12.34, 99999.99])('accepts %s for estimatedTime and remainingTime', (value) => {
    const result = parseTime(value);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({ estimatedTime: value, remainingTime: value });
    }
  });
});

describe('createBugSchema time input rejection', () => {
  it.each(['12.34', -0.01, 1.234, 100000, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects invalid numeric time input %s',
    (value) => {
      expect(parseTime(value).success).toBe(false);
    },
  );

  it('rejects an invalid remainingTime even when estimatedTime is valid', () => {
    expect(parseTime(1.25, -1).success).toBe(false);
  });
});
