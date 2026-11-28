/**
 * Bugzilla REST v1 compatibility layer (task 23), base path `/rest/v1`.
 *
 * Contract documented in docs/plans/pv2-018-extension-compat-recon.md:
 * - Auth accepts `X-Bugzilla-API-Key` and `Bugzilla_api_key`/`Bugzilla_token` query
 *   params in addition to `Authorization: ApiKey <key>` and the `sid` cookie.
 * - `GET|POST /rest/v1/login` → `{id, token}` (token is a freshly minted API key),
 *   `GET /rest/v1/logout`, `GET /rest/v1/valid_login` → `{id}`.
 * - Named-array wrappers: list `{bugs, total_matches}`, get `{bugs:[...]}`,
 *   create `{id}` (201 — intentional deviation), update `{bugs:[{id,changes}]}`
 *   derived from activity, comments `{bugs:{id:{comments:[...]}}}`,
 *   attachments `{bugs:{id:[...]}}`, history `{bugs:[{id,history}]}`.
 * - Bug fields are snake_case; `customFields` flattens to top-level `cf_*`.
 * - Error envelope is unchanged: `{error:true, code:<http status>, message}`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createCustomField, invalidate } from '../../src/repositories/customFieldRepository';
import { createKeyword } from '../../src/repositories/keywordRepository';
import { createApiKeyFor, createTaxonomy, createUser, insertBug, loginAs } from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  invalidate();
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function authedHeaders() {
  const user = await createUser();
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

const get = (url: string, headers: Record<string, string> = {}) =>
  app.inject({ method: 'GET', url, headers });
const send = (method: 'POST' | 'PUT' | 'DELETE', url: string, headers: Record<string, string>, payload?: object) =>
  app.inject({ method, url, headers, payload });

function multipart(parts: { name: string; value: string | Buffer; filename?: string; type?: string }[]) {
  const boundary = '----compatboundary';
  const chunks: Buffer[] = [];
  for (const p of parts) {
    let head = `--${boundary}\r\nContent-Disposition: form-data; name="${p.name}"`;
    if (p.filename) head += `; filename="${p.filename}"`;
    head += '\r\n';
    if (p.type) head += `Content-Type: ${p.type}\r\n`;
    chunks.push(Buffer.from(`${head}\r\n`), Buffer.from(p.value), Buffer.from('\r\n'));
  }
  chunks.push(Buffer.from(`--${boundary}--\r\n`));
  return { payload: Buffer.concat(chunks), contentType: `multipart/form-data; boundary=${boundary}` };
}

describe('compat auth: Bugzilla credential forms', () => {
  it('accepts the X-Bugzilla-API-Key header', async () => {
    const user = await createUser();
    const { key } = await createApiKeyFor(user);

    const res = await get('/rest/v1/valid_login', { 'x-bugzilla-api-key': key });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ id: user.id });
  });

  it('accepts the Bugzilla_api_key query parameter', async () => {
    const user = await createUser();
    const { key } = await createApiKeyFor(user);

    const res = await get(`/rest/v1/valid_login?Bugzilla_api_key=${key}`);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ id: user.id });
  });

  it('accepts the Bugzilla_token query parameter', async () => {
    const user = await createUser();
    const { key } = await createApiKeyFor(user);

    const res = await get(`/rest/v1/valid_login?Bugzilla_token=${key}`);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ id: user.id });
  });

  it('still rejects requests without any credential (error envelope preserved)', async () => {
    const res = await get('/rest/v1/valid_login');

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });
});

describe('compat auth: login / logout / valid_login', () => {
  it('GET /rest/v1/login returns {id, token} and the token authenticates', async () => {
    const user = await createUser();

    const res = await get(`/rest/v1/login?login=${encodeURIComponent(user.email)}&password=${user.password}`);

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.id).toBe(user.id);
    expect(typeof body.token).toBe('string');

    const check = await get('/rest/v1/valid_login', { 'x-bugzilla-api-key': body.token });
    expect(check.statusCode).toBe(200);
    expect(check.json()).toEqual({ id: user.id });
  });

  it('POST /rest/v1/login accepts a JSON body with login/password', async () => {
    const user = await createUser();

    const res = await send('POST', '/rest/v1/login', {}, { login: user.email, password: user.password });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: user.id });
  });

  it('GET /rest/v1/logout succeeds', async () => {
    const { headers } = await authedHeaders();
    await loginAs(app, await createUser());

    const res = await get('/rest/v1/logout', headers);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
  });

  it('rejects bad credentials with the error envelope', async () => {
    const res = await get(`/rest/v1/login?login=nobody@x.io&password=nope`);

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });
});

describe('compat bug shapes', () => {
  it('GET /rest/v1/bug lists {bugs, total_matches} with snake_case fields', async () => {
    const { headers } = await authedHeaders();
    const t = await createTaxonomy('a');
    await insertBug(t);
    await insertBug(t, { summary: 'other' });

    const res = await get('/rest/v1/bug?limit=1', headers);

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.total_matches).toBe(2);
    expect(body.bugs).toHaveLength(1);
    const bug = body.bugs[0];
    expect(bug).toMatchObject({ summary: 's', status: 'UNCONFIRMED' });
    for (const key of Object.keys(bug)) expect(key).not.toMatch(/[A-Z]/);
  });

  it('GET /rest/v1/bug/:id returns {bugs:[bug]} with names and flattened cf_*', async () => {
    const { user, headers } = await authedHeaders();
    const t = await createTaxonomy('b');
    await createCustomField({ name: 'cf_text', label: 'Text', type: 'TEXT' });
    const created = await send('POST', '/rest/v1/bug', headers, {
      product: t.product.name,
      component: t.component.name,
      version: t.version.name,
      summary: 'compat bug',
      cf_text: 'hello',
    });
    expect(created.statusCode).toBe(201);
    const id = created.json().id;

    const res = await get(`/rest/v1/bug/${id}`, headers);

    expect(res.statusCode).toBe(200);
    const [bug] = res.json().bugs;
    expect(bug).toMatchObject({
      id,
      summary: 'compat bug',
      product: t.product.name,
      component: t.component.name,
      version: t.version.name,
      creator: user.email,
      cf_text: 'hello',
    });
    expect(bug).toHaveProperty('creation_time');
    expect(bug).toHaveProperty('last_change_time');
    expect(bug).not.toHaveProperty('customFields');
  });

  it('POST /rest/v1/bug creates with Bugzilla field names and returns {id}', async () => {
    const { user, headers } = await authedHeaders();
    const t = await createTaxonomy('c');
    await createKeyword('kw');

    const res = await send('POST', '/rest/v1/bug', headers, {
      product: t.product.name,
      component: t.component.name,
      version: t.version.name,
      summary: 'from bugzilla',
      assigned_to: 'dev@x.io',
      keywords: ['kw'],
      description: 'first comment',
    });

    expect(res.statusCode, res.body).toBe(201);
    expect(res.json()).toEqual({ id: expect.any(Number) });
    const row = await prisma.bug.findUnique({
      where: { id: res.json().id },
      include: { keywords: { select: { keyword: { select: { name: true } } } } },
    });
    expect(row).toMatchObject({ summary: 'from bugzilla', assigneeEmail: 'dev@x.io', reporterEmail: user.email });
    expect(row!.keywords.map((k) => k.keyword.name)).toEqual(['kw']);
  });

  it('PUT /rest/v1/bug/:id returns {bugs:[{id,changes}]} derived from activity', async () => {
    const { headers } = await authedHeaders();
    const t = await createTaxonomy('d');
    const bug = await insertBug(t);

    const res = await send('PUT', `/rest/v1/bug/${bug.id}`, headers, {
      summary: 'updated',
      assigned_to: 'dev@x.io',
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.bugs).toEqual([
      {
        id: bug.id,
        last_change_time: expect.any(String),
        alias: [],
        changes: {
          summary: { removed: 's', added: 'updated' },
          assigned_to: { removed: '', added: 'dev@x.io' },
        },
      },
    ]);
    const row = await prisma.bug.findUnique({ where: { id: bug.id } });
    expect(row).toMatchObject({ summary: 'updated', assigneeEmail: 'dev@x.io' });
  });

  it('PUT /rest/v1/bug/:id accepts top-level cf_* keys', async () => {
    const { headers } = await authedHeaders();
    const t = await createTaxonomy('e');
    await createCustomField({ name: 'cf_text', label: 'Text', type: 'TEXT' });
    const bug = await insertBug(t);

    const res = await send('PUT', `/rest/v1/bug/${bug.id}`, headers, { cf_text: 'set via compat' });

    expect(res.statusCode).toBe(200);
    expect(res.json().bugs[0].changes).toEqual({ cf_text: { removed: '', added: 'set via compat' } });
  });

  it('keeps the error envelope for missing bugs', async () => {
    const { headers } = await authedHeaders();

    const res = await get('/rest/v1/bug/999999', headers);

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });
});

describe('compat comments / attachments / history', () => {
  it('GET /rest/v1/bug/:id/comment wraps comments per bug id', async () => {
    const { user, headers } = await authedHeaders();
    const t = await createTaxonomy('f');
    const bug = await insertBug(t);
    await send('POST', `/rest/v1/bug/${bug.id}/comment`, headers, { comment: 'hello there' });

    const res = await get(`/rest/v1/bug/${bug.id}/comment`, headers);

    expect(res.statusCode).toBe(200);
    const body = res.json();
    const comments = body.bugs[String(bug.id)].comments;
    expect(comments).toHaveLength(1);
    expect(comments[0]).toMatchObject({ bug_id: bug.id, count: 0, text: 'hello there', creator: user.email });
    expect(comments[0]).toHaveProperty('time');
  });

  it('POST /rest/v1/bug/:id/comment returns {id}', async () => {
    const { headers } = await authedHeaders();
    const t = await createTaxonomy('g');
    const bug = await insertBug(t);

    const res = await send('POST', `/rest/v1/bug/${bug.id}/comment`, headers, { comment: 'hi' });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toEqual({ id: expect.any(Number) });
  });

  it('POST /rest/v1/bug/:id/attachment takes multipart `file` and returns {ids}', async () => {
    const { headers } = await authedHeaders();
    const t = await createTaxonomy('h');
    const bug = await insertBug(t);
    const { payload, contentType } = multipart([
      { name: 'file', value: 'body', filename: 'a.txt', type: 'text/plain' },
    ]);

    const res = await app.inject({
      method: 'POST',
      url: `/rest/v1/bug/${bug.id}/attachment`,
      headers: { ...headers, 'content-type': contentType },
      payload,
    });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toEqual({ ids: [expect.any(Number)] });
  });

  it('GET /rest/v1/bug/:id/attachment wraps attachments per bug id', async () => {
    const { headers } = await authedHeaders();
    const t = await createTaxonomy('i');
    const bug = await insertBug(t);
    const { payload, contentType } = multipart([
      { name: 'file', value: 'body', filename: 'a.txt', type: 'text/plain' },
    ]);
    const created = await app.inject({
      method: 'POST',
      url: `/rest/v1/bug/${bug.id}/attachment`,
      headers: { ...headers, 'content-type': contentType },
      payload,
    });
    const [attachmentId] = created.json().ids;

    const res = await get(`/rest/v1/bug/${bug.id}/attachment`, headers);

    expect(res.statusCode).toBe(200);
    const list = res.json().bugs[String(bug.id)];
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      id: attachmentId,
      bug_id: bug.id,
      file_name: 'a.txt',
      content_type: 'text/plain',
      size: 4,
      is_obsolete: false,
    });
  });

  it('PUT /rest/v1/bug/:id/attachment/:aid toggles is_obsolete', async () => {
    const { headers } = await authedHeaders();
    const t = await createTaxonomy('j');
    const bug = await insertBug(t);
    const { payload, contentType } = multipart([
      { name: 'file', value: 'body', filename: 'a.txt', type: 'text/plain' },
    ]);
    const created = await app.inject({
      method: 'POST',
      url: `/rest/v1/bug/${bug.id}/attachment`,
      headers: { ...headers, 'content-type': contentType },
      payload,
    });
    const [attachmentId] = created.json().ids;

    const res = await send('PUT', `/rest/v1/bug/${bug.id}/attachment/${attachmentId}`, headers, {
      is_obsolete: true,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: attachmentId, is_obsolete: true });
    const row = await prisma.attachment.findUnique({ where: { id: attachmentId } });
    expect(row!.isObsolete).toBe(true);
  });

  it('GET /rest/v1/bug/:id/history wraps grouped activity as {bugs:[{id,history}]}', async () => {
    const { user, headers } = await authedHeaders();
    const t = await createTaxonomy('k');
    const bug = await insertBug(t);
    await send('PUT', `/rest/v1/bug/${bug.id}`, headers, { summary: 'after' });

    const res = await get(`/rest/v1/bug/${bug.id}/history`, headers);

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.bugs).toHaveLength(1);
    const entry = body.bugs[0];
    expect(entry.id).toBe(bug.id);
    expect(entry.history).toEqual([
      {
        when: expect.any(String),
        who: user.email,
        changes: [{ field_name: 'summary', removed: 's', added: 'after', attach_id: null }],
      },
    ]);
  });
});

describe('compat cc / votes verb adapters', () => {
  it('PUT /rest/v1/bug/:id/cc replaces the cc list and reports added/removed', async () => {
    const { headers } = await authedHeaders();
    const t = await createTaxonomy('l');
    const bug = await insertBug(t);

    const first = await send('PUT', `/rest/v1/bug/${bug.id}/cc`, headers, {
      cc: ['a@x.io', 'b@x.io'],
    });
    expect(first.statusCode).toBe(200);
    expect(first.json()).toEqual({ changes: { cc: { added: ['a@x.io', 'b@x.io'], removed: [] } } });

    const second = await send('PUT', `/rest/v1/bug/${bug.id}/cc`, headers, { cc: ['a@x.io'] });
    expect(second.json()).toEqual({ changes: { cc: { added: [], removed: ['b@x.io'] } } });

    const rows = await prisma.bugCc.findMany({ where: { bugId: bug.id } });
    expect(rows.map((r) => r.email)).toEqual(['a@x.io']);
  });

  it('PUT /rest/v1/bug/:id/votes sets the caller vote count', async () => {
    const { headers, user } = await authedHeaders();
    const t = await createTaxonomy('m');
    await prisma.product.update({ where: { id: t.product.id }, data: { votesPerUser: 5 } });
    const bug = await insertBug(t);

    const res = await send('PUT', `/rest/v1/bug/${bug.id}/votes`, headers, { votes: 3 });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ changes: { votes: { added: 3, removed: 0 } } });
    const state = await get(`/rest/bug/${bug.id}/vote`, headers);
    expect(state.json()).toEqual({ data: { total: 3, mine: 3 } });

    const zero = await send('PUT', `/rest/v1/bug/${bug.id}/votes`, headers, { votes: 0 });
    expect(zero.json()).toEqual({ changes: { votes: { added: 0, removed: 3 } } });
    const votes = await prisma.bugVote.findMany({ where: { bugId: bug.id, email: user.email } });
    expect(votes).toHaveLength(0);
  });
});

describe('compat product / user / field', () => {
  it('GET /rest/v1/product lists {products}', async () => {
    const { headers } = await authedHeaders();
    const t = await createTaxonomy('n');

    const res = await get('/rest/v1/product', headers);

    expect(res.statusCode).toBe(200);
    const body = res.json();
    const product = body.products.find((p: { id: number }) => p.id === t.product.id);
    expect(product).toMatchObject({
      id: t.product.id,
      name: t.product.name,
      components: [{ id: t.component.id, name: t.component.name }],
      versions: [{ id: t.version.id, name: t.version.name }],
    });
  });

  it('GET /rest/v1/product/:id returns {products:[product]}', async () => {
    const { headers } = await authedHeaders();
    const t = await createTaxonomy('o');

    const res = await get(`/rest/v1/product/${t.product.id}`, headers);

    expect(res.statusCode).toBe(200);
    expect(res.json().products).toEqual([
      expect.objectContaining({ id: t.product.id, name: t.product.name }),
    ]);
  });

  it('GET /rest/v1/user/:idOrEmail accepts an email or a numeric id', async () => {
    const { user, headers } = await authedHeaders();

    const byEmail = await get(`/rest/v1/user/${encodeURIComponent(user.email)}`, headers);
    expect(byEmail.statusCode).toBe(200);
    expect(byEmail.json()).toEqual({
      users: [{ id: user.id, name: user.email, email: user.email, can_login: true }],
    });

    const byId = await get(`/rest/v1/user/${user.id}`, headers);
    expect(byId.json()).toEqual(byEmail.json());
  });

  it('GET /rest/v1/field/bug lists custom fields as {fields}', async () => {
    const { headers } = await authedHeaders();
    await createCustomField({ name: 'cf_text', label: 'Text', type: 'TEXT' });

    const res = await get('/rest/v1/field/bug', headers);

    expect(res.statusCode).toBe(200);
    const body = res.json();
    const field = body.fields.find((f: { name: string }) => f.name === 'cf_text');
    expect(field).toMatchObject({ display_name: 'Text', is_custom: true, type: 'TEXT' });
  });
});
