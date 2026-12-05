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

const URL_ONE = 'https://example.com/issues/1';
const URL_TWO = 'https://example.com/issues/2';
const URL_THREE = 'https://example.com/issues/3';
const OLD_URL = 'https://example.com/issues/old';
const URLBASE = 'http://localhost:3000';

let app: ReturnType<typeof buildApp>;

beforeEach(async () => {
  app = buildApp();
  await setSystemParameter('use_see_also', '1');
  await setSystemParameter('urlbase', URLBASE);
});

afterEach(async () => {
  await app.close();
  await prisma.systemParameter.deleteMany({
    where: { name: { in: ['use_see_also', 'urlbase'] } },
  });
});

async function editorFixture(suffix: string) {
  const taxonomy = await createTaxonomy(suffix);
  const editors = await createGroupRow(`editors-${suffix}`);
  await setControl(taxonomy.product.id, editors.id, { editBugs: true });
  const actor = await createUser({ email: `editor-${suffix}@x.io` });
  await addToGroup(actor.id, editors.id);
  const bug = await insertBug(taxonomy);
  return { taxonomy, actor, bug };
}

async function authHeaders(user: TestUser) {
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

async function putBug(id: number, actor: TestUser, payload: Record<string, unknown>) {
  return app.inject({
    method: 'PUT',
    url: `/rest/bug/${id}`,
    headers: await authHeaders(actor),
    payload,
  });
}

async function getBug(id: number, actor: TestUser) {
  return app.inject({
    method: 'GET',
    url: `/rest/bug/${id}`,
    headers: await authHeaders(actor),
  });
}

async function seedSeeAlso(bugId: number, urls: string[]) {
  await prisma.bugSeeAlso.createMany({ data: urls.map((url) => ({ bugId, url })) });
}

async function storedUrls(bugId: number) {
  const rows = await prisma.bugSeeAlso.findMany({
    where: { bugId },
    orderBy: { url: 'asc' },
  });
  return rows.map((row) => row.url);
}

function seeAlsoActivity(bugId: number) {
  return prisma.bugActivity.findMany({
    where: { bugId, field: 'see_also' },
    orderBy: { id: 'asc' },
  });
}

function localBugUrl(id: number) {
  return `${URLBASE}/show_bug.cgi?id=${id}`;
}

function createPayload(taxonomy: Awaited<ReturnType<typeof createTaxonomy>>, seeAlso: string[]) {
  return {
    summary: 'created with see also',
    productId: taxonomy.product.id,
    componentId: taxonomy.component.id,
    versionId: taxonomy.version.id,
    reporterEmail: 'reporter@x.io',
    seeAlso,
  };
}

describe('PUT see_also replacement', () => {
  it('replaces the stored set with the supplied two URLs', async () => {
    const { actor, bug } = await editorFixture('replace');
    await seedSeeAlso(bug.id, [OLD_URL]);

    const res = await putBug(bug.id, actor, { see_also: [URL_TWO, URL_ONE] });

    expect(res.statusCode).toBe(200);
    expect(res.json().seeAlso).toEqual([URL_ONE, URL_TWO]);
    expect(await storedUrls(bug.id)).toEqual([URL_ONE, URL_TWO]);
  });

  it('clears every stored URL when see_also is an empty array', async () => {
    const { actor, bug } = await editorFixture('clear');
    await seedSeeAlso(bug.id, [URL_ONE, URL_TWO]);

    const res = await putBug(bug.id, actor, { see_also: [] });

    expect(res.statusCode).toBe(200);
    expect(res.json().seeAlso).toEqual([]);
    expect(await storedUrls(bug.id)).toEqual([]);
  });

  it('leaves stored URLs unchanged when see_also is omitted', async () => {
    const { actor, bug } = await editorFixture('omitted');
    await seedSeeAlso(bug.id, [URL_TWO, URL_ONE]);

    const res = await putBug(bug.id, actor, { summary: 'summary only' });

    expect(res.statusCode).toBe(200);
    expect(res.json().seeAlso).toEqual([URL_ONE, URL_TWO]);
    expect(await storedUrls(bug.id)).toEqual([URL_ONE, URL_TWO]);
  });

  it('collapses exact and case-variant duplicates after normalization', async () => {
    const { actor, bug } = await editorFixture('dedupe');

    const res = await putBug(bug.id, actor, {
      see_also: [
        URL_ONE,
        ' https://example.com/issues/1 ',
        'https://EXAMPLE.com/issues/2',
        URL_TWO,
      ],
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().seeAlso).toEqual([URL_ONE, URL_TWO]);
    expect(await storedUrls(bug.id)).toEqual([URL_ONE, URL_TWO]);
  });

  it('returns canonical seeAlso URLs in sorted order regardless of input order', async () => {
    const { actor, bug } = await editorFixture('sorted');

    const res = await putBug(bug.id, actor, {
      // A schemeless value takes the 5.2 default scheme, http://.
      see_also: [
        'example.com/issues/3',
        ' https://example.com/issues/1 ',
        'https://example.com/issues/2',
      ],
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().seeAlso).toEqual(['http://example.com/issues/3', URL_ONE, URL_TWO]);
  });
});

describe('create and reciprocal edit permissions', () => {
  it('normalizes and deduplicates seeAlso when creating a bug', async () => {
    const { taxonomy, actor } = await editorFixture('create-normalize');

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: await authHeaders(actor),
      payload: createPayload(taxonomy, [
        ' https://example.com/issues/2 ',
        URL_ONE,
        'https://EXAMPLE.com/issues/1',
      ]),
    });

    expect(res.statusCode).toBe(201);
    expect(res.json().seeAlso).toEqual([URL_ONE, URL_TWO]);
    expect(await storedUrls(res.json().id)).toEqual([URL_ONE, URL_TWO]);
  });

  it('creates a reciprocal local-bug link visible on both bugs', async () => {
    const { taxonomy, actor } = await editorFixture('create-reciprocal');
    const target = await insertBug(taxonomy);

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: await authHeaders(actor),
      payload: createPayload(taxonomy, [localBugUrl(target.id)]),
    });

    expect(res.statusCode).toBe(201);
    const sourceId = res.json().id as number;
    const source = await getBug(sourceId, actor);
    const reciprocal = await getBug(target.id, actor);
    expect(source.json().seeAlso).toEqual([localBugUrl(target.id)]);
    expect(reciprocal.json().seeAlso).toEqual([localBugUrl(sourceId)]);
  });

  it('returns 403 and atomically writes nothing when the actor cannot edit a reciprocal target', async () => {
    const { actor, bug } = await editorFixture('target-forbidden');
    const targetTaxonomy = await createTaxonomy('target-forbidden-product');
    // The target product is restricted to a group the actor is not in.
    const owners = await createGroupRow('target-forbidden-owners');
    await setControl(targetTaxonomy.product.id, owners.id, { editBugs: true });
    const target = await insertBug(targetTaxonomy);
    await seedSeeAlso(bug.id, [OLD_URL]);

    const res = await putBug(bug.id, actor, {
      see_also: [OLD_URL, localBugUrl(target.id)],
    });

    expect(res.statusCode).toBe(403);
    expect(await storedUrls(bug.id)).toEqual([OLD_URL]);
    expect(await storedUrls(target.id)).toEqual([]);
    expect(await seeAlsoActivity(bug.id)).toEqual([]);
    expect(await seeAlsoActivity(target.id)).toEqual([]);
  });

  it('refuses to create a reciprocal link on a target the creator cannot edit', async () => {
    const { taxonomy, actor } = await editorFixture('create-target-forbidden');
    const targetTaxonomy = await createTaxonomy('create-target-forbidden-product');
    const owners = await createGroupRow('create-target-forbidden-owners');
    await setControl(targetTaxonomy.product.id, owners.id, { editBugs: true });
    const target = await insertBug(targetTaxonomy);

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: await authHeaders(actor),
      payload: createPayload(taxonomy, [localBugUrl(target.id)]),
    });

    expect(res.statusCode).toBe(403);
    expect(await storedUrls(target.id)).toEqual([]);
    expect(await seeAlsoActivity(target.id)).toEqual([]);
  });
});

