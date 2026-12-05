import { describe, expect, it } from 'vitest';
import { paginated, paginationSchema } from '../src';

describe('paginationSchema', () => {
  it('defaults to limit 50 and offset 0', () => {
    expect(paginationSchema.parse({})).toEqual({ limit: 50, offset: 0 });
  });

  it('coerces query-string values to numbers', () => {
    expect(paginationSchema.parse({ limit: '10', offset: '20' })).toEqual({
      limit: 10,
      offset: 20,
    });
  });

  it('accepts limit 250 (upper boundary)', () => {
    expect(paginationSchema.safeParse({ limit: 250 }).success).toBe(true);
  });

  it('rejects limit 251', () => {
    expect(paginationSchema.safeParse({ limit: 251 }).success).toBe(false);
  });

  it('rejects a negative limit', () => {
    expect(paginationSchema.safeParse({ limit: -1 }).success).toBe(false);
  });

  it('rejects a negative offset', () => {
    expect(paginationSchema.safeParse({ offset: -1 }).success).toBe(false);
  });

  it('rejects a non-numeric limit string', () => {
    expect(paginationSchema.safeParse({ limit: 'abc' }).success).toBe(false);
  });

  it('rejects a non-integer limit', () => {
    expect(paginationSchema.safeParse({ limit: '2.5' }).success).toBe(false);
  });
});

describe('paginated', () => {
  it('returns the data/total/limit/offset envelope', () => {
    expect(paginated(['a', 'b'], 7, { limit: 2, offset: 4 })).toEqual({
      data: ['a', 'b'],
      total: 7,
      limit: 2,
      offset: 4,
    });
  });

  it('returns an empty page with total 0', () => {
    expect(paginated([], 0, { limit: 50, offset: 0 })).toEqual({
      data: [],
      total: 0,
      limit: 50,
      offset: 0,
    });
  });
});
