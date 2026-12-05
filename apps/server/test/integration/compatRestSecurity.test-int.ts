/**
 * M6 REST review — compat layer security and validation fixes.
 *
 * Critical:
 * 1. `GET /rest/v1/bug/attachment/:aid` authorizes the attachment's bug: a
 *    caller who cannot see the bug gets 404 (no existence leak), private
 *    attachments get 404 for non-insiders.
 * 2. `POST /rest/v1/bug/:id/attachment` with a JSON body enforces the same
 *    insider gate on `is_private` as the multipart path: non-insiders get 403
 *    and nothing is created.
 * 3. `PUT /rest/v1/bug/comment/:commentId/tags` authorizes the comment's bug:
 *    a tagger who cannot see the bug gets 404 and nothing changes; a missing
 *    comment gets 404 (no existence leak); a non-insider tagger touching a
 *    private comment gets 404.
 *
 * Warnings:
 * - Tag updates are atomic: concurrent tag additions on one comment all land.
 * - `searchCommentTags` treats `%`/`_` in the query as literals and caps the
 *   returned tag count.
 * - `GET /rest/v1/bug/:id/history` rejects an invalid `new_since` with 400.
 * - `include_fields` accepts `_all`/`*` and `exclude_fields` works; combining
 *   both is an explicit 400.
 * - `PUT /rest/v1/bug/:id` validates `see_also` field types (400 on bad shapes).
 * - `last_change_time` on the update response is `YYYY-MM-DD HH:MM:SS`
 *   (second precision, no milliseconds) from the committed bug version.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
  type TestUser,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function actor(email?: string) {
  const user = await createUser(email ? { email } : {});
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } as Record<string, string> };
}

/** A bug restricted to a group whose members are not the given actors. */
async function hiddenBug(suffix: string) {
  const taxonomy = await createTaxonomy(suffix);
  const group = await createGroupRow(`hidden-${suffix}`);
  await setControl(taxonomy.product.id, group.id, { memberControl: 'Mandatory' });
  const bug = await insertBug(taxonomy);
  await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: group.id } });
  return bug;
}

async function makeBug(suffix: string) {
  return insertBug(await createTaxonomy(suffix));
}

async function insertAttachment(bugId: number, over: Record<string, unknown> = {}) {
  const content = Buffer.from('attachment body');
  return prisma.attachment.create({
    data: {
      bugId,
      authorEmail: 'att-author@x.io',
      filename: 'doc.txt',
      description: 'original description',
      mimeType: 'text/plain',
      size: content.length,
      content,
      ...over,
    },
  });
}

/** Creates a comment directly; returns the row. */
function insertComment(bugId: number, authorEmail: string, over: Record<string, unknown> = {}) {
  return prisma.bugComment.create({ data: { bugId, authorEmail, text: 'original', ...over } });
}

/** Configures `comment_taggers_group` with the given members and returns the group. */
async function enableTagging(...members: TestUser[]) {
  const group = await createGroupRow('compat-taggers');
  await setSystemParameter('comment_taggers_group', group.name);
  for (const member of members) await addToGroup(member.id, group.id);
  return group;
}

/** Creates the `insider` group and adds the given users to it. */
async function makeInsiders(...users: TestUser[]) {
  const group =
    (await prisma.group.findUnique({ where: { name: 'insider' } })) ??
    (await createGroupRow('insider'));
  for (const user of users) await addToGroup(user.id, group.id);
  return group;
}

const tagsFor = (commentId: number) =>
  prisma.bugCommentTag.findMany({ where: { commentId }, orderBy: { tag: 'asc' } });