describe('see_also activity and disabled parameter', () => {
  it('writes one add row on the source and one reciprocal add row on the target', async () => {
    const { taxonomy, actor, bug } = await editorFixture('activity-add');
    const target = await insertBug(taxonomy);

    const res = await putBug(bug.id, actor, { see_also: [localBugUrl(target.id)] });

    expect(res.statusCode).toBe(200);
    expect(await seeAlsoActivity(bug.id)).toHaveLength(1);
    expect((await seeAlsoActivity(bug.id))[0]).toMatchObject({
      oldValue: null,
      newValue: localBugUrl(target.id),
    });
    expect(await seeAlsoActivity(target.id)).toHaveLength(1);
    expect((await seeAlsoActivity(target.id))[0]).toMatchObject({
      oldValue: null,
      newValue: localBugUrl(bug.id),
    });
  });

  it('writes one aggregated replacement row with comma-joined removed and added URLs', async () => {
    const { actor, bug } = await editorFixture('activity-replace');
    await seedSeeAlso(bug.id, [OLD_URL, URL_THREE]);

    const res = await putBug(bug.id, actor, { see_also: [URL_TWO, URL_ONE] });

    expect(res.statusCode).toBe(200);
    const rows = await seeAlsoActivity(bug.id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      oldValue: `${OLD_URL}, ${URL_THREE}`,
      newValue: `${URL_ONE}, ${URL_TWO}`,
    });
  });

  it('writes no activity when the replacement is the existing set', async () => {
    const { actor, bug } = await editorFixture('activity-noop');
    await seedSeeAlso(bug.id, [URL_ONE, URL_TWO]);

    const res = await putBug(bug.id, actor, { see_also: [URL_TWO, URL_ONE] });

    expect(res.statusCode).toBe(200);
    expect(await seeAlsoActivity(bug.id)).toEqual([]);
  });

  it('returns 400 and rolls back a concurrent summary change while use_see_also is off', async () => {
    const { actor, bug } = await editorFixture('disabled-rollback');
    await seedSeeAlso(bug.id, [OLD_URL]);
    await setSystemParameter('use_see_also', '0');

    const res = await putBug(bug.id, actor, {
      see_also: [URL_ONE],
      summary: 'must not be saved',
    });

    expect(res.statusCode).toBe(400);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).summary).toBe('s');
    expect(await storedUrls(bug.id)).toEqual([OLD_URL]);
    expect(await prisma.bugActivity.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('still applies a PUT that omits see_also while use_see_also is off', async () => {
    const { actor, bug } = await editorFixture('disabled-omitted');
    await seedSeeAlso(bug.id, [OLD_URL]);
    await setSystemParameter('use_see_also', '0');

    const res = await putBug(bug.id, actor, { summary: 'summary still changes' });

    expect(res.statusCode).toBe(200);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).summary).toBe(
      'summary still changes',
    );
    expect(await storedUrls(bug.id)).toEqual([OLD_URL]);
  });
});
