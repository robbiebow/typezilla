/**
 * M3 Wave C2, task 18–19: REST and OpenAPI for custom fields.
 *
 * - POST /rest/bug and PUT /rest/bug/:id accept `customFields` (Record<cfName, unknown>);
 *   invalid input (unknown name, wrong type, bad option value) yields the 400 envelope with the
 *   field name in the message.
 * - GET /rest/bug/:id returns `customFields` in the same value shapes as getBug.
 * - The OpenAPI document lists `customFields` on the bug response schema.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { createCustomField, invalidate } from '../../src/repositories/customFieldRepository';
import { createApiKeyFor, createTaxonomy, createUser, insertBug } from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  invalidate();
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function authHeaders() {
  const user = await createUser();
  // createApiKeyFor is async; without the await `key` is undefined and every request 401s.
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

async function mkFields() {
  await createCustomField({ name: 'cf_text', label: 'Text', type: 'TEXT' });
  await createCustomField({
    name: 'cf_team',
    label: 'Team',
    type: 'SELECT',
    options: [{ value: 'A' }, { value: 'B' }],
  });
}

async function newBugBody(t: Awaited<ReturnType<typeof createTaxonomy>>) {
  return {
    summary: 'custom fields bug',
    productId: t.product.id,
    componentId: t.component.id,
    // POST /rest/bug takes versionId + reporterEmail (see restApi.test-int.ts).
    versionId: t.version.id,
    reporterEmail: 'reporter@example.com',
    description: 'd',
    severity: 'minor',
    priority: 'P3',
    op_sys: 'Linux',
    hardware: 'PC',
  };
}

describe('POST /rest/bug with customFields', () => {
  it('stores typed values and GET returns them', async () => {
    const t = await createTaxonomy();
    await mkFields();
    const headers = await authHeaders();

    const create = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_text: 'hello', cf_team: 'A' } },
    });
    expect(create.statusCode).toBe(201);
    const id = create.json().id;

    const get = await app.inject({ method: 'GET', url: `/rest/bug/${id}`, headers });
    expect(get.statusCode).toBe(200);
    expect(get.json().customFields).toEqual({ cf_text: 'hello', cf_team: 'A' });
  });

  it('returns the 400 envelope naming an unknown field', async () => {
    const t = await createTaxonomy();
    await mkFields();
    const headers = await authHeaders();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_nope: 'x' } },
    });
    expect(res.statusCode).toBe(400);
    const body = res.json();
    expect(body).toEqual(envelope(400));
    expect(body.message).toContain('cf_nope');
  });

  it('returns the 400 envelope for a bad option value', async () => {
    const t = await createTaxonomy();
    await mkFields();
    const headers = await authHeaders();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_team: 'NOPE' } },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });
});

describe('PUT /rest/bug/:id with customFields', () => {
  it('sets, changes and clears values', async () => {
    const t = await createTaxonomy();
    await mkFields();
    const bug = await insertBug(t);
    const headers = await authHeaders();

    const put1 = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers,
      payload: { customFields: { cf_text: 'v1' } },
    });
    expect(put1.statusCode).toBe(200);
    expect(put1.json().customFields.cf_text).toBe('v1');

    const put2 = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers,
      payload: { customFields: { cf_team: 'B' } },
    });
    expect(put2.statusCode).toBe(200);
    expect(put2.json().customFields).toMatchObject({ cf_text: 'v1', cf_team: 'B' });

    const put3 = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers,
      payload: { customFields: { cf_text: null } },
    });
    expect(put3.statusCode).toBe(200);
    expect(put3.json().customFields.cf_text).toBeNull();
  });

  it('returns the 400 envelope for a wrong-typed value', async () => {
    const t = await createTaxonomy();
    await mkFields();
    const bug = await insertBug(t);
    const headers = await authHeaders();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bug.id}`,
      headers,
      payload: { customFields: { cf_text: 12345 } },
    });
    expect(res.statusCode).toBe(400);
    const body = res.json();
    expect(body).toEqual(envelope(400));
    expect(body.message).toContain('cf_text');
  });
});

describe('OpenAPI', () => {
  it('documents customFields on the bug response', async () => {
    const res = await app.inject({ method: 'GET', url: '/documentation/json' });
    const doc = res.json();
    const bugGet =
      doc.paths['/rest/bug/{id}'].get.responses['200'].content['application/json'].schema;
    expect(bugGet.properties.customFields).toBeDefined();
    const bugPost = doc.paths['/rest/bug'].post.requestBody.content['application/json'].schema;
    expect(JSON.stringify(bugPost)).toContain('customFields');
  });
});
