/**
 * PV1 M1 wave B, task 7.
 * Contract for the builder:
 * - Admin routes (hidden from OpenAPI like product routes; admin = member of the `admin` group):
 *   `GET /rest/keyword` -> `{ data: Keyword[], total }` ordered by name (any authenticated user),
 *   `POST /rest/keyword` body `{ name }` -> 201 + row (non-admin 403, duplicate name 409, invalid name 400),
 *   `DELETE /rest/keyword/:id` -> 204 (non-admin 403, unknown id 404, keyword used by a bug 409).
 * - `updateBug(id, { keywords: string[] }, actorEmail, actorUserId)` makes the BugKeyword rows match the
 *   list (names are looked up in the Keyword vocabulary), and writes exactly ONE BugActivity row with
 *   field `keywords`, oldValue/newValue = sorted, comma-joined names (null when the list is empty).
 *   An unknown keyword is a 400 (`ValidationError`) and changes nothing. An unchanged set writes no row.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ValidationError } from '../../src/errors';
import { listActivity, updateBug } from '../../src/repositories/bugRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const ACTOR = 'editor@x.io';
const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function authed(admin: boolean) {
  const user = await createUser();
  if (admin) {
    const group =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(user.id, group.id);
  }
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

const kw = (name: string) => prisma.keyword.create({ data: { name } });
const keywordNames = async (bugId: number) =>
  (await prisma.bugKeyword.findMany({ where: { bugId }, include: { keyword: true } }))
    .map((r) => r.keyword.name)
    .sort();
const keywordActivity = async (bugId: number) =>
  (await listActivity(bugId)).filter((r) => r.field === 'keywords');

async function makeBug() {
  return insertBug(await createTaxonomy());
}

describe('keyword admin routes', () => {
  it('lets an admin create a keyword (201)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/keyword',
      headers: await authed(true),
      payload: { name: 'crash' },
    });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ name: 'crash' });
    expect(await prisma.keyword.count({ where: { name: 'crash' } })).toBe(1);
  });

  it('rejects creation by a non-admin with 403 and the envelope', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/keyword',
      headers: await authed(false),
      payload: { name: 'crash' },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });

  it('rejects a duplicate keyword name with 409', async () => {
    await kw('crash');

    const res = await app.inject({
      method: 'POST',
      url: '/rest/keyword',
      headers: await authed(true),
      payload: { name: 'crash' },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
  });

  it('rejects an invalid keyword name (contains a comma) with 400', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/keyword',
      headers: await authed(true),
      payload: { name: 'a,b' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('lists keywords ordered by name for any authenticated user', async () => {
    await kw('zeta');
    await kw('alpha');

    const res = await app.inject({
      method: 'GET',
      url: '/rest/keyword',
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().total).toBe(2);
    expect(res.json().data.map((k: { name: string }) => k.name)).toEqual(['alpha', 'zeta']);
  });

  it('lets an admin delete an unused keyword (204)', async () => {
    const k = await kw('crash');

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/keyword/${k.id}`,
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(204);
    expect(await prisma.keyword.count()).toBe(0);
  });

  it('rejects deletion by a non-admin with 403', async () => {
    const k = await kw('crash');

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/keyword/${k.id}`,
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(403);
    expect(await prisma.keyword.count()).toBe(1);
  });

  it('returns 409 when deleting a keyword that is in use by a bug', async () => {
    const k = await kw('crash');
    const bug = await makeBug();
    await prisma.bugKeyword.create({ data: { bugId: bug.id, keywordId: k.id } });

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/keyword/${k.id}`,
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
    expect(await prisma.keyword.count()).toBe(1);
  });

  it('returns 404 when deleting an unknown keyword', async () => {
    const res = await app.inject({
      method: 'DELETE',
      url: '/rest/keyword/999999',
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });
});

describe('setting keywords on a bug', () => {
  it('creates BugKeyword rows for the requested keywords', async () => {
    await kw('crash');
    await kw('regression');
    const bug = await makeBug();

    await updateBug(bug.id, { keywords: ['regression', 'crash'] }, ACTOR);

    expect(await keywordNames(bug.id)).toEqual(['crash', 'regression']);
  });

  it('writes exactly one keywords activity row with sorted comma-joined names', async () => {
    await kw('crash');
    await kw('regression');
    const bug = await makeBug();

    await updateBug(bug.id, { keywords: ['regression', 'crash'] }, ACTOR);

    const rows = await keywordActivity(bug.id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      actorEmail: ACTOR,
      oldValue: null,
      newValue: 'crash,regression',
    });
  });

  it('removes BugKeyword rows no longer listed and records old and new in one row', async () => {
    const crash = await kw('crash');
    const reg = await kw('regression');
    await kw('perf');
    const bug = await makeBug();
    await prisma.bugKeyword.createMany({
      data: [
        { bugId: bug.id, keywordId: crash.id },
        { bugId: bug.id, keywordId: reg.id },
      ],
    });

    await updateBug(bug.id, { keywords: ['perf', 'crash'] }, ACTOR);

    expect(await keywordNames(bug.id)).toEqual(['crash', 'perf']);
    const rows = await keywordActivity(bug.id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      oldValue: 'crash,regression',
      newValue: 'crash,perf'.split(',').sort().join(','),
    });
  });

  it('clears all keywords with an empty list and records newValue null', async () => {
    const crash = await kw('crash');
    const bug = await makeBug();
    await prisma.bugKeyword.create({ data: { bugId: bug.id, keywordId: crash.id } });

    await updateBug(bug.id, { keywords: [] }, ACTOR);

    expect(await keywordNames(bug.id)).toEqual([]);
    const rows = await keywordActivity(bug.id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ oldValue: 'crash', newValue: null });
  });

  it('writes no activity row when the keyword set is unchanged', async () => {
    const crash = await kw('crash');
    const bug = await makeBug();
    await prisma.bugKeyword.create({ data: { bugId: bug.id, keywordId: crash.id } });

    await updateBug(bug.id, { keywords: ['crash'] }, ACTOR);

    expect(await keywordActivity(bug.id)).toHaveLength(0);
  });

  it('throws ValidationError for a keyword not in the vocabulary and changes nothing', async () => {
    await kw('crash');
    const bug = await makeBug();

    await expect(updateBug(bug.id, { keywords: ['crash', 'bogus'] }, ACTOR)).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await keywordNames(bug.id)).toEqual([]);
    expect(await keywordActivity(bug.id)).toHaveLength(0);
  });

  it('returns 400 with the envelope over REST for an unknown keyword', async () => {
    const bug = await makeBug();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: await authed(false),
      payload: { keywords: ['bogus'] },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('sets keywords over REST', async () => {
    await kw('crash');
    const bug = await makeBug();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers: await authed(false),
      payload: { keywords: ['crash'] },
    });

    expect(res.statusCode).toBe(200);
    expect(await keywordNames(bug.id)).toEqual(['crash']);
  });
});
