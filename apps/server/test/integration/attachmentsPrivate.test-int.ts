/**
 * M1 task 12a. Private attachments, descriptions and `isPatch`.
 *
 * Contract for the builder:
 *
 * 1. `Attachment.isPrivate` (column `isPrivate`, default `false`). A private
 *    attachment is visible only to members of the `insider` group:
 *    - `GET /rest/bug/:id/attachment` excludes it from `data` for everyone else,
 *      with no metadata leak (filename, size, description) in the payload.
 *    - `GET /rest/attachment/:id` serves its bytes to insiders and returns 404
 *      (existence not leaked, no bytes leaked) to everyone else.
 *    - `GET /bug/:idOrAlias/export.xml` omits it entirely for non-insiders and
 *      includes it with `isprivate="1"` for insiders.
 * 2. `Attachment.description` (string). Persisted through `createAttachment`
 *    (optional input field), returned by `listAttachments`/`getAttachment`,
 *    editable via `updateAttachment(id, editorId, { description })` (also exported
 *    from `src/repositories/attachmentRepository.ts`), and mapped by
 *    `mapAttachment` in `src/import/transform/attachment.ts`.
 * 3. `Attachment.isPatch` (column `isPatch`, default `false`). Persisted through
 *    `createAttachment` (optional input field), returned by list/get, and mapped
 *    from the source `ispatch` column by `mapAttachment`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { mapAttachment } from '../../src/import/transform/attachment';
import {
  createAttachment,
  getAttachment,
  listAttachments,
} from '../../src/repositories/attachmentRepository';
import type { CreateAttachmentInput } from '@typezilla/shared';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
} from '../helpers/fixtures';

const makeBug = (suffix = '1') => createTaxonomy(suffix).then(insertBug);
const file = (content: Buffer, over: Partial<CreateAttachmentInput> = {}): CreateAttachmentInput =>
  ({ filename: 'a.txt', mimeType: 'text/plain', content, ...over }) as CreateAttachmentInput;

describe('attachment isPrivate visibility', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  /** A bug with one public and one private attachment, plus an insider and an outsider. */
  async function setup(suffix = 'priv') {
    const bug = await makeBug(suffix);
    const insiderGroup = await createGroupRow('insider');
    const insider = await createUser({ email: `insider-${suffix}@x.io` });
    await addToGroup(insider.id, insiderGroup.id);
    const outsider = await createUser({ email: `outsider-${suffix}@x.io` });
    const secret = Buffer.from('TOP-SECRET-PAYLOAD');
    const privateId = (
      await prisma.attachment.create({
        data: {
          bugId: bug.id,
          authorEmail: 'a@x.io',
          filename: 'secret.txt',
          mimeType: 'text/plain',
          size: secret.length,
          content: secret,
          isPrivate: true,
        },
      })
    ).id;
    const publicId = await createAttachment(
      bug.id,
      'a@x.io',
      file(Buffer.from('public'), { filename: 'public.txt' }),
    );
    return { bug, insider, outsider, privateId, publicId, secret };
  }

  it('excludes a private attachment from the metadata list for a non-insider', async () => {
    const { bug, outsider, privateId, publicId } = await setup();
    const cookie = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/attachment`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json() as { data: { id: number }[] };
    expect(body.data.map((r) => r.id)).toEqual([publicId]);
    // No metadata leak either: the private filename must not appear anywhere.
    expect(res.body).not.toContain('secret.txt');
    expect(privateId).toBeGreaterThan(0);
  });

  it('includes a private attachment in the metadata list for an insider group member', async () => {
    const { bug, insider, privateId, publicId } = await setup();
    const cookie = await loginAs(app, insider);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/attachment`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json() as { data: { id: number }[] };
    expect(body.data.map((r) => r.id)).toEqual([publicId, privateId]);
  });

  it('serves private attachment bytes to an insider group member', async () => {
    const { insider, privateId, secret } = await setup();
    const cookie = await loginAs(app, insider);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${privateId}`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.rawPayload.length).toBe(secret.length);
    expect(Buffer.compare(res.rawPayload, secret)).toBe(0);
  });

  it('returns 404 with no bytes for a private attachment to a non-insider', async () => {
    const { outsider, privateId } = await setup();
    const cookie = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${privateId}`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(404);
    expect(res.body).not.toContain('TOP-SECRET-PAYLOAD');
  });

  it('keeps a private attachment out of the XML export for a non-insider', async () => {
    const { bug, outsider } = await setup();
    const cookie = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).not.toContain('secret.txt');
    expect(res.body).not.toContain('TOP-SECRET-PAYLOAD');
  });

  it('exports a private attachment with isprivate="1" for an insider group member', async () => {
    const { bug, insider } = await setup();
    const cookie = await loginAs(app, insider);

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('secret.txt');
    // 5.2 DTD attachment carries isobsolete/ispatch/isprivate, so match the
    // private attribute independent of attribute order.
    expect(res.body).toMatch(/<attachment\b[^>]*\bisprivate="1"[^>]*>/);
  });
});

