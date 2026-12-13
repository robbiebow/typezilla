import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createUser,
  loginAs,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const HEX64 = /^[0-9a-f]{64}$/;
const creds = { email: 'new@x.io', password: 'password123' };

const post = (url: string, payload?: object, headers: Record<string, string> = {}) =>
  app.inject({ method: 'POST', url, payload, headers });

describe('POST /auth/register', () => {
  it('returns 201 with userId and a 64-hex activationToken', async () => {
    const res = await post('/auth/register', creds);

    expect(res.statusCode).toBe(201);
    expect(res.json()).toEqual({
      userId: expect.any(Number),
      activationToken: expect.stringMatching(HEX64),
    });
  });

  it('creates the inactive user and the activation token rows', async () => {
    const res = await post('/auth/register', creds);

    const { userId } = res.json();
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    expect(user.isActive).toBe(false);
    expect(await prisma.activationToken.count({ where: { userId } })).toBe(1);
  });

  it('does not leak passwordHash or the plaintext password', async () => {
    const res = await post('/auth/register', creds);

    expect(res.statusCode).toBe(201);
    expect(res.body).not.toContain('passwordHash');
    expect(res.body).not.toContain(creds.password);
  });

  it('returns 409 with the error envelope for a duplicate email', async () => {
    await post('/auth/register', creds);

    const res = await post('/auth/register', creds);

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: true, code: 409, message: expect.any(String) });
  });

  it('returns 400 and writes nothing for an invalid body', async () => {
    const res = await post('/auth/register', { email: 'bad', password: 'x' });

    expect(res.statusCode).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });
});

describe('POST /auth/activate', () => {
  async function registered() {
    const res = await post('/auth/register', creds);
    return res.json() as { userId: number; activationToken: string };
  }

  it('returns 200, activates the user and sets usedAt', async () => {
    const { userId, activationToken } = await registered();

    const res = await post('/auth/activate', { token: activationToken });

    expect(res.statusCode).toBe(200);
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const token = await prisma.activationToken.findFirstOrThrow({ where: { userId } });
    expect(user.isActive).toBe(true);
    expect(token.usedAt).toBeInstanceOf(Date);
  });

  it('returns 400 on a second use of the token', async () => {
    const { activationToken } = await registered();
    await post('/auth/activate', { token: activationToken });

    const res = await post('/auth/activate', { token: activationToken });

    expect(res.statusCode).toBe(400);
  });

  it('returns 400 for an expired token and leaves the user inactive', async () => {
    const { userId, activationToken } = await registered();
    await prisma.activationToken.updateMany({
      where: { userId },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });

    const res = await post('/auth/activate', { token: activationToken });

    expect(res.statusCode).toBe(400);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: userId } })).isActive).toBe(false);
  });

  it('returns the same 400 body for an unknown token as for a used one', async () => {
    const { activationToken } = await registered();
    await post('/auth/activate', { token: activationToken });
    const used = await post('/auth/activate', { token: activationToken });

    const unknown = await post('/auth/activate', { token: 'f'.repeat(64) });

    expect(unknown.statusCode).toBe(400);
    expect(unknown.json()).toEqual(used.json());
  });

  it('returns 400 when the token is missing from the body', async () => {
    const res = await post('/auth/activate', {});

    expect(res.statusCode).toBe(400);
  });
});

describe('POST /auth/login', () => {
  it('returns 200 with {id,email} user info and no passwordHash', async () => {
    const user = await createUser();

    const res = await post('/auth/login', { email: user.email, password: user.password });

    expect(res.statusCode).toBe(200);
    expect(res.json().user ?? res.json()).toMatchObject({ id: user.id, email: user.email });
    expect(res.body).not.toContain('passwordHash');
    expect(res.body).not.toContain(user.passwordHash);
  });

  it('sets an HttpOnly, SameSite=Strict sid cookie', async () => {
    const user = await createUser();

    const res = await post('/auth/login', { email: user.email, password: user.password });

    const header = String(res.headers['set-cookie']);
    expect(header).toMatch(/^sid=[^;]+/);
    expect(header).toMatch(/HttpOnly/i);
    expect(header).toMatch(/SameSite=Strict/i);
  });

  it('does not set the Secure flag outside production', async () => {
    const user = await createUser();

    const res = await post('/auth/login', { email: user.email, password: user.password });

    expect(String(res.headers['set-cookie'])).not.toMatch(/;\s*Secure/i);
  });

  it('creates a session row matching the cookie with a future expiry', async () => {
    const user = await createUser();

    const res = await post('/auth/login', { email: user.email, password: user.password });

    const sid = res.cookies.find((c) => c.name === 'sid')?.value;
    const session = await prisma.session.findFirstOrThrow({ where: { userId: user.id } });
    expect(decodeURIComponent(sid ?? '')).toBe(session.id);
    expect(session.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it('returns identical 401 bodies for wrong password, unknown email and inactive user', async () => {
    const active = await createUser();
    const inactive = await createUser({ active: false });

    const wrongPw = await post('/auth/login', { email: active.email, password: 'wrong-password' });
    const unknown = await post('/auth/login', { email: 'ghost@x.io', password: 'password123' });
    const notActive = await post('/auth/login', {
      email: inactive.email,
      password: inactive.password,
    });

    for (const res of [wrongPw, unknown, notActive]) {
      expect(res.statusCode).toBe(401);
      expect(res.headers['set-cookie']).toBeUndefined();
    }
    expect(unknown.json()).toEqual(wrongPw.json());
    expect(notActive.json()).toEqual(wrongPw.json());
    expect(wrongPw.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
  });

  it('creates no session on a failed login', async () => {
    const user = await createUser();

    await post('/auth/login', { email: user.email, password: 'wrong-password' });

    expect(await prisma.session.count()).toBe(0);
  });

  it('returns 400 for a missing password', async () => {
    const res = await post('/auth/login', { email: 'a@x.io' });

    expect(res.statusCode).toBe(400);
  });
});

describe('GET /auth/me', () => {
  it('reports isAdmin true for a member of the admin group', async () => {
    const user = await createUser();
    const group =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(user.id, group.id);
    const cookie = await loginAs(app, user);

    const res = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie } });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: user.id, email: user.email, isAdmin: true });
  });

  it('reports isAdmin false for a user outside the admin group', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie } });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: user.id, email: user.email, isAdmin: false });
  });
});

