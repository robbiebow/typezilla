import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import { createUser, loginAs } from '../helpers/fixtures';
import { attachmentFixture, type TestApp } from './attachmentToolsFixture';

let app: TestApp;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

describe('patch diff validation and budgets', () => {
  it('returns a 400 envelope for malformed patches and fatal UTF-8 failures on HTML', async () => {
    const { attachment: malformed } = await attachmentFixture(
      'diff-malformed',
      'not a unified diff',
    );
    const { attachment: invalidUtf8 } = await attachmentFixture(
      'diff-utf8',
      Buffer.from([0xff, 0xfe]),
    );
    const cookie = await loginAs(app, await createUser());

    for (const attachment of [malformed, invalidUtf8]) {
      const res = await app.inject({
        method: 'GET',
        url: `/rest/attachment/${attachment.id}/diff`,
        headers: { cookie },
      });
      expect(res.statusCode).toBe(400);
      expect(res.json()).toMatchObject({
        error: true,
        code: expect.any(String),
        message: expect.any(String),
      });
    }
  });

  it('applies maxattachmentsize in KB: accepts 1024 bytes and rejects 1025 at a limit of 1', async () => {
    await setSystemParameter('maxattachmentsize', '1');
    const atLimit = await attachmentFixture('diff-kb-at', 'x'.repeat(1024));
    const overLimit = await attachmentFixture('diff-kb-over', 'x'.repeat(1025), {
      bugId: atLimit.attachment.bugId,
    });
    const cookie = await loginAs(app, await createUser());

    const ok = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${atLimit.attachment.id}/diff?format=raw`,
      headers: { cookie },
    });
    expect(ok.statusCode).toBe(200);

    const tooLarge = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${overLimit.attachment.id}/diff?format=raw`,
      headers: { cookie },
    });
    expect(tooLarge.statusCode).toBe(413);
    expect(tooLarge.json()).toMatchObject({ error: true, code: 'attachment_too_large' });
  });

  it('returns 413 for a patch above 50000 lines', async () => {
    const content = `--- a/a\n+++ b/a\n@@ -0,0 +1,50001 @@\n${'+x\n'.repeat(50001)}`;
    const { attachment } = await attachmentFixture('diff-lines', content);
    const cookie = await loginAs(app, await createUser());
    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/diff`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(413);
    expect(res.json()).toMatchObject({ error: true });
  });
});
