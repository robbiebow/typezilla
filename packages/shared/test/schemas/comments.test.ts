import { describe, expect, it } from 'vitest';
import { listCommentsQuerySchema } from '@typezilla/shared';

describe('listCommentsQuerySchema', () => {
  it('defaults to limit=50 and offset=0 when omitted', () => {
    const result = listCommentsQuerySchema.safeParse({});

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.limit).toBe(50);
    expect(result.data.offset).toBe(0);
  });

  it('accepts an empty object and yields only defaults', () => {
    const result = listCommentsQuerySchema.safeParse({});

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(Object.keys(result.data).sort()).toEqual(['limit', 'offset']);
  });

  it('rejects a non-integer limit', () => {
    const result = listCommentsQuerySchema.safeParse({ limit: 2.5 });

    expect(result.success).toBe(false);
  });

  it('rejects a negative limit', () => {
    const result = listCommentsQuerySchema.safeParse({ limit: -1 });

    expect(result.success).toBe(false);
  });

  it('rejects a limit greater than 250', () => {
    const result = listCommentsQuerySchema.safeParse({ limit: 251 });

    expect(result.success).toBe(false);
  });

  it('accepts a limit of 250 (upper boundary, shared paginationSchema)', () => {
    const result = listCommentsQuerySchema.safeParse({ limit: 250 });

    expect(result.success).toBe(true);
  });

  it('accepts a limit of 100', () => {
    const result = listCommentsQuerySchema.safeParse({ limit: 100 });

    expect(result.success).toBe(true);
  });

  it('rejects a non-integer offset', () => {
    const result = listCommentsQuerySchema.safeParse({ offset: 0.5 });

    expect(result.success).toBe(false);
  });

  it('rejects a negative offset', () => {
    const result = listCommentsQuerySchema.safeParse({ offset: -1 });

    expect(result.success).toBe(false);
  });

  it('accepts an offset of 0 (lower boundary)', () => {
    const result = listCommentsQuerySchema.safeParse({ offset: 0 });

    expect(result.success).toBe(true);
  });
});