describe('attachment description', () => {
  it('persists a description given to createAttachment', async () => {
    const bug = await makeBug('desc1');

    const id = await createAttachment(
      bug.id,
      'a@x.io',
      file(Buffer.from('hello'), { description: 'regression log' }),
    );

    const row = await prisma.attachment.findUniqueOrThrow({ where: { id } });
    expect(row.description).toBe('regression log');
  });

  it('defaults the description to an empty string', async () => {
    const bug = await makeBug('desc2');

    const id = await createAttachment(bug.id, 'a@x.io', file(Buffer.from('hello')));

    const row = await prisma.attachment.findUniqueOrThrow({ where: { id } });
    expect(row.description).toBe('');
  });

  it('returns the description from listAttachments and getAttachment', async () => {
    const bug = await makeBug('desc3');

    const id = await createAttachment(
      bug.id,
      'a@x.io',
      file(Buffer.from('hello'), { description: 'db dump' }),
    );

    const listed = await listAttachments(bug.id);
    expect(listed.find((r: { id: number }) => r.id === id)?.description).toBe('db dump');
    expect((await getAttachment(id)).description).toBe('db dump');
  });

  it('updates the description through updateAttachment', async () => {
    const bug = await makeBug('desc4');
    const author = await createUser();
    const id = await createAttachment(
      bug.id,
      author.email,
      file(Buffer.from('hello'), { description: 'first take' }),
    );

    const { updateAttachment } = (await import(
      '../../src/repositories/attachmentRepository'
    )) as typeof import('../../src/repositories/attachmentRepository') & {
      updateAttachment: unknown;
    };
    expect(typeof updateAttachment).toBe('function');

    const updated = await (
      updateAttachment as (
        id: number,
        editorId: number,
        patch: { description: string },
      ) => Promise<{ description: string }>
    )(id, author.id, { description: 'second take' });

    expect(updated.description).toBe('second take');
    expect((await prisma.attachment.findUniqueOrThrow({ where: { id } })).description).toBe(
      'second take',
    );
  });

  it('maps the description through mapAttachment (import-facing serializer)', () => {
    const mapped = mapAttachment(
      {
        attach_id: 7,
        bug_id: 3,
        description: 'db dump',
        mimetype: 'text/plain',
        filename: 'dump.txt',
        submitter_id: 1,
        creation_ts: new Date(0),
        isobsolete: 0,
        isprivate: 0,
      } as Parameters<typeof mapAttachment>[0],
      { userEmail: () => 'alice@example.com' },
    );

    expect(mapped.description).toBe('db dump');
  });
});

describe('attachment isPatch', () => {
  it('persists isPatch true when given to createAttachment', async () => {
    const bug = await makeBug('patch1');

    const id = await createAttachment(
      bug.id,
      'a@x.io',
      file(Buffer.from('diff --git'), { isPatch: true }),
    );

    const row = await prisma.attachment.findUniqueOrThrow({ where: { id } });
    expect(row.isPatch).toBe(true);
  });

  it('defaults isPatch to false when omitted', async () => {
    const bug = await makeBug('patch2');

    const id = await createAttachment(bug.id, 'a@x.io', file(Buffer.from('hello')));

    const row = await prisma.attachment.findUniqueOrThrow({ where: { id } });
    expect(row.isPatch).toBe(false);
  });

  it('exposes isPatch through listAttachments and getAttachment', async () => {
    const bug = await makeBug('patch3');

    const id = await createAttachment(
      bug.id,
      'a@x.io',
      file(Buffer.from('diff --git'), { isPatch: true }),
    );

    const listed = await listAttachments(bug.id);
    expect(listed.find((r: { id: number }) => r.id === id)?.isPatch).toBe(true);
    expect((await getAttachment(id)).isPatch).toBe(true);
  });

  it('maps the source ispatch column through mapAttachment (import-facing serializer)', () => {
    const lookups = { userEmail: () => 'alice@example.com' };
    const base = {
      attach_id: 8,
      bug_id: 3,
      description: '',
      mimetype: 'text/plain',
      filename: 'p.diff',
      submitter_id: 1,
      creation_ts: new Date(0),
      isobsolete: 0,
      isprivate: 0,
    };

    const patch = mapAttachment(
      { ...base, ispatch: 1 } as Parameters<typeof mapAttachment>[0],
      lookups,
    );
    const notPatch = mapAttachment(
      { ...base, ispatch: 0 } as Parameters<typeof mapAttachment>[0],
      lookups,
    );

    expect(patch.isPatch).toBe(true);
    expect(notPatch.isPatch).toBe(false);
  });
});
