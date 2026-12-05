/**
 * PV1 M1 wave C, task 10: REST + OpenAPI for parity fields.
 * GET /rest/bug/:id accepts a numeric id or an alias (aliases are never purely numeric). Keep the path param
 * named `id` so the existing OpenAPI path key `/rest/bug/{id}` stays valid. Responses carry keywords: string[] (sorted).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function authHeaders() {
  const user = await createUser();
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

const NEW_FIELDS = [
  'assigneeEmail',
  'qaContactEmail',
  'alias',
  'whiteboard',
  'targetMilestoneId',
  'deadline',
  'everconfirmed',
  'keywords',
];

async function parityBug() {
  const t = await createTaxonomy();
  const m = await prisma.milestone.create({ data: { name: 'M1', productId: t.product.id } });
  const bug = await insertBug(t);
  await prisma.bug.update({
    where: { id: bug.id },
    data: {
      assigneeEmail: 'dev@x.io',
      qaContactEmail: 'qa@x.io',
      alias: 'my-alias',
      whiteboard: 'wb',
      targetMilestoneId: m.id,
      deadline: new Date('2030-01-15T00:00:00.000Z'),
      everconfirmed: true,
    },
  });
  for (const name of ['regression', 'crash']) {
    const kw = await prisma.keyword.create({ data: { name } });
    await prisma.bugKeyword.create({ data: { bugId: bug.id, keywordId: kw.id } });
  }
  return { t, bug, m };
}

describe('GET /rest/bug/:idOrAlias', () => {
  it('resolves a bug by alias', async () => {
    const { bug } = await parityBug();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug/my-alias',
      headers: await authHeaders(),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(bug.id);
  });

  it('resolves an alias case-insensitively', async () => {
    const { bug } = await parityBug();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug/MY-Alias',
      headers: await authHeaders(),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(bug.id);
  });

  it('still resolves a numeric id', async () => {
    const { bug } = await parityBug();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: await authHeaders(),
    });

    expect(res.statusCode).toBe(200);
  });

  it('returns the 404 envelope for an unknown alias', async () => {
    await parityBug();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug/no-such-alias',
      headers: await authHeaders(),
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('returns 404 for an alias of a bug in a product the viewer cannot see', async () => {
    const group = await createGroupRow('secret');
    const t = await createTaxonomy('hid');
    await setControl(t.product.id, group.id, { memberControl: 'Mandatory' });
    const bug = await insertBug(t);
    await prisma.bug.update({ where: { id: bug.id }, data: { alias: 'hidden-one' } });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug/hidden-one',
      headers: await authHeaders(),
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });
});

describe('bug responses include the parity fields', () => {
  it('GET /rest/bug/:id returns the scalar parity fields', async () => {
    const { bug, m } = await parityBug();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: await authHeaders(),
    });

    expect(res.json()).toMatchObject({
      assigneeEmail: 'dev@x.io',
      qaContactEmail: 'qa@x.io',
      alias: 'my-alias',
      whiteboard: 'wb',
      targetMilestoneId: m.id,
      deadline: '2030-01-15T00:00:00.000Z',
      everconfirmed: true,
    });
  });

  it('GET /rest/bug/:id returns keywords as a sorted array of names', async () => {
    const { bug } = await parityBug();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: await authHeaders(),
    });

    expect(res.json().keywords).toEqual(['crash', 'regression']);
  });

  it('GET /rest/bug/:id returns an empty keywords array and null optional fields for a plain bug', async () => {
    const t = await createTaxonomy();
    const bug = await insertBug(t);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}`,
      headers: await authHeaders(),
    });

    expect(res.json()).toMatchObject({
      keywords: [],
      alias: null,
      whiteboard: null,
      deadline: null,
      targetMilestoneId: null,
      everconfirmed: false,
    });
  });

  it('GET /rest/bug returns the parity fields when selected as columns', async () => {
    const { bug, m } = await parityBug();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?columns=id,${NEW_FIELDS.join(',')}`,
      headers: await authHeaders(),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data[0]).toEqual({
      id: bug.id,
      assigneeEmail: 'dev@x.io',
      qaContactEmail: 'qa@x.io',
      alias: 'my-alias',
      whiteboard: 'wb',
      targetMilestoneId: m.id,
      deadline: '2030-01-15T00:00:00.000Z',
      everconfirmed: true,
      keywords: ['crash', 'regression'],
    });
  });

  it('GET /rest/bug filters by a parity chart field', async () => {
    const { bug } = await parityBug();
    await insertBug(await createTaxonomy('2'));
    const chart = JSON.stringify([[{ field: 'alias', operator: 'equals', value: 'my-alias' }]]);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${encodeURIComponent(chart)}&columns=id`,
      headers: await authHeaders(),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((b: { id: number }) => b.id)).toEqual([bug.id]);
  });
});

describe('OpenAPI parity properties', () => {
  async function schemas() {
    const res = await app.inject({ method: 'GET', url: '/documentation/json' });
    return res.json();
  }

  it.each(NEW_FIELDS)('documents %s on the GET /rest/bug/{id} response', async (field) => {
    const doc = await schemas();

    const schema =
      doc.paths['/rest/bug/{id}'].get.responses['200'].content['application/json'].schema;

    expect(schema.properties?.[field], field).toBeDefined();
  });

  it('documents keywords as an array of strings', async () => {
    const doc = await schemas();

    const schema =
      doc.paths['/rest/bug/{id}'].get.responses['200'].content['application/json'].schema;

    expect(schema.properties?.keywords).toMatchObject({ type: 'array', items: { type: 'string' } });
  });
});
