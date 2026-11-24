import { describe, expect, it } from 'vitest';
import { buildAttachmentBaseRedirect } from '../../src/routes/attachmentBase';

const request = { bugId: 1, host: 'bugs.example.test', path: '/rest/attachment/1?raw=1' };
const bases = { urlbase: 'https://bugs.example.test/', sslbase: 'https://bugs.example.test/' };

describe('attachment-base configuration safety', () => {
  it.each(['javascript:alert(1)', 'ftp://cdn.example.test', '//cdn.example.test'])('rejects the invalid or non-HTTP base %s', (attachmentBase) => {
    expect(buildAttachmentBaseRedirect({ ...bases, attachmentBase }, request)).toBeNull();
  });

  it('rejects bases containing credentials', () => {
    expect(buildAttachmentBaseRedirect({ ...bases, attachmentBase: 'https://user:pass@cdn.example.test/' }, request)).toBeNull();
  });

  it('accepts only matching valid base hosts for anonymous-content policy', () => {
    const config = { ...bases, attachmentBase: 'https://cdn.example.test/prefix' };
    expect(buildAttachmentBaseRedirect(config, request)).toBe('https://cdn.example.test/prefix/rest/attachment/1?raw=1');
    expect(buildAttachmentBaseRedirect(config, { ...request, host: 'evil.example.test' })).toContain('cdn.example.test');
  });
});
