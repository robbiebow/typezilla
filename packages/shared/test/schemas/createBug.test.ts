import { describe, expect, it } from 'vitest';
import { createBugSchema } from '@typezilla/shared';

const validPayload = {
  summary: 'Crash on startup',
  productId: 1,
  componentId: 2,
  versionId: 3,
  reporterEmail: 'reporter@example.com',
};

describe('createBugSchema', () => {
  it('accepts a valid payload', () => {
    const result = createBugSchema.safeParse(validPayload);

    expect(result.success).toBe(true);
  });

  it('rejects a payload missing summary', () => {
    const { summary: _summary, ...payload } = validPayload;

    const result = createBugSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });

  it('rejects a payload missing productId', () => {
    const { productId: _productId, ...payload } = validPayload;

    const result = createBugSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });

  it('rejects a payload missing componentId', () => {
    const { componentId: _componentId, ...payload } = validPayload;

    const result = createBugSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });

  it('rejects a payload missing versionId', () => {
    const { versionId: _versionId, ...payload } = validPayload;

    const result = createBugSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });

  it('rejects a payload missing reporterEmail', () => {
    const { reporterEmail: _reporterEmail, ...payload } = validPayload;

    const result = createBugSchema.safeParse(payload);

    expect(result.success).toBe(false);
  });

  it('rejects a non-integer productId', () => {
    const result = createBugSchema.safeParse({ ...validPayload, productId: 1.5 });

    expect(result.success).toBe(false);
  });

  it('rejects an empty summary', () => {
    const result = createBugSchema.safeParse({ ...validPayload, summary: '' });

    expect(result.success).toBe(false);
  });

  it('fills optional fields with defaults when omitted', () => {
    const result = createBugSchema.safeParse(validPayload);

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data).toMatchObject({
      severity: 'normal',
      priority: 'P3',
      status: 'UNCONFIRMED',
    });
  });
});
