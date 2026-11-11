import { describe, expect, it } from 'vitest';
import {
  createFlagTypeSchema,
  FlagStatus,
  flagStatusSchema,
  setFlagSchema,
} from '@typezilla/shared';

describe('FlagStatus', () => {
  it('exposes exactly the values ?, + and -', () => {
    expect(Object.values(FlagStatus).sort()).toEqual(['+', '-', '?']);
  });
});

describe('flagStatusSchema', () => {
  it.each(['?', '+', '-'])('accepts %s', (v) => {
    expect(flagStatusSchema.safeParse(v).success).toBe(true);
  });

  it.each(['x', ''])('rejects %j', (v) => {
    expect(flagStatusSchema.safeParse(v).success).toBe(false);
  });
});

describe('setFlagSchema', () => {
  it('rejects a malformed requesteeEmail', () => {
    const r = setFlagSchema.safeParse({ status: '?', requesteeEmail: 'not-an-email' });
    expect(r.success).toBe(false);
  });

  it('accepts a valid requesteeEmail', () => {
    const r = setFlagSchema.safeParse({ status: '?', requesteeEmail: 'a@x.io' });
    expect(r.success).toBe(true);
  });

  it('accepts input without requesteeEmail', () => {
    expect(setFlagSchema.safeParse({ status: '+' }).success).toBe(true);
  });

  it('rejects an invalid status', () => {
    expect(setFlagSchema.safeParse({ status: 'x' }).success).toBe(false);
  });
});

describe('createFlagTypeSchema', () => {
  it('rejects an empty name', () => {
    expect(createFlagTypeSchema.safeParse({ name: '' }).success).toBe(false);
  });

  it('applies defaults for omitted fields', () => {
    const r = createFlagTypeSchema.safeParse({ name: 'review' });

    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data).toMatchObject({
      name: 'review',
      isActive: true,
      isRequestable: false,
      isMultiplicable: false,
      targetBugs: true,
      targetAttachments: true,
    });
  });

  it('keeps explicit values over defaults', () => {
    const r = createFlagTypeSchema.safeParse({ name: 'r', isRequestable: true, targetBugs: false });

    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data).toMatchObject({ isRequestable: true, targetBugs: false });
  });
});