describe('POST /auth/logout', () => {
  it('returns 204 and deletes the session row', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await post('/auth/logout', undefined, { cookie });

    expect(res.statusCode).toBe(204);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it('clears the sid cookie', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await post('/auth/logout', undefined, { cookie });

    const header = String(res.headers['set-cookie']);
    expect(header).toMatch(/^sid=;/);
    expect(header).toMatch(/Max-Age=0|Expires=Thu, 01 Jan 1970/i);
  });

  it('rejects the old cookie afterwards with 401', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);
    await post('/auth/logout', undefined, { cookie });

    const res = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie } });

    expect(res.statusCode).toBe(401);
  });

  it('returns 204 without a cookie (idempotent)', async () => {
    const res = await post('/auth/logout');

    expect(res.statusCode).toBe(204);
  });

  it('returns 204 for a cookie whose session no longer exists', async () => {
    const res = await post('/auth/logout', undefined, { cookie: 'sid=gone' });

    expect(res.statusCode).toBe(204);
  });
});

describe('POST /auth/api-keys', () => {
  it('returns 401 without credentials', async () => {
    const res = await post('/auth/api-keys', { name: 'ci' });

    expect(res.statusCode).toBe(401);
  });

  it('returns 400 for an empty name', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await post('/auth/api-keys', { name: '' }, { cookie });

    expect(res.statusCode).toBe(400);
    expect(await prisma.apiKey.count()).toBe(0);
  });

  it('returns 201 with {id,name,key} where key is 64 hex characters', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await post('/auth/api-keys', { name: 'ci' }, { cookie });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toEqual({
      id: expect.anything(),
      name: 'ci',
      key: expect.stringMatching(HEX64),
    });
  });

  it('stores only a keyHash that differs from the returned key', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await post('/auth/api-keys', { name: 'ci' }, { cookie });

    const row = await prisma.apiKey.findFirstOrThrow({ where: { userId: user.id } });
    expect(row.keyHash).not.toBe(res.json().key);
    expect(JSON.stringify(row)).not.toContain(res.json().key);
  });

  it('issues a key that authenticates GET /auth/me via the ApiKey header', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);
    const { key } = (await post('/auth/api-keys', { name: 'ci' }, { cookie })).json();

    const res = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: { authorization: `ApiKey ${key}` },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: user.id, email: user.email });
  });

  it('never exposes the key or its hash from GET /auth/me', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);
    const { key } = (await post('/auth/api-keys', { name: 'ci' }, { cookie })).json();
    const row = await prisma.apiKey.findFirstOrThrow({ where: { userId: user.id } });

    const res = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie } });

    expect(res.body).not.toContain(key);
    expect(res.body).not.toContain(row.keyHash);
  });
});

describe('DELETE /auth/api-keys/:id', () => {
  const del = (id: unknown, headers: Record<string, string> = {}) =>
    app.inject({ method: 'DELETE', url: `/auth/api-keys/${id}`, headers });

  it('returns 401 without credentials', async () => {
    const owner = await createUser();
    const { id } = await createApiKeyFor(owner);

    const res = await del(id);

    expect(res.statusCode).toBe(401);
  });

  it('returns 204 and sets revokedAt', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);
    const { id } = await createApiKeyFor(user);

    const res = await del(id, { cookie });

    expect(res.statusCode).toBe(204);
    const row = await prisma.apiKey.findFirstOrThrow({ where: { userId: user.id } });
    expect(row.revokedAt).toBeInstanceOf(Date);
  });

  it('makes the key fail authentication with 401', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);
    const { id, key } = await createApiKeyFor(user);
    await del(id, { cookie });

    const res = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: { authorization: `ApiKey ${key}` },
    });

    expect(res.statusCode).toBe(401);
  });

  it("returns 404 when revoking another user's key and leaves it active", async () => {
    const user = await createUser();
    const other = await createUser();
    const cookie = await loginAs(app, user);
    const { id } = await createApiKeyFor(other);

    const res = await del(id, { cookie });

    expect(res.statusCode).toBe(404);
    const row = await prisma.apiKey.findFirstOrThrow({ where: { userId: other.id } });
    expect(row.revokedAt).toBeNull();
  });

  it('returns 404 for an unknown id', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await del(999_999, { cookie });

    expect(res.statusCode).toBe(404);
  });

  it('is idempotent: revoking twice returns 204 both times', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);
    const { id } = await createApiKeyFor(user);
    await del(id, { cookie });

    const res = await del(id, { cookie });

    expect(res.statusCode).toBe(204);
  });
});
