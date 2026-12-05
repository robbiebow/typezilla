/**
 * Rate limiting contract: anonymous requests are limited per IP to RATE_LIMIT_MAX (default 200);
 * authenticated requests are keyed per user with a separate bucket of 600.
 * RATE_LIMIT_MAX is read when buildApp() runs. /health is exempt.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { createApiKeyFor, createUser } from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
const original = process.env.RATE_LIMIT_MAX;
beforeEach(() => {
  process.env.RATE_LIMIT_MAX = '5';
  app = buildApp();
});
afterEach(async () => {
  await app.close();
  if (original === undefined) delete process.env.RATE_LIMIT_MAX;
  else process.env.RATE_LIMIT_MAX = original;
});

const anon = (remoteAddress = '10.0.0.1') =>
  app.inject({ method: 'GET', url: '/rest/bug', remoteAddress });

describe('rate limiting', () => {
  it('allows RATE_LIMIT_MAX anonymous requests', async () => {
    for (let i = 0; i < 5; i++) expect((await anon()).statusCode).toBe(200);
  });

  it('returns 429 with Retry-After and the error envelope on the 6th request', async () => {
    for (let i = 0; i < 5; i++) await anon();

    const res = await anon();

    expect(res.statusCode).toBe(429);
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
    expect(res.json()).toEqual({ error: true, code: 429, message: expect.any(String) });
  });

  it('limits anonymous requests per IP', async () => {
    for (let i = 0; i < 6; i++) await anon('10.0.0.1');

    expect((await anon('10.0.0.2')).statusCode).toBe(200);
  });

  it('does not block an authenticated user because of the anonymous count', async () => {
    const user = await createUser();
    const { key } = await createApiKeyFor(user);
    for (let i = 0; i < 6; i++) await anon();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug',
      remoteAddress: '10.0.0.1',
      headers: { authorization: `ApiKey ${key}` },
    });

    expect(res.statusCode).toBe(200);
  });

  it('gives authenticated users a higher bucket than RATE_LIMIT_MAX', async () => {
    const user = await createUser();
    const { key } = await createApiKeyFor(user);
    const headers = { authorization: `ApiKey ${key}` };

    for (let i = 0; i < 8; i++) {
      const res = await app.inject({ method: 'GET', url: '/rest/bug', headers });
      expect(res.statusCode).toBe(200);
    }
  });

  it('keeps separate buckets per authenticated user', async () => {
    const a = await createApiKeyFor(await createUser());
    const b = await createApiKeyFor(await createUser());
    expect(a.key).not.toBe(b.key);
    // user a sends more than RATE_LIMIT_MAX requests; user b must be unaffected
    for (let i = 0; i < 8; i++) {
      await app.inject({
        method: 'GET',
        url: '/rest/bug',
        headers: { authorization: `ApiKey ${a.key}` },
      });
    }

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug',
      headers: { authorization: `ApiKey ${b.key}` },
    });

    expect(res.statusCode).toBe(200);
  });

  it('exempts /health from rate limiting', async () => {
    for (let i = 0; i < 10; i++) {
      expect((await app.inject({ method: 'GET', url: '/health' })).statusCode).toBe(200);
    }
  });
});

describe('rate limiting: RATE_LIMIT_AUTHED_MAX override', () => {
  const original = process.env.RATE_LIMIT_AUTHED_MAX;
  beforeEach(() => {
    process.env.RATE_LIMIT_AUTHED_MAX = '2';
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
    if (original === undefined) delete process.env.RATE_LIMIT_AUTHED_MAX;
    else process.env.RATE_LIMIT_AUTHED_MAX = original;
  });

  it('caps the authenticated bucket at RATE_LIMIT_AUTHED_MAX', async () => {
    const user = await createUser();
    const { key } = await createApiKeyFor(user);
    const headers = { authorization: `ApiKey ${key}` };

    expect((await app.inject({ method: 'GET', url: '/rest/bug', headers })).statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/rest/bug', headers })).statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/rest/bug', headers })).statusCode).toBe(429);
  });
});
