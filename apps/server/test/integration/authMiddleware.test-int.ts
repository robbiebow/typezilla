import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { requireAuth } from '../../src/middleware/auth';
import { createApiKeyFor, createSessionFor, createUser, loginAs } from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
  // Test-only routes: one protected, one public.
  app.get('/_test/protected', { preHandler: requireAuth }, async (request) => ({
    user: (request as unknown as { user: unknown }).user,
  }));
  app.get('/_test/public', async () => ({ ok: true }));
});
afterEach(async () => {
  await app.close();
});

const get = (url: string, headers: Record<string, string> = {}) =>
  app.inject({ method: 'GET', url, headers });

describe('requireAuth: session cookie', () => {
  it('populates request.user from a valid sid cookie', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await get('/_test/protected', { cookie });

    expect(res.statusCode).toBe(200);
    expect(res.json().user).toMatchObject({ id: user.id, email: user.email });
    expect(res.body).not.toContain('passwordHash');
  });

  it('returns 401 for an expired session', async () => {
    const user = await createUser();
    await createSessionFor(user, 'expired-1', -1000);

    const res = await get('/_test/protected', { cookie: 'sid=expired-1' });

    expect(res.statusCode).toBe(401);
  });

  it('returns 401 for an unknown sid', async () => {
    const res = await get('/_test/protected', { cookie: `sid=${randomUUID()}` });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
  });

  it('returns 401 when the session user is inactive', async () => {
    const user = await createUser({ active: false });
    await createSessionFor(user, 'inactive-1');

    const res = await get('/_test/protected', { cookie: 'sid=inactive-1' });

    expect(res.statusCode).toBe(401);
  });
});

describe('requireAuth: ApiKey header', () => {
  it('populates request.user from a valid ApiKey header', async () => {
    const user = await createUser();
    const { key } = await createApiKeyFor(user);

    const res = await get('/_test/protected', { authorization: `ApiKey ${key}` });

    expect(res.statusCode).toBe(200);
    expect(res.json().user).toMatchObject({ id: user.id, email: user.email });
  });

  it('returns 401 for a revoked key', async () => {
    const user = await createUser();
    const { id, key } = await createApiKeyFor(user);
    await prisma.apiKey.update({ where: { id }, data: { revokedAt: new Date() } });

    const res = await get('/_test/protected', { authorization: `ApiKey ${key}` });

    expect(res.statusCode).toBe(401);
  });

  it('returns 401 for an unknown key', async () => {
    const res = await get('/_test/protected', { authorization: `ApiKey ${'a'.repeat(64)}` });

    expect(res.statusCode).toBe(401);
  });

  it.each([
    ['wrong scheme', (k: string) => `Bearer ${k}`],
    ['scheme only', () => 'ApiKey'],
    ['scheme with empty key', () => 'ApiKey '],
    ['key only', (k: string) => k],
  ])('returns 401 for a malformed header (%s)', async (_label, build) => {
    const user = await createUser();
    const { key } = await createApiKeyFor(user);

    const res = await get('/_test/protected', { authorization: build(key) });

    expect(res.statusCode).toBe(401);
  });

  it('returns 401 when the key owner is inactive', async () => {
    const user = await createUser();
    const { key } = await createApiKeyFor(user);
    await prisma.user.update({ where: { id: user.id }, data: { isActive: false } });

    const res = await get('/_test/protected', { authorization: `ApiKey ${key}` });

    expect(res.statusCode).toBe(401);
  });
});

describe('requireAuth: no credentials and public routes', () => {
  it('returns 401 with the error envelope when no credentials are sent', async () => {
    const res = await get('/_test/protected');

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
  });

  it('leaves a route without the preHandler public', async () => {
    const res = await get('/_test/public');

    expect(res.statusCode).toBe(200);
  });
});

describe('GET /auth/me', () => {
  it('returns 401 without credentials', async () => {
    const res = await get('/auth/me');

    expect(res.statusCode).toBe(401);
  });

  it('returns {id,email} for an authenticated user without passwordHash', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await get('/auth/me', { cookie });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: user.id, email: user.email });
    expect(res.body).not.toContain('passwordHash');
  });
});
