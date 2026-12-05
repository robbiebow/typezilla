import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import {
  addToGroup,
  createGroupRow,
  createUser,
  loginAs,
  type TestUser,
} from '../helpers/fixtures';

/**
 * Integration tests for M1 task 10b (account recovery): login lockout after a
 * configured threshold of failures, token-based email change, forgotten
 * password, and the relation between sign-up confirmation and login.
 *
 * Proposed routes and behavior specified here (none implemented yet — this is
 * the red state):
 *
 *   Lockout
 *     - POST /auth/login counts consecutive failed attempts per account.
 *       After LOGIN_MAX_FAILURES failures the account is locked until
 *       LOGIN_LOCKOUT_MINUTES have passed; a locked login fails with the
 *       standard 401 envelope and creates no session, even with the correct
 *       password. A successful login resets the counter.
 *     - POST /auth/unlock {email} — admin-group only (403 otherwise),
 *       200 and restores login, 404 for an unknown email.
 *
 *   Email change
 *     - POST /auth/email/change {password, newEmail} (session-authed, password
 *       re-verification) → 202; stores a single-use token and mails it to the
 *       NEW address only; the account email is unchanged until confirmation.
 *       401 for a wrong password, 409 if newEmail is already registered.
 *     - POST /auth/email/confirm {token} → 200; moves the account to the new
 *       email; the token is single-use (400 on replay / unknown token).
 *
 *   Forgotten password
 *     - POST /auth/forgot-password {email} → 202 with an identical body
 *       whether or not the email exists (no account enumeration); a
 *       single-use reset token is mailed only for a known account.
 *     - POST /auth/reset-password {token, password} → 200; sets the new
 *       password; 400 on replay or unknown token.
 *
 *   Confirmed sign-up
 *     - Email confirmation for sign-up is the existing /auth/activate flow
 *       (see authRoutes.test-int.ts): register creates an inactive user and a
 *       single-use activation token; login is refused until activation. The
 *       test here pins the relation: same 401 envelope before activation,
 *       success after.
 *
 * Tokens are 64-hex and extracted from the captured test mails
 * (getSentMails()); time is deterministic via vi.useFakeTimers({ toFake:
 * ['Date'] }) as in mfa.test-int.ts.
 */

// Fixed time so lockout windows and token expiries are deterministic. Only
// Date is faked so MySQL/Prisma sockets and timers keep working.
const T0 = Date.UTC(2026, 0, 15, 12, 0, 0);
const HEX64 = /^[0-9a-f]{64}$/;
const LOCK_FAILURES = 3;
const LOCK_MINUTES = 30;

let app: ReturnType<typeof buildApp>;
const originalMax = process.env.LOGIN_MAX_FAILURES;
const originalMinutes = process.env.LOGIN_LOCKOUT_MINUTES;

beforeEach(() => {
  vi.useFakeTimers({ now: T0, toFake: ['Date'] });
  process.env.LOGIN_MAX_FAILURES = String(LOCK_FAILURES);
  process.env.LOGIN_LOCKOUT_MINUTES = String(LOCK_MINUTES);
  clearSentMails();
  app = buildApp();
});

afterEach(async () => {
  await app.close();
  vi.useRealTimers();
  if (originalMax === undefined) delete process.env.LOGIN_MAX_FAILURES;
  else process.env.LOGIN_MAX_FAILURES = originalMax;
  if (originalMinutes === undefined) delete process.env.LOGIN_LOCKOUT_MINUTES;
  else process.env.LOGIN_LOCKOUT_MINUTES = originalMinutes;
});

const post = (url: string, payload?: object, cookie?: string) =>
  app.inject({ method: 'POST', url, payload, headers: cookie ? { cookie } : {} });

const login = (email: string, password: string) => post('/auth/login', { email, password });

/** The first 64-hex string found in a captured mail's text/html body. */
function tokenFrom(mail: { text?: unknown; html?: unknown } | undefined) {
  const body = `${mail?.text ?? ''}${mail?.html ?? ''}`;
  const match = body.match(HEX64);
  if (!match) throw new Error(`no token found in captured mail: ${JSON.stringify(mail)}`);
  return match[0];
}

/** The mail sent to `email`, if any. */
function mailTo(email: string) {
  return getSentMails().find((m) => String(m.to) === email);
}

