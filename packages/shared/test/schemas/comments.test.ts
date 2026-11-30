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
});
