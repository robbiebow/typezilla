import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createTaxonomy, createUser, insertBug, loginAs } from '../helpers/fixtures';
import { multipart, PATCH_OLD, type TestApp } from './attachmentToolsFixture';

let app: TestApp;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

describe('attachment upload patch metadata', () => {
  it('persists multipart ispatch and description', async () => {
    const bug = await createTaxonomy('upload-patch').then(insertBug);
    const cookie = await loginAs(app, await createUser());
    const body = multipart([
      { name: 'data', value: PATCH_OLD, filename: 'fix.patch', type: 'text/plain' },
      { name: 'ispatch', value: '1' },
      { name: 'description', value: 'Patch from multipart' },
    ]);
    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/attachment`,
      headers: { cookie, 'content-type': body.contentType },
      payload: body.payload,
    });

    expect(res.statusCode).toBe(201);
    const id = res.json().id ?? res.json().ids?.[0];
    expect(await prisma.attachment.findUniqueOrThrow({ where: { id } })).toMatchObject({
      isPatch: true,
      description: 'Patch from multipart',
    });
  });

  it('exposes description, isPrivate, and isPatch in attachment list metadata', async () => {
    const bug = await createTaxonomy('upload-list').then(insertBug);
    const cookie = await loginAs(app, await createUser());
    const body = multipart([
      { name: 'data', value: PATCH_OLD, filename: 'fix.patch', type: 'text/plain' },
      { name: 'ispatch', value: '1' },
      { name: 'description', value: 'Visible metadata' },
    ]);
    await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/attachment`,
      headers: { cookie, 'content-type': body.contentType },
      payload: body.payload,
    });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/attachment`,
      headers: { cookie },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().attachments[0]).toMatchObject({
      description: 'Visible metadata',
      isPrivate: false,
      isPatch: true,
    });
  });

  it('still rejects private multipart uploads from non-insiders', async () => {
    const bug = await createTaxonomy('upload-private').then(insertBug);
    const cookie = await loginAs(app, await createUser());
    const body = multipart([
      { name: 'data', value: PATCH_OLD, filename: 'fix.patch', type: 'text/plain' },
      { name: 'ispatch', value: '1' },
      { name: 'description', value: 'Secret' },
      { name: 'is_private', value: '1' },
    ]);
    const res = await app.inject({
      method: 'POST',
      url: `/rest/bug/${bug.id}/attachment`,
      headers: { cookie, 'content-type': body.contentType },
      payload: body.payload,
    });

    expect(res.statusCode).toBe(403);
    expect(await prisma.attachment.count({ where: { bugId: bug.id } })).toBe(0);
  });
});
