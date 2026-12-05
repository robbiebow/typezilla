import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createUser, loginAs } from '../helpers/fixtures';
import {
  attachmentFixture,
  hiddenAttachment,
  insider,
  PATCH_OLD,
  type TestApp,
} from './attachmentToolsFixture';

let app: TestApp;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

describe('GET /rest/attachment/:id/tools', () => {
  it('returns complete attachment metadata and patch text', async () => {
    const { attachment } = await attachmentFixture('tools-metadata');
    const cookie = await loginAs(app, await createUser());
    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/tools`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      attachment: {
        id: attachment.id,
        description: 'A patch',
        filename: 'fix.patch',
        isPrivate: false,
        isPatch: true,
      },
      patchText: PATCH_OLD,
    });
  });

  it('returns newest-first siblings excluding self and selects only the immediately older patch', async () => {
    const { bug, attachment: oldest } = await attachmentFixture('tools-siblings');
    const middle = await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'author@x.io',
        filename: 'middle.patch',
        description: 'Middle',
        mimeType: 'text/plain',
        size: PATCH_OLD.length,
        content: Buffer.from(PATCH_OLD),
        isPatch: true,
        isObsolete: true,
        createdAt: new Date(oldest.createdAt.getTime() + 1000),
      },
    });
    const newest = await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'author@x.io',
        filename: 'new.patch',
        description: 'New',
        mimeType: 'text/plain',
        size: PATCH_OLD.length,
        content: Buffer.from(PATCH_OLD),
        isPatch: true,
        createdAt: new Date(oldest.createdAt.getTime() + 2000),
      },
    });
    const cookie = await loginAs(app, await createUser());

    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${newest.id}/tools`,
      headers: { cookie },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().otherPatches.map((patch: { id: number }) => patch.id)).toEqual([
      middle.id,
      oldest.id,
    ]);
    expect(res.json().otherPatches.map((patch: { selected: boolean }) => patch.selected)).toEqual([
      true,
      false,
    ]);
  });

  it('hides private siblings from non-insiders while retaining them for insiders', async () => {
    const { bug, attachment } = await attachmentFixture('tools-private-siblings');
    const secret = await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'author@x.io',
        filename: 'secret.patch',
        description: 'Secret',
        mimeType: 'text/plain',
        size: PATCH_OLD.length,
        content: Buffer.from(PATCH_OLD),
        isPatch: true,
        isPrivate: true,
      },
    });
    const outsiderCookie = await loginAs(app, await createUser());
    const outsiderRes = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/tools`,
      headers: { cookie: outsiderCookie },
    });
    expect(outsiderRes.json().otherPatches.map((patch: { id: number }) => patch.id)).not.toContain(
      secret.id,
    );

    const insiderCookie = await loginAs(app, await insider());
    const insiderRes = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/tools`,
      headers: { cookie: insiderCookie },
    });
    expect(insiderRes.json().otherPatches.map((patch: { id: number }) => patch.id)).toContain(
      secret.id,
    );
  });
});
