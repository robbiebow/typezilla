import { describe, expect, it } from 'vitest';
import { renderPatchHtml } from '@typezilla/shared/patch';

const patch = '--- a/example.txt\n+++ b/example.txt\n@@ -1 +1 @@\n-old\n+new\n';

describe('patch HTML rendering', () => {
  it('renders a complete document with file and hunk content and security headers', () => {
    const result = renderPatchHtml(patch, { description: 'Example patch' });

    expect(result.html).toContain('<!doctype html>');
    expect(result.html).toContain('Example patch');
    expect(result.html).toContain('example.txt');
    expect(result.html).toContain('@@ -1 +1 @@');
    expect(result.html).toContain('new');
    expect(result.headers).toMatchObject({
      'content-security-policy':
        "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      'x-content-type-options': 'nosniff',
    });
  });

  it('omits file and hunk headers when headers is false', () => {
    const result = renderPatchHtml(patch, { headers: false });

    expect(result.html).not.toContain('@@ -1 +1 @@');
    expect(result.html).not.toContain('--- a/example.txt');
    expect(result.html).toContain('new');
  });

  it('uses details elements for server-side collapsed rendering without scripts', () => {
    const result = renderPatchHtml(patch, { collapsed: true });

    expect(result.html).toContain('<details>');
    expect(result.html).not.toContain('<details open>');
    expect(result.html).not.toContain('<script');
  });
});
