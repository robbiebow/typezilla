import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
  setControl,
} from '../helpers/fixtures';

const URL_BASE = 'https://typezilla.test';
const localUrl = (bugId: number) => `${URL_BASE}/show_bug.cgi?id=${bugId}`;
const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

let app: ReturnType<typeof buildApp>;

beforeEach(async () => {
  app = buildApp();
  await setSystemParameter('urlbase', URL_BASE);
  await setSystemParameter('use_see_also', '1');
});

afterEach(async () => {
  await app.close();
});

async function authenticatedCookie() {
  const user = await createUser();
  return loginAs(app, user);
}

function request(
  method: 'GET' | 'POST' | 'DELETE',
  bugId: number,
  cookie: string,
  payload?: { url: string },
) {
  return app.inject({
    method,
    url: `/rest/bug/${bugId}/see_also`,
    headers: { cookie },
    payload,
  });
}

async function storedUrls(bugId: number) {
  const rows = await prisma.bugSeeAlso.findMany({
    where: { bugId },
    orderBy: { url: 'asc' },
  });
  return rows.map((row) => row.url);
}

describe('See Also collection CRUD', () => {
  it('GET returns stored canonical URLs in ascending order and bug detail exposes see_also', async () => {
    const taxonomy = await createTaxonomy('see-get');
    const bug = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();
    await prisma.bugSeeAlso.createMany({
      data: [
        { bugId: bug.id, url: 'https://z.example.com/show_bug.cgi?id=9' },
        { bugId: bug.id, url: 'https://a.example.com/browse/TZ-1' },
      ],
    });

    const res = await request('GET', bug.id, cookie);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      see_also: [
        'https://a.example.com/browse/TZ-1',
        'https://z.example.com/show_bug.cgi?id=9',
      ],
      enabled: true,
    });

    const detail = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: { cookie },
    });
    expect(detail.statusCode).toBe(200);
    expect(detail.json().see_also).toEqual([
      'https://a.example.com/browse/TZ-1',
      'https://z.example.com/show_bug.cgi?id=9',
    ]);
  });

  it('POST normalizes a URL, returns 201 once, then 200 without duplicating it', async () => {
    const taxonomy = await createTaxonomy('see-post');
    const bug = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();
    const normalized = 'https://bz.example.com/bugzilla/show_bug.cgi?id=42';

    const created = await request('POST', bug.id, cookie, {
      url: '  https://BZ.Example.com/bugzilla/show_bug.cgi?id=42  ',
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toEqual({ see_also: [normalized], enabled: true });

    const duplicate = await request('POST', bug.id, cookie, { url: normalized });

    expect(duplicate.statusCode).toBe(200);
    expect(duplicate.json()).toEqual({ see_also: [normalized], enabled: true });
    expect(await storedUrls(bug.id)).toEqual([normalized]);
  });

  it('DELETE removes a URL and a repeated DELETE remains 200 with unchanged state', async () => {
    const taxonomy = await createTaxonomy('see-delete');
    const bug = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();
    const url = 'https://jira.example.com/browse/TZ-46';
    await prisma.bugSeeAlso.create({ data: { bugId: bug.id, url } });

    const removed = await request('DELETE', bug.id, cookie, { url });

    expect(removed.statusCode).toBe(200);
    expect(removed.json()).toEqual({ see_also: [], enabled: true });
    expect(await storedUrls(bug.id)).toEqual([]);

    const repeated = await request('DELETE', bug.id, cookie, { url });

    expect(repeated.statusCode).toBe(200);
    expect(repeated.json()).toEqual({ see_also: [], enabled: true });
  });

  it('GET returns a 404 envelope for an unknown source bug', async () => {
    const cookie = await authenticatedCookie();

    const res = await request('GET', 999_999, cookie);

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({
      ...envelope(404),
      message: expect.stringMatching(/bug/i),
    });
  });

  it.each([
    ['a malformed URL', 'not a valid URL'],
    ['a local self-link', null],
  ])('POST rejects %s with a 400 envelope and writes nothing', async (_label, value) => {
    const taxonomy = await createTaxonomy('see-invalid');
    const bug = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();

    const res = await request('POST', bug.id, cookie, {
      url: value ?? localUrl(bug.id),
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(await prisma.bugSeeAlso.count()).toBe(0);
  });
});

describe('reciprocal local See Also links', () => {
  it('adding a local link stores one canonical entry on each bug', async () => {
    const taxonomy = await createTaxonomy('see-local-add');
    const a = await insertBug(taxonomy);
    const b = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();

    const res = await request('POST', a.id, cookie, { url: localUrl(b.id) });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toEqual({ see_also: [localUrl(b.id)], enabled: true });
    expect(await storedUrls(a.id)).toEqual([localUrl(b.id)]);
    expect(await storedUrls(b.id)).toEqual([localUrl(a.id)]);
  });

  it('removing a local link from either side clears both reciprocal rows', async () => {
    const taxonomy = await createTaxonomy('see-local-remove');
    const a = await insertBug(taxonomy);
    const b = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();
    await prisma.bugSeeAlso.createMany({
      data: [
        { bugId: a.id, url: localUrl(b.id) },
        { bugId: b.id, url: localUrl(a.id) },
      ],
    });

    const res = await request('DELETE', b.id, cookie, { url: localUrl(a.id) });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ see_also: [], enabled: true });
    expect(await storedUrls(a.id)).toEqual([]);
    expect(await storedUrls(b.id)).toEqual([]);
  });

  it('DELETE removes a pre-seeded one-sided row without requiring its reciprocal', async () => {
    const taxonomy = await createTaxonomy('see-one-sided-delete');
    const a = await insertBug(taxonomy);
    const b = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();
    await prisma.bugSeeAlso.create({ data: { bugId: b.id, url: localUrl(a.id) } });

    const res = await request('DELETE', b.id, cookie, { url: localUrl(a.id) });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ see_also: [], enabled: true });
    expect(await storedUrls(a.id)).toEqual([]);
    expect(await storedUrls(b.id)).toEqual([]);
  });

  it('re-adding a one-sided local link returns 200 and repairs the reciprocal row', async () => {
    const taxonomy = await createTaxonomy('see-repair');
    const a = await insertBug(taxonomy);
    const b = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();
    await prisma.bugSeeAlso.create({ data: { bugId: a.id, url: localUrl(b.id) } });

    const res = await request('POST', a.id, cookie, { url: localUrl(b.id) });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ see_also: [localUrl(b.id)], enabled: true });
    expect(await storedUrls(a.id)).toEqual([localUrl(b.id)]);
    expect(await storedUrls(b.id)).toEqual([localUrl(a.id)]);
  });

  it('returns 404 for an unknown local target and writes no source row', async () => {
    const taxonomy = await createTaxonomy('see-unknown-local');
    const a = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();

    const res = await request('POST', a.id, cookie, { url: localUrl(999_999) });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({
      ...envelope(404),
      message: expect.stringMatching(/bug/i),
    });
    expect(await storedUrls(a.id)).toEqual([]);
  });

  it('returns 403 to a caller outside the product edit group and changes neither bug', async () => {
    const taxonomy = await createTaxonomy('see-source-forbidden');
    const editors = await createGroupRow('editors');
    await setControl(taxonomy.product.id, editors.id, { editBugs: true });
    const a = await insertBug(taxonomy);
    const b = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();

    const res = await request('POST', a.id, cookie, { url: localUrl(b.id) });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect(await storedUrls(a.id)).toEqual([]);
    expect(await storedUrls(b.id)).toEqual([]);
    expect(await prisma.bugActivity.count()).toBe(0);
  });

  it('returns 403 without writing the source row when the caller cannot edit the target', async () => {
    const sourceTaxonomy = await createTaxonomy('see-source-editable');
    const targetTaxonomy = await createTaxonomy('see-target-forbidden');
    const sourceEditors = await createGroupRow('source-editors');
    const targetEditors = await createGroupRow('target-editors');
    await setControl(sourceTaxonomy.product.id, sourceEditors.id, { editBugs: true });
    await setControl(targetTaxonomy.product.id, targetEditors.id, { editBugs: true });
    const a = await insertBug(sourceTaxonomy);
    const b = await insertBug(targetTaxonomy);
    const user = await createUser();
    await addToGroup(user.id, sourceEditors.id);
    const cookie = await loginAs(app, user);

    const res = await request('POST', a.id, cookie, { url: localUrl(b.id) });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect(await storedUrls(a.id)).toEqual([]);
    expect(await storedUrls(b.id)).toEqual([]);
    expect(await prisma.bugActivity.count()).toBe(0);
  });
});

describe('use_see_also parameter off', () => {
  it('keeps reads and bug detail available while rejecting POST and DELETE', async () => {
    const taxonomy = await createTaxonomy('see-disabled');
    const bug = await insertBug(taxonomy);
    const cookie = await authenticatedCookie();
    const url = 'https://bz.example.com/bugzilla/show_bug.cgi?id=42';
    await prisma.bugSeeAlso.create({ data: { bugId: bug.id, url } });
    await setSystemParameter('use_see_also', '0');

    const get = await request('GET', bug.id, cookie);

    expect(get.statusCode).toBe(200);
    expect(get.json()).toEqual({ see_also: [url], enabled: false });

    const post = await request('POST', bug.id, cookie, {
      url: 'https://jira.example.com/browse/TZ-46',
    });
    expect(post.statusCode).toBe(400);
    expect(post.json()).toEqual(envelope(400));

    const del = await request('DELETE', bug.id, cookie, { url });
    expect(del.statusCode).toBe(400);
    expect(del.json()).toEqual(envelope(400));
    expect(await storedUrls(bug.id)).toEqual([url]);

    const detail = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: { cookie },
    });
    expect(detail.statusCode).toBe(200);
    expect(detail.json().seeAlso).toEqual([url]);
  });
});