describe('GET /rest/v1/bug/attachment/:aid bug authorization', () => {
  it('returns 404 and leaks nothing when the caller cannot see the attachment bug', async () => {
    const bug = await hiddenBug('att-hidden');
    await insertAttachment(bug.id, { filename: 'secret-data.txt' });
    const attacker = await actor();

    const attachment = await prisma.attachment.findFirstOrThrow({ where: { bugId: bug.id } });
    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/attachment/${attachment.id}`,
      headers: attacker.headers,
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
    expect(res.body).not.toContain('secret-data.txt');
  });

  it('returns 404 for a private attachment when the insider cannot see the bug', async () => {
    const bug = await hiddenBug('att-hidden-insider');
    const insider = await actor('insider-hidden@x.io');
    await makeInsiders(insider.user);
    await insertAttachment(bug.id, { isPrivate: true, filename: 'classified.txt' });

    const attachment = await prisma.attachment.findFirstOrThrow({ where: { bugId: bug.id } });
    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/attachment/${attachment.id}`,
      headers: insider.headers,
    });

    expect(res.statusCode).toBe(404);
    expect(res.body).not.toContain('classified.txt');
  });

  it('still returns the attachment to a caller who can see the bug', async () => {
    const bug = await makeBug('att-visible');
    const attachment = await insertAttachment(bug.id);
    const viewer = await actor();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/attachment/${attachment.id}`,
      headers: viewer.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      attachments: { [String(attachment.id)]: { id: attachment.id, file_name: 'doc.txt' } },
    });
  });
});

describe('POST /rest/v1/bug/:id/attachment JSON is_private gate', () => {
  const jsonPayload = (over: Record<string, unknown> = {}) => ({
    data: Buffer.from('json body').toString('base64'),
    file_name: 'json.txt',
    content_type: 'text/plain',
    ...over,
  });

  it('returns 403 and creates nothing when a non-insider POSTs JSON with is_private true', async () => {
    const bug = await makeBug('json-priv-out');
    const outsider = await actor();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/v1/bug/${bug.id}/attachment`,
      headers: { ...outsider.headers, 'content-type': 'application/json' },
      payload: jsonPayload({ is_private: true }),
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect(await prisma.attachment.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('creates a private attachment for an insider POSTing JSON with is_private true', async () => {
    const bug = await makeBug('json-priv-in');
    const insider = await actor('json-insider@x.io');
    await makeInsiders(insider.user);

    const res = await app.inject({
      method: 'POST',
      url: `/rest/v1/bug/${bug.id}/attachment`,
      headers: { ...insider.headers, 'content-type': 'application/json' },
      payload: jsonPayload({ is_private: true }),
    });

    expect(res.statusCode).toBe(201);
    const row = await prisma.attachment.findFirstOrThrow({ where: { bugId: bug.id } });
    expect(row.isPrivate).toBe(true);
    expect(row.filename).toBe('json.txt');
  });

  it('stores a non-insider JSON attachment as public when is_private is absent', async () => {
    const bug = await makeBug('json-public');
    const viewer = await actor();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/v1/bug/${bug.id}/attachment`,
      headers: { ...viewer.headers, 'content-type': 'application/json' },
      payload: jsonPayload(),
    });

    expect(res.statusCode).toBe(201);
    const row = await prisma.attachment.findFirstOrThrow({ where: { bugId: bug.id } });
    expect(row.isPrivate).toBe(false);
  });
});

describe('PUT /rest/v1/bug/comment/:commentId/tags authorization', () => {
  it('returns 404 and changes nothing when the tagger cannot see the comment bug', async () => {
    const tagger = await actor('hidden-tagger@x.io');
    await enableTagging(tagger.user);
    const bug = await hiddenBug('tag-hidden');
    const comment = await insertComment(bug.id, 'comment-author@x.io');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/comment/${comment.id}/tags`,
      headers: tagger.headers,
      payload: { add: ['sneaky'] },
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
    expect(await tagsFor(comment.id)).toHaveLength(0);
    expect(await prisma.bugActivity.count({ where: { bugId: bug.id, field: 'comment_tag' } })).toBe(
      0,
    );
  });

  it('returns 404 instead of letting a non-insider tagger modify a private comment', async () => {
    const tagger = await actor('private-tagger@x.io');
    await enableTagging(tagger.user);
    await makeInsiders(); // group exists and has no members: tagger is a non-insider
    const bug = await makeBug('tag-private');
    const comment = await insertComment(bug.id, 'private-author@x.io', { isPrivate: true });
    await prisma.bugCommentTag.create({ data: { commentId: comment.id, tag: 'keep' } });

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/comment/${comment.id}/tags`,
      headers: tagger.headers,
      payload: { add: ['sneaky'] },
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
    expect((await tagsFor(comment.id)).map((row) => row.tag)).toEqual(['keep']);
    expect(await prisma.bugActivity.count({ where: { bugId: bug.id, field: 'comment_tag' } })).toBe(
      0,
    );
  });

  it('lets an authorized tagger add and remove tags on a visible comment', async () => {
    const tagger = await actor('ok-tagger@x.io');
    await enableTagging(tagger.user);
    const bug = await makeBug('tag-ok');
    const comment = await insertComment(bug.id, 'comment-author@x.io');
    await prisma.bugCommentTag.create({ data: { commentId: comment.id, tag: 'keep' } });

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/comment/${comment.id}/tags`,
      headers: tagger.headers,
      payload: { add: ['added'], remove: [] },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().sort()).toEqual(['added', 'keep']);
    expect((await tagsFor(comment.id)).map((row) => row.tag)).toEqual(['added', 'keep']);
  });

  it('returns 404 for a missing comment (no existence leak)', async () => {
    const tagger = await actor('missing-tagger@x.io');
    await enableTagging(tagger.user);

    const res = await app.inject({
      method: 'PUT',
      url: '/rest/v1/bug/comment/999999/tags',
      headers: tagger.headers,
      payload: { add: ['sneaky'] },
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });
});

describe('tag updates are atomic', () => {
  it('concurrent tag additions on one comment all land', async () => {
    const tagger = await actor('concurrent-tagger@x.io');
    await enableTagging(tagger.user);
    const bug = await makeBug('tag-concurrent');
    const comment = await insertComment(bug.id, 'comment-author@x.io');

    const results = await Promise.all(
      ['alpha', 'beta', 'gamma'].map((tag) =>
        app.inject({
          method: 'PUT',
          url: `/rest/v1/bug/comment/${comment.id}/tags`,
          headers: tagger.headers,
          payload: { add: [tag] },
        }),
      ),
    );

    for (const res of results) expect(res.statusCode, res.body).toBe(200);
    expect((await tagsFor(comment.id)).map((row) => row.tag)).toEqual(['alpha', 'beta', 'gamma']);
  });
});

describe('searchCommentTags LIKE escaping and limit bound', () => {
  it('treats % and _ in the query as literals', async () => {
    const tagger = await actor('search-tagger@x.io');
    await enableTagging(tagger.user);
    const bug = await makeBug('tag-search');
    const comment = await insertComment(bug.id, 'comment-author@x.io');
    await prisma.bugCommentTag.createMany({
      data: [
        { commentId: comment.id, tag: '100%' },
        { commentId: comment.id, tag: 'a_b' },
        { commentId: comment.id, tag: 'ab' },
        { commentId: comment.id, tag: 'zzz' },
      ],
    });

    const percent = await app.inject({
      method: 'GET',
      url: '/rest/v1/bug/comment/tags/%25', // decodes to `%`
      headers: tagger.headers,
    });
    expect(percent.statusCode).toBe(200);
    expect(percent.json()).toEqual(['100%']);

    const underscore = await app.inject({
      method: 'GET',
      url: '/rest/v1/bug/comment/tags/%5F', // decodes to `_`
      headers: tagger.headers,
    });
    expect(underscore.statusCode).toBe(200);
    // `_` matches only the tag containing a literal underscore: as an
    // unescaped LIKE wildcard it would match every non-empty tag.
    expect(underscore.json()).toEqual(['a_b']);

    const bang = await app.inject({
      method: 'GET',
      url: '/rest/v1/bug/comment/tags/%21', // decodes to `!` (the escape char itself)
      headers: tagger.headers,
    });
    expect(bang.statusCode).toBe(200);
    expect(bang.json()).toEqual([]);
  });

  it('caps the number of returned tags at the maximum', async () => {
    const tagger = await actor('search-limit@x.io');
    await enableTagging(tagger.user);
    const bug = await makeBug('tag-search-limit');
    const comment = await insertComment(bug.id, 'comment-author@x.io');
    await prisma.bugCommentTag.createMany({
      data: Array.from({ length: 105 }, (_, i) => ({
        commentId: comment.id,
        tag: `capi-${String(i).padStart(3, '0')}`,
      })),
    });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/v1/bug/comment/tags/capi?limit=999',
      headers: tagger.headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toHaveLength(100);
  });
});

describe('history new_since validation', () => {
  it('returns 400 for an invalid new_since', async () => {
    const { headers } = await actor();
    const bug = await makeBug('new-since-bad');
    await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers,
      payload: { summary: 'marker' },
    });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${bug.id}/history?new_since=not-a-date`,
      headers,
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('still filters with a valid new_since', async () => {
    const { headers } = await actor();
    const bug = await makeBug('new-since-ok');
    await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers,
      payload: { summary: 'marker' },
    });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${bug.id}/history?new_since=2999-01-01T00:00:00Z`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs[0].history).toEqual([]);
  });
});

