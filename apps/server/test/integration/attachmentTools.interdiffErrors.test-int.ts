import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { createUser, loginAs } from '../helpers/fixtures';
import { attachmentFixture, type TestApp } from './attachmentToolsFixture';

let app: TestApp;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

describe('interdiff incomputable input', () => {
  it('returns a 400 interdiff3 envelope when new context is ambiguous on the old post-image', async () => {
    const oldContent = '--- a/a\n+++ b/a\n@@ -1 +1,2 @@\n-base\n+base\n+base\n';
    const newContent = '--- a/a\n+++ b/a\n@@ -1,2 +1,2 @@\n base\n-base\n+changed\n';
    const { attachment: oldPatch } = await attachmentFixture('interdiff-three-old', oldContent);
    const { attachment: newPatch } = await attachmentFixture('interdiff-three-new', newContent, {
      bugId: oldPatch.bugId,
    });
    const cookie = await loginAs(app, await createUser());

    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/interdiff?oldid=${oldPatch.id}&newid=${newPatch.id}`,
      headers: { cookie },
    });
    expect(res.statusCode).toBe(400);
    expect(res.body).toContain('interdiff3');
  });
});
