import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { createUser, loginAs } from '../helpers/fixtures';
import {
  attachmentFixture,
  hiddenAttachment,
  PATCH_NEW,
  type TestApp,
} from './attachmentToolsFixture';

let app: TestApp;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

describe('interdiff authorization and validation ordering', () => {
  it('authorizes both attachments before revealing a cross-bug mismatch', async () => {
    const { attachment: visible } = await attachmentFixture('interdiff-visible');
    const hidden = await hiddenAttachment('interdiff-hidden-other-bug');
    const cookie = await loginAs(app, await createUser());
    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/interdiff?oldid=${visible.id}&newid=${hidden.id}`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(404);
    expect(res.body).not.toContain('attachment_bug_id_mismatch');
  });

  it('returns attachment_bug_id_mismatch only when both cross-bug attachments are visible', async () => {
    const { attachment: oldPatch } = await attachmentFixture('interdiff-bug-one');
    const { attachment: newPatch } = await attachmentFixture('interdiff-bug-two', PATCH_NEW);
    const cookie = await loginAs(app, await createUser());
    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/interdiff?oldid=${oldPatch.id}&newid=${newPatch.id}`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toMatchObject({ error: true, code: 'attachment_bug_id_mismatch' });
  });

  it('returns 404 when either attachment is private or missing', async () => {
    const { attachment: visible } = await attachmentFixture('interdiff-private-visible');
    const { attachment: privatePatch } = await attachmentFixture('interdiff-private', PATCH_NEW, {
      isPrivate: true,
    });
    const cookie = await loginAs(app, await createUser());

    for (const newid of [privatePatch.id, 999999]) {
      const res = await app.inject({
        method: 'GET',
        url: `/rest/attachment/interdiff?oldid=${visible.id}&newid=${newid}`,
        headers: { cookie },
      });
      expect(res.statusCode).toBe(404);
    }
  });
});