describe('include_fields / exclude_fields projection', () => {
  it('include_fields=_all returns the full bug', async () => {
    const { headers } = await actor();
    const bug = await makeBug('fields-all');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${bug.id}?include_fields=_all`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs[0]).toMatchObject({ id: bug.id, summary: 's' });
  });

  it('include_fields=* returns the full bug', async () => {
    const { headers } = await actor();
    const bug = await makeBug('fields-star');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${bug.id}?include_fields=*`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs[0]).toMatchObject({ id: bug.id, summary: 's' });
  });

  it('include_fields projects to exactly the requested fields', async () => {
    const { headers } = await actor();
    const bug = await makeBug('fields-include');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${bug.id}?include_fields=id,summary`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(Object.keys(res.json().bugs[0]).sort()).toEqual(['id', 'summary']);
  });

  it('exclude_fields removes the named fields from the full bug', async () => {
    const { headers } = await actor();
    const bug = await makeBug('fields-exclude');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${bug.id}?exclude_fields=summary`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    const projected = res.json().bugs[0];
    expect(projected).toHaveProperty('id');
    expect(projected).not.toHaveProperty('summary');
  });

  it('returns 400 when both include_fields and exclude_fields are given', async () => {
    const { headers } = await actor();
    const bug = await makeBug('fields-both');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${bug.id}?include_fields=id&exclude_fields=summary`,
      headers,
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });
});

describe('PUT /rest/v1/bug/:id see_also type validation', () => {
  it('returns 400 and changes nothing when see_also.add is not an array of strings', async () => {
    const { headers } = await actor();
    const bug = await makeBug('seealso-bad');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers,
      payload: { see_also: { add: [42] } },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(await prisma.bugSeeAlso.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('returns 400 when see_also.add is not an array', async () => {
    const { headers } = await actor();
    const bug = await makeBug('seealso-bad-array');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers,
      payload: { see_also: { add: 'https://a.example/1' } },
    });

    expect(res.statusCode).toBe(400);
    expect(await prisma.bugSeeAlso.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('returns 400 when see_also is not an object', async () => {
    const { headers } = await actor();
    const bug = await makeBug('seealso-bad-object');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers,
      payload: { see_also: 'https://a.example/1' },
    });

    expect(res.statusCode).toBe(400);
    expect(await prisma.bugSeeAlso.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('applies a valid see_also add/remove', async () => {
    await setSystemParameter('use_see_also', '1');
    const { headers } = await actor();
    const bug = await makeBug('seealso-ok');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers,
      payload: { see_also: { add: ['https://a.example/1'], remove: [] } },
    });

    expect(res.statusCode).toBe(200);
    expect(await prisma.bugSeeAlso.count({ where: { bugId: bug.id } })).toBe(1);
  });
});

describe('last_change_time format', () => {
  it('is second precision without milliseconds and matches the committed version', async () => {
    const { headers } = await actor();
    const bug = await makeBug('last-change');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/v1/bug/${bug.id}`,
      headers,
      payload: { summary: 'timestamped' },
    });

    expect(res.statusCode).toBe(200);
    const { last_change_time } = res.json().bugs[0];
    expect(last_change_time).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    const row = await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } });
    expect(last_change_time).toBe(row.updatedAt.toISOString().slice(0, 19).replace('T', ' '));
  });
});
