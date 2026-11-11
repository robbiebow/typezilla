import { describe, expect, it } from 'vitest';
import { addMemberSchema, createGroupSchema } from '@typezilla/shared';

describe('createGroupSchema', () => {
  it('accepts a non-empty name', () => {
    expect(createGroupSchema.safeParse({ name: 'admins' }).success).toBe(true);
  });

  it('rejects an empty name', () => {
    expect(createGroupSchema.safeParse({ name: '' }).success).toBe(false);
  });
});

describe('addMemberSchema', () => {
  it('accepts a positive integer userId', () => {
    expect(addMemberSchema.safeParse({ userId: 1 }).success).toBe(true);
  });

  it('rejects a non-integer userId', () => {
    expect(addMemberSchema.safeParse({ userId: 1.5 }).success).toBe(false);
  });

  it('rejects a missing userId', () => {
    expect(addMemberSchema.safeParse({}).success).toBe(false);
  });
});
