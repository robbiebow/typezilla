/**
 * M3 Wave A tasks 2-3. Contract: `packages/shared/src/schemas/customFields.ts`, re-exported from the
 * package index, exports `customFieldNameSchema` and `customFieldInputSchema` (Zod).
 */
import { describe, expect, it } from 'vitest';
import { customFieldInputSchema, customFieldNameSchema } from '@typezilla/shared';

describe('customFieldNameSchema', () => {
  it.each(['cf_team', 'cf_a1_b', 'cf_x', 'cf_0', 'cf__'])('accepts %s', (name) => {
    expect(customFieldNameSchema.safeParse(name).success).toBe(true);
  });

  it('accepts the longest name (cf_ + 60 chars = 63)', () => {
    expect(customFieldNameSchema.safeParse(`cf_${'a'.repeat(60)}`).success).toBe(true);
  });

  it('rejects a name longer than 63 chars', () => {
    expect(customFieldNameSchema.safeParse(`cf_${'a'.repeat(61)}`).success).toBe(false);
  });

  it('rejects uppercase letters', () => {
    expect(customFieldNameSchema.safeParse('cf_Team').success).toBe(false);
  });

  it('rejects spaces', () => {
    expect(customFieldNameSchema.safeParse('cf_my team').success).toBe(false);
  });

  it('rejects a name without the cf_ prefix', () => {
    expect(customFieldNameSchema.safeParse('team').success).toBe(false);
  });

  it('rejects the bare prefix (no characters after cf_)', () => {
    expect(customFieldNameSchema.safeParse('cf_').success).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(customFieldNameSchema.safeParse('').success).toBe(false);
  });

  it('rejects a hyphen', () => {
    expect(customFieldNameSchema.safeParse('cf_a-b').success).toBe(false);
  });
});

const base = { name: 'cf_team', label: 'Team', type: 'TEXT' as const };
const opts = [{ value: 'A' }, { value: 'B', sortkey: 2 }];

describe('customFieldInputSchema', () => {
  it('accepts a minimal TEXT field', () => {
    expect(customFieldInputSchema.safeParse(base).success).toBe(true);
  });

  it.each(['TEXT', 'DATE', 'BOOLEAN'])('accepts type %s without options', (type) => {
    expect(customFieldInputSchema.safeParse({ ...base, type }).success).toBe(true);
  });

  it.each(['SELECT', 'MULTI_SELECT'])('accepts type %s with options', (type) => {
    expect(customFieldInputSchema.safeParse({ ...base, type, options: opts }).success).toBe(true);
  });

  it('rejects an unknown type', () => {
    expect(customFieldInputSchema.safeParse({ ...base, type: 'NUMBER' }).success).toBe(false);
  });

  it('rejects a lowercase type', () => {
    expect(customFieldInputSchema.safeParse({ ...base, type: 'text' }).success).toBe(false);
  });

  it('rejects a missing type', () => {
    expect(customFieldInputSchema.safeParse({ name: 'cf_team', label: 'Team' }).success).toBe(
      false,
    );
  });

  it.each(['SELECT', 'MULTI_SELECT'])('rejects %s without options', (type) => {
    expect(customFieldInputSchema.safeParse({ ...base, type }).success).toBe(false);
  });

  it.each(['TEXT', 'DATE', 'BOOLEAN'])('rejects options on type %s', (type) => {
    expect(customFieldInputSchema.safeParse({ ...base, type, options: opts }).success).toBe(false);
  });

  it('rejects an empty options array on a SELECT field', () => {
    expect(customFieldInputSchema.safeParse({ ...base, type: 'SELECT', options: [] }).success).toBe(
      false,
    );
  });

  it('rejects an option with an empty value', () => {
    const r = customFieldInputSchema.safeParse({
      ...base,
      type: 'SELECT',
      options: [{ value: '' }],
    });
    expect(r.success).toBe(false);
  });

  it('rejects an option value longer than 100 chars', () => {
    const r = customFieldInputSchema.safeParse({
      ...base,
      type: 'SELECT',
      options: [{ value: 'x'.repeat(101) }],
    });
    expect(r.success).toBe(false);
  });

  it('rejects a non-integer option sortkey', () => {
    const r = customFieldInputSchema.safeParse({
      ...base,
      type: 'SELECT',
      options: [{ value: 'A', sortkey: 1.5 }],
    });
    expect(r.success).toBe(false);
  });

  it('rejects a missing label', () => {
    expect(customFieldInputSchema.safeParse({ name: 'cf_team', type: 'TEXT' }).success).toBe(false);
  });

  it('rejects an empty label', () => {
    expect(customFieldInputSchema.safeParse({ ...base, label: '' }).success).toBe(false);
  });

  it('accepts a 100-char label', () => {
    expect(customFieldInputSchema.safeParse({ ...base, label: 'x'.repeat(100) }).success).toBe(
      true,
    );
  });

  it('rejects a 101-char label', () => {
    expect(customFieldInputSchema.safeParse({ ...base, label: 'x'.repeat(101) }).success).toBe(
      false,
    );
  });

  it('accepts a 255-char description', () => {
    expect(
      customFieldInputSchema.safeParse({ ...base, description: 'x'.repeat(255) }).success,
    ).toBe(true);
  });

  it('rejects a 256-char description', () => {
    expect(
      customFieldInputSchema.safeParse({ ...base, description: 'x'.repeat(256) }).success,
    ).toBe(false);
  });

  it('rejects an invalid name', () => {
    expect(customFieldInputSchema.safeParse({ ...base, name: 'Team' }).success).toBe(false);
  });

  it('accepts an integer sortkey and rejects a fractional one', () => {
    expect(customFieldInputSchema.safeParse({ ...base, sortkey: 5 }).success).toBe(true);
    expect(customFieldInputSchema.safeParse({ ...base, sortkey: 1.5 }).success).toBe(false);
  });

  it('accepts a boolean isRequired and rejects a string', () => {
    expect(customFieldInputSchema.safeParse({ ...base, isRequired: true }).success).toBe(true);
    expect(customFieldInputSchema.safeParse({ ...base, isRequired: 'yes' }).success).toBe(false);
  });

  it('accepts productIds as an int array and rejects non-integers', () => {
    expect(customFieldInputSchema.safeParse({ ...base, productIds: [1, 2] }).success).toBe(true);
    expect(customFieldInputSchema.safeParse({ ...base, productIds: [1.5] }).success).toBe(false);
    expect(customFieldInputSchema.safeParse({ ...base, productIds: ['1'] }).success).toBe(false);
  });
});
