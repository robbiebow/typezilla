/**
 * User.locale schema/API exposure (pv2-018 task 22): GET /rest/user/:email
 * exposes the user's stored locale, defaulting to 'en'. The column itself is
 * added by migration 20260101000029_user_locale (see
 * migration29-user-locale.test-int.ts).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createApiKeyFor, createUser } from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

async function authed() {
  const user = await createUser();
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

describe('GET /rest/user/:email — locale', () => {
  it("exposes the user's stored locale", async () => {
    const { user, headers } = await authed();
    await prisma.user.update({ where: { id: user.id }, data: { locale: 'no' } });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/user/${encodeURIComponent(user.email)}`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ email: user.email, locale: 'no' });
  });

  it("exposes 'en' for a user without an explicit locale", async () => {
    const { user, headers } = await authed();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/user/${encodeURIComponent(user.email)}`,
      headers,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ email: user.email, locale: 'en' });
  });
});