/** Puts a user in the `admin` group and returns their session cookie. */
async function loginAsAdmin(user: TestUser) {
  const admin =
    (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
    (await createGroupRow('admin'));
  await addToGroup(user.id, admin.id);
  const res = await login(user.email, user.password);
  expect(res.statusCode).toBe(200);
  return `sid=${res.cookies.find((c) => c.name === 'sid')!.value}`;
}

async function failLogins(user: TestUser, times = LOCK_FAILURES) {
  for (let i = 0; i < times; i++) {
    const res = await login(user.email, 'definitely-wrong-1');
    expect(res.statusCode).toBe(401);
  }
}

// ---------------------------------------------------------------------------
// Group 1: login lockout
// ---------------------------------------------------------------------------

describe('login lockout', () => {
  it('still allows the correct password one failure before the threshold', async () => {
    const user = await createUser();
    await failLogins(user, LOCK_FAILURES - 1);

    const res = await login(user.email, user.password);

    expect(res.statusCode).toBe(200);
  });

  it('locks the account after the configured threshold of failed logins', async () => {
    const user = await createUser();
    await failLogins(user);

    const res = await login(user.email, user.password);

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it('does not lock a different account', async () => {
    const victim = await createUser();
    const other = await createUser();
    await failLogins(victim);

    const res = await login(other.email, other.password);

    expect(res.statusCode).toBe(200);
  });

  it('restores login once the lockout window has passed', async () => {
    const user = await createUser();
    await failLogins(user);

    vi.setSystemTime(T0 + (LOCK_MINUTES + 1) * 60_000);
    const res = await login(user.email, user.password);

    expect(res.statusCode).toBe(200);
  });

  it('restores login after an admin unlock', async () => {
    const locked = await createUser();
    await failLogins(locked);
    const admin = await loginAsAdmin(await createUser({ email: 'admin-unlock@x.io' }));

    const res = await post('/auth/unlock', { email: locked.email }, admin);
    const loginRes = await login(locked.email, locked.password);

    expect(res.statusCode).toBe(200);
    expect(loginRes.statusCode).toBe(200);
  });

  it('rejects POST /auth/unlock with 403 for a non-admin', async () => {
    const locked = await createUser();
    await failLogins(locked);
    const plain = await loginAs(app, await createUser({ email: 'plain-unlock@x.io' }));

    const res = await post('/auth/unlock', { email: locked.email }, plain);

    expect(res.statusCode).toBe(403);
    expect((await login(locked.email, locked.password)).statusCode).toBe(401);
  });

  it('returns 404 for an unknown email once unlock works for a known one', async () => {
    const locked = await createUser();
    await failLogins(locked);
    const admin = await loginAsAdmin(await createUser({ email: 'admin-unlock2@x.io' }));
    expect((await post('/auth/unlock', { email: locked.email }, admin)).statusCode).toBe(200);

    const res = await post('/auth/unlock', { email: 'ghost-unlock@x.io' }, admin);

    expect(res.statusCode).toBe(404);
  });

  it('resets the failure counter after a successful login', async () => {
    const user = await createUser();
    await failLogins(user, LOCK_FAILURES - 1);
    expect((await login(user.email, user.password)).statusCode).toBe(200);

    await failLogins(user, LOCK_FAILURES - 1);
    const res = await login(user.email, user.password);

    expect(res.statusCode).toBe(200);
  });
});

// ---------------------------------------------------------------------------
// Group 2: email change
// ---------------------------------------------------------------------------

describe('email change', () => {
  const OLD = 'old-email@x.io';
  const NEW = 'new-email@x.io';

  async function changeEmail(user: TestUser, newEmail = NEW, password?: string) {
    const cookie = `sid=${
      (await login(user.email, user.password)).cookies.find((c) => c.name === 'sid')!.value
    }`;
    return post('/auth/email/change', { password: password ?? user.password, newEmail }, cookie);
  }

  it('requires the session, the password and a valid new email', async () => {
    const user = await createUser({ email: OLD });

    const anon = await post('/auth/email/change', { password: user.password, newEmail: NEW });
    const wrongPw = await changeEmail(user, NEW, 'wrong-password');
    const badEmail = await changeEmail(user, 'not-an-email');

    expect(anon.statusCode).toBe(401);
    expect(wrongPw.statusCode).toBe(401);
    expect(badEmail.statusCode).toBe(400);
    expect(mailTo(NEW)).toBeUndefined();
  });

  it('mails a single-use token to the new address only and keeps the old email', async () => {
    const user = await createUser({ email: OLD });

    const res = await changeEmail(user);

    expect(res.statusCode).toBe(202);
    const mail = mailTo(NEW);
    expect(mail).toBeDefined();
    expect(tokenFrom(mail)).toMatch(HEX64);
    expect(mailTo(OLD)).toBeUndefined();
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).email).toBe(OLD);
    // The old credentials keep working until confirmation.
    expect((await login(OLD, user.password)).statusCode).toBe(200);
    expect((await login(NEW, user.password)).statusCode).toBe(401);
  });

  it('does not leak the token in the HTTP response', async () => {
    const user = await createUser({ email: OLD });

    const res = await changeEmail(user);

    expect(res.statusCode).toBe(202);
    expect(res.body).not.toMatch(HEX64);
  });

  it('rejects a new email that is already registered', async () => {
    const user = await createUser({ email: OLD });
    await createUser({ email: NEW });

    const res = await changeEmail(user);

    expect(res.statusCode).toBe(409);
    expect(mailTo(NEW)).toBeUndefined();
  });

  it('confirms the change with the token and moves login to the new email', async () => {
    const user = await createUser({ email: OLD });
    await changeEmail(user);
    const token = tokenFrom(mailTo(NEW));

    const res = await post('/auth/email/confirm', { token });

    expect(res.statusCode).toBe(200);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).email).toBe(NEW);
    expect((await login(NEW, user.password)).statusCode).toBe(200);
    expect((await login(OLD, user.password)).statusCode).toBe(401);
  });

  it('rejects replay of a used email-change token', async () => {
    const user = await createUser({ email: OLD });
    await changeEmail(user);
    const token = tokenFrom(mailTo(NEW));
    await post('/auth/email/confirm', { token });

    const res = await post('/auth/email/confirm', { token });

    expect(res.statusCode).toBe(400);
    // The email did not bounce back or double-apply.
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).email).toBe(NEW);
  });

  it('rejects an unknown email-change token with 400', async () => {
    const res = await post('/auth/email/confirm', { token: 'f'.repeat(64) });

    expect(res.statusCode).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// Group 3: forgotten password and confirmed sign-up
// ---------------------------------------------------------------------------

describe('forgotten password', () => {
  it('responds identically whether or not the email exists', async () => {
    const known = await createUser({ email: 'forgot@x.io' });

    const knownRes = await post('/auth/forgot-password', { email: known.email });
    const unknownRes = await post('/auth/forgot-password', { email: 'ghost-forgot@x.io' });

    expect(knownRes.statusCode).toBe(202);
    expect(unknownRes.statusCode).toBe(202);
    expect(knownRes.json()).toEqual(unknownRes.json());
    expect(JSON.stringify(knownRes.json())).not.toMatch(/exist|unknown|found/i);
  });

  it('mails a single-use reset token only for a known account', async () => {
    const user = await createUser({ email: 'forgot-mail@x.io' });
    clearSentMails();

    await post('/auth/forgot-password', { email: user.email });
    await post('/auth/forgot-password', { email: 'ghost-mail@x.io' });

    const mails = getSentMails();
    expect(mails.length).toBe(1);
    expect(String(mails[0].to)).toBe(user.email);
    expect(tokenFrom(mails[0])).toMatch(HEX64);
  });

  it('resets the password with the mailed token and revokes it', async () => {
    const user = await createUser({ email: 'reset@x.io' });
    await post('/auth/forgot-password', { email: user.email });
    const token = tokenFrom(mailTo(user.email));

    const res = await post('/auth/reset-password', { token, password: 'new-password-9' });
    const newLogin = await login(user.email, 'new-password-9');
    const oldLogin = await login(user.email, user.password);
    const replay = await post('/auth/reset-password', { token, password: 'replay-pass-9' });

    expect(res.statusCode).toBe(200);
    expect(newLogin.statusCode).toBe(200);
    expect(oldLogin.statusCode).toBe(401);
    expect(replay.statusCode).toBe(400);
  });

  it('rejects a weak new password without changing it', async () => {
    const user = await createUser({ email: 'reset-weak@x.io' });
    await post('/auth/forgot-password', { email: user.email });
    const token = tokenFrom(mailTo(user.email));

    const res = await post('/auth/reset-password', { token, password: 'short' });

    expect(res.statusCode).toBe(400);
    expect((await login(user.email, user.password)).statusCode).toBe(200);
  });

  it('returns 400 for an unknown reset token', async () => {
    const res = await post('/auth/reset-password', {
      token: 'f'.repeat(64),
      password: 'new-password-9',
    });

    expect(res.statusCode).toBe(400);
  });
});

describe('confirmed sign-up', () => {
  /**
   * Email confirmation for sign-up is the existing /auth/activate flow from
   * authRoutes.test-int.ts: register → activation token → activate. This test
   * pins the relation to login rather than duplicating the activation suite.
   */
  it('refuses login with the standard 401 envelope until /auth/activate confirms the email', async () => {
    const reg = await post('/auth/register', {
      email: 'signup-confirm@x.io',
      password: 'password123',
    });
    expect(reg.statusCode).toBe(201);
    const { activationToken } = reg.json() as { activationToken: string };

    const before = await login('signup-confirm@x.io', 'password123');

    expect(before.statusCode).toBe(401);
    expect(before.json()).toEqual({ error: true, code: 401, message: expect.any(String) });

    expect((await post('/auth/activate', { token: activationToken })).statusCode).toBe(200);
    expect((await login('signup-confirm@x.io', 'password123')).statusCode).toBe(200);
  });
});
