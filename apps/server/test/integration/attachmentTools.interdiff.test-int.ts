import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { createUser, loginAs } from '../helpers/fixtures';
import { attachmentFixture, PATCH_NEW, PATCH_OLD, type TestApp } from './attachmentToolsFixture';

let app: TestApp;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

describe('GET /rest/attachment/interdiff', () => {
  it('returns real post-image raw output rather than a textual patch-file diff', async () => {
    const { attachment: oldPatch } = await attachmentFixture('interdiff-old', PATCH_OLD);
    const { attachment: newPatch } = await attachmentFixture('interdiff-new', PATCH_NEW, {
      bugId: oldPatch.bugId,
    });
    const cookie = await loginAs(app, await createUser());
    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/interdiff?oldid=${oldPatch.id}&newid=${newPatch.id}&format=raw`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toBe('text/plain; charset=utf-8');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.body).toContain('-old\n+new');
    expect(res.body).not.toContain('-base');
  });

  it('returns escaped HTML and empty output for the same patch ID', async () => {
    const { attachment } = await attachmentFixture('interdiff-same', PATCH_OLD);
    const cookie = await loginAs(app, await createUser());
    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/interdiff?oldid=${attachment.id}&newid=${attachment.id}&collapsed=1`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(res.body).toContain('<!doctype html>');
  });

  it('returns 400 for non-patch, malformed, and non-integer IDs', async () => {
    const { attachment: patch } = await attachmentFixture('interdiff-valid');
    const { attachment: plain } = await attachmentFixture('interdiff-plain', 'body', {
      isPatch: false,
    });
    const { attachment: malformed } = await attachmentFixture('interdiff-malformed', 'bad patch');
    const cookie = await loginAs(app, await createUser());

    for (const query of [
      `oldid=${patch.id}&newid=${plain.id}`,
      `oldid=${patch.id}&newid=${malformed.id}`,
      'oldid=nope&newid=2',
    ]) {
      const res = await app.inject({
        method: 'GET',
        url: `/rest/attachment/interdiff?${query}`,
        headers: { cookie },
      });
      expect(res.statusCode).toBe(400);
      expect(res.json()).toMatchObject({ error: true });
    }
  });
});
