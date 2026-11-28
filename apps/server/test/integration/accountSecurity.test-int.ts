import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { addComment } from '../../src/repositories/commentRepository';
import {
  createApiKeyFor,
  createTaxonomy,
  createUser,
  loginAs,
} from '../helpers/fixtures';

/**
 * Integration tests for M1 task 10a (account security, first slice): realName
 * persisted and exposed through auth responses; disabledText blocking login,
 * session and API-key use and suppressing mail (Bugzilla: a disabled account
 * receives no bugmail); password complexity on registration.
 *
 * The M1 schema task adds the user columns; until then the disabledText writes
 * fail validation, which is the red state for this slice.
 */

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
  clearSentMails();
});
afterEach(async () => {
  await app.close();
});

const post = (url: string, payload?: object) => app.inject({ method: 'POST', url, payload });
const get = (url: string, headers: Record<string, string> = {}) =>
  app.inject({ method: 'GET', url, headers });

/** Sets disabledText on a user; the column arrives with the M1 schema task. */
async function disableUser(id: number, text = 'suspended for abuse') {
  await prisma.user.update({ where: { id }, data: { disabledText: text } as never });
}

async function registerAndActivate(email: string, realName: string) {
  const reg = await post('/auth/register', { email, password: 'password123', realName });
  if (reg.statusCode !== 201) throw new Error(`register failed: ${reg.statusCode} ${reg.body}`);
  const { userId, activationToken } = reg.json();
  const act = await post('/auth/activate', { token: activationToken });
  if (act.statusCode !== 200) throw new Error(`activate failed: ${act.statusCode} ${act.body}`);
  return { userId, email };
}

describe('realName (integration)', () => {
  it('persists realName from registration', async () => {
    const { userId } = await registerAndActivate('jane-i@x.io', 'Jane Doe');

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    expect(user.realName).toBe('Jane Doe');
  });

  it('exposes realName in the login response', async () => {
    await registerAndActivate('jane-l@x.io', 'Jane Doe');

    const res = await post('/auth/login', { email: 'jane-l@x.io', password: 'password123' });

    expect(res.statusCode).toBe(200);
    expect(res.json().user).toMatchObject({ email: 'jane-l@x.io', realName: 'Jane Doe' });
  });

  it('exposes realName in /auth/me', async () => {
    const { email } = await registerAndActivate('jane-m@x.io', 'Jane Doe');
    const login = await post('/auth/login', { email, password: 'password123' });
    const cookie = `sid=${login.cookies.find((c) => c.name === 'sid')!.value}`;

    const res = await get('/auth/me', { cookie });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ email, realName: 'Jane Doe' });
  });
});

describe('disabledText (integration)', () => {
  it('refuses login for a disabled user with the error envelope', async () => {
    const user = await createUser({ email: 'banned-l@x.io' });
    await disableUser(user.id);

    const res = await post('/auth/login', { email: user.email, password: user.password });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
  });

  it('refuses an existing session whose user became disabled', async () => {
    const user = await createUser({ email: 'banned-s@x.io' });
    const cookie = await loginAs(app, user);
    await disableUser(user.id);

    const res = await get('/auth/me', { cookie });

    expect(res.statusCode).toBe(401);
  });

  it('refuses an API key whose owner became disabled', async () => {
    const user = await createUser({ email: 'banned-k@x.io' });
    const { key } = await createApiKeyFor(user);
    await disableUser(user.id);

    const res = await get('/auth/me', { authorization: `ApiKey ${key}` });

    expect(res.statusCode).toBe(401);
  });

  it('suppresses bugmail to a disabled user (Bugzilla behavior)', async () => {
    const tax = await createTaxonomy('as');
    const actor = await createUser({ email: 'actor-as@x.io' });
    const disabled = await createUser({ email: 'disabled-as@x.io' });
    // Unknown-recipient suppression drops unregistered addresses, so the
    // component's default assignee must be a registered user for the sanity
    // check below to see a delivered mail.
    await createUser({ email: tax.component.defaultAssignee });
    const bug = await prisma.bug.create({
      data: {
        productId: tax.product.id,
        componentId: tax.component.id,
        versionId: tax.version.id,
        summary: 'Crash on save',
        status: 'UNCONFIRMED',
        reporterEmail: disabled.email,
      },
    });
    await disableUser(disabled.id);

    await addComment(bug.id, actor.email, 'please retest');

    const tos = getSentMails().map((m) => String(m.to));
    expect(tos).not.toContain(disabled.email);
    // Sanity: the fixture mails someone, so the absence is suppression, not silence.
    expect(getSentMails().length).toBeGreaterThan(0);
  });
});

describe('password complexity (integration)', () => {
  it('rejects a too-short password with the error envelope and writes nothing', async () => {
    const res = await post('/auth/register', { email: 'pw-i@x.io', password: 'Abc12' });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
    expect(await prisma.user.count({ where: { email: 'pw-i@x.io' } })).toBe(0);
  });

  it('rejects letters-only passwords as too simple', async () => {
    const res = await post('/auth/register', {
      email: 'pw-letters@x.io',
      password: 'password',
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
    expect(await prisma.user.count({ where: { email: 'pw-letters@x.io' } })).toBe(0);
  });

  it('rejects a password containing the registrant email as too simple', async () => {
    const res = await post('/auth/register', {
      email: 'guessable-i@x.io',
      password: 'guessable-i@x.io1',
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
    expect(await prisma.user.count({ where: { email: 'guessable-i@x.io' } })).toBe(0);
  });
});
