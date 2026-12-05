import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { createUser, loginAs } from '../helpers/fixtures';
import { attachmentFixture, PATCH_OLD, type TestApp } from './attachmentToolsFixture';

let app: TestApp;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

describe('GET /rest/attachment/:id/diff', () => {
  it('defaults to escaped HTML with collapse details and XSS-resistant headers', async () => {
    const xss =
      '--- a/<script>.txt\n+++ b/<script>.txt\n@@ -1 +1 @@\n-old\n+<img src=x onerror=alert(1)>\n';
    const { attachment } = await attachmentFixture('diff-html', xss, {
      description: '<script>alert(1)</script>',
    });
    const cookie = await loginAs(app, await createUser());
    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/diff?collapsed=1&headers=0`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('text/html');
    expect(res.headers['content-security-policy']).toContain("default-src 'none'");
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.body).toContain('<details>');
    expect(res.body).not.toContain('<script>alert');
    expect(res.body).not.toContain('<img src=x');
    expect(res.body).toContain('&lt;img src=x');
    expect(res.body).not.toContain('@@ -1 +1 @@');
  });

  it('preserves raw patch bytes and honors text/plain nosniff', async () => {
    const content = Buffer.from([0x2d, 0x2d, 0x2d, 0x20, 0x61, 0x2f, 0x61, 0x0d, 0x0a, 0xff]);
    const { attachment } = await attachmentFixture('diff-raw', content);
    const cookie = await loginAs(app, await createUser());
    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/diff?format=raw`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.rawPayload.equals(content)).toBe(true);
  });

  it('falls back to raw attachment bytes for non-patches and keeps obsolete patches viewable', async () => {
    const { attachment: plain } = await attachmentFixture('diff-plain', 'plain body', {
      isPatch: false,
    });
    const { attachment: obsolete } = await attachmentFixture('diff-obsolete', PATCH_OLD, {
      isObsolete: true,
    });
    const cookie = await loginAs(app, await createUser());

    const plainRes = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${plain.id}/diff`,
      headers: { cookie },
    });
    const obsoleteRes = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${obsolete.id}/diff`,
      headers: { cookie },
    });
    expect(plainRes.statusCode).toBe(200);
    expect(plainRes.body).toBe('plain body');
    expect(obsoleteRes.statusCode).toBe(200);
    expect(obsoleteRes.body).toContain('file.txt');
  });
});
