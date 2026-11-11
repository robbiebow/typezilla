import { createProductSchema, productGroupControlSchema, groupControlSchema } from '@typezilla/shared';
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
    expect(productGroupControlSchema.safeParse({ ...valid, memberControl: 'OWNER' }).success).toBe(false);
  });
  it('rejects a missing field', () => {
    const { entry: _, ...rest } = valid;
    expect(productGroupControlSchema.safeParse(rest).success).toBe(false);
  });
});
