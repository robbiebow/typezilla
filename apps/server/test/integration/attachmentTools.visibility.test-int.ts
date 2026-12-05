import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { createUser, loginAs } from '../helpers/fixtures';
import {
  attachmentFixture,
  hiddenAttachment,
  insider,
  type TestApp,
} from './attachmentToolsFixture';

let app: TestApp;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

describe('attachment tools visibility', () => {
  it.each(['tools', 'diff', 'diff?format=raw'])(
    'returns 404 for a missing attachment on %s',
    async (suffix) => {
      const cookie = await loginAs(app, await createUser());
      const res = await app.inject({
        method: 'GET',
        url: `/rest/attachment/999999/${suffix}`,
        headers: { cookie },
      });
      expect(res.statusCode).toBe(404);
      expect(res.json()).toMatchObject({ error: true });
    },
  );

  it('returns 404 for every tools view when the bug is hidden', async () => {
    const attachment = await hiddenAttachment('tools-hidden');
    const cookie = await loginAs(app, await createUser());
    for (const suffix of ['tools', 'diff', 'diff?format=raw']) {
      const res = await app.inject({
        method: 'GET',
        url: `/rest/attachment/${attachment.id}/${suffix}`,
        headers: { cookie },
      });
      expect(res.statusCode).toBe(404);
    }
  });

  it('returns 404 for private attachments to non-insiders and allows insiders', async () => {
    const { attachment } = await attachmentFixture('tools-private', undefined, { isPrivate: true });
    const outsiderCookie = await loginAs(app, await createUser());
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/attachment/${attachment.id}/tools`,
          headers: { cookie: outsiderCookie },
        })
      ).statusCode,
    ).toBe(404);

    const insiderCookie = await loginAs(app, await insider());
    expect(
      (
        await app.inject({
          method: 'GET',
          url: `/rest/attachment/${attachment.id}/tools`,
          headers: { cookie: insiderCookie },
        })
      ).statusCode,
    ).toBe(200);
  });
});
