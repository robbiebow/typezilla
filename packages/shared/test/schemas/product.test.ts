import {
  createProductSchema,
  productGroupControlSchema,
  groupControlSchema,
  votePolicySchema,
} from '@typezilla/shared';
import { describe, expect, it } from 'vitest';

describe('createProductSchema', () => {
  it('accepts a non-empty name', () => {
    expect(createProductSchema.safeParse({ name: 'Core' }).success).toBe(true);
  });
  it('rejects an empty name', () => {
    expect(createProductSchema.safeParse({ name: '' }).success).toBe(false);
  });
  it('rejects a missing name', () => {
    expect(createProductSchema.safeParse({}).success).toBe(false);
  });
});

describe('votePolicySchema', () => {
  it('accepts policy fields at the 32-bit integer limit', () => {
    expect(
      votePolicySchema.safeParse({ votesPerUser: 2147483647, votesToConfirm: 2147483647 }).success,
    ).toBe(true);
    expect(createProductSchema.safeParse({ name: 'Max', votesPerUser: 2147483647 }).success).toBe(
      true,
    );
  });

  it.each(['votesPerUser', 'votesToConfirm'])(
    'rejects %s above the 32-bit integer limit',
    (key) => {
      expect(votePolicySchema.safeParse({ [key]: 2147483648 }).success).toBe(false);
      expect(votePolicySchema.safeParse({ [key]: Number.MAX_SAFE_INTEGER + 2 }).success).toBe(
        false,
      );
      expect(createProductSchema.safeParse({ name: 'Over', [key]: 2147483648 }).success).toBe(
        false,
      );
    },
  );

  it('rejects an empty policy update', () => {
    expect(votePolicySchema.safeParse({}).success).toBe(false);
  });

  it('rejects unknown keys', () => {
    expect(votePolicySchema.safeParse({ votesPerUser: 1, bogus: 2 }).success).toBe(false);
    expect(votePolicySchema.safeParse({ bogus: 2 }).success).toBe(false);
  });

  it('rejects unknown keys alongside name on create', () => {
    expect(createProductSchema.safeParse({ name: 'X', votesPerUser: 1, bogus: 2 }).success).toBe(
      false,
    );
  });
});

describe('groupControlSchema', () => {
  it.each(['NA', 'Open', 'Shown', 'Mandatory'])('accepts valid value %s', (v) => {
    expect(groupControlSchema.safeParse(v).success).toBe(true);
  });
  it('rejects an unknown value', () => {
    expect(groupControlSchema.safeParse('INVALID').success).toBe(false);
  });
});

describe('productGroupControlSchema', () => {
  const valid = {
    memberControl: 'Open',
    otherControl: 'NA',
    entry: false,
    canConfirm: false,
    editBugs: true,
  };
  it('accepts a valid payload', () => {
    expect(productGroupControlSchema.safeParse(valid).success).toBe(true);
  });
  it('rejects an unknown memberControl value', () => {
    expect(productGroupControlSchema.safeParse({ ...valid, memberControl: 'OWNER' }).success).toBe(
      false,
    );
  });
  it('rejects a missing field', () => {
    const { entry: _, ...rest } = valid;
    expect(productGroupControlSchema.safeParse(rest).success).toBe(false);
  });
});
