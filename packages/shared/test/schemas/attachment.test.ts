import { describe, expect, it } from 'vitest';
import { createAttachmentSchema } from '@typezilla/shared';

const base = { filename: 'a.txt', mimeType: 'text/plain', content: Buffer.from('hi') };

describe('createAttachmentSchema', () => {
  it('rejects an empty filename', () => {
    expect(createAttachmentSchema.safeParse({ ...base, filename: '' }).success).toBe(false);
  });

  it('rejects an empty mimeType', () => {
    expect(createAttachmentSchema.safeParse({ ...base, mimeType: '' }).success).toBe(false);
  });

  it('accepts a Buffer as content', () => {
    expect(createAttachmentSchema.safeParse(base).success).toBe(true);
  });

  it('accepts a Uint8Array as content', () => {
    const r = createAttachmentSchema.safeParse({ ...base, content: new Uint8Array([1, 2]) });
    expect(r.success).toBe(true);
  });

  it('rejects a string as content', () => {
    expect(createAttachmentSchema.safeParse({ ...base, content: 'text' }).success).toBe(false);
  });
});
