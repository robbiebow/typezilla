import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createUser, loginAs, type TestUser } from '../helpers/fixtures';

// Test-only RFC 6238 reference implementation (HMAC-SHA1, 6 digits, 30s steps)
// used to compute valid codes against deterministic secrets and a fixed time.
const B32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Decode(secret: string): Buffer {
  let bits = '';
  for (const ch of secret.replace(/=+$/, '').toUpperCase()) {
    const idx = B32_ALPHABET.indexOf(ch);
    if (idx < 0) throw new Error(`bad base32 char: ${ch}`);
    bits += idx.toString(2).padStart(5, '0');
  }
  const bytes = (bits.match(/.{8}/g) ?? []).map((b) => Number.parseInt(b, 2));
  return Buffer.from(bytes);
}

/** RFC 6238 code for `secret` at 30s step `step`. */
function totpAt(secret: string, step: number): string {
  const counter = Buffer.alloc(8);
  counter.writeUInt32BE(Math.floor(step / 2 ** 32), 0);
  counter.writeUInt32BE(step % 2 ** 32, 4);
  const digest = createHmac('sha1', base32Decode(secret)).update(counter).digest();
  const offset = digest[digest.length - 1] & 0xf;
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    (digest[offset + 1] << 16) |
    (digest[offset + 2] << 8) |
    digest[offset + 3];
  return String(binary % 10 ** 6).padStart(6, '0');
}

// Fixed time, exact 30s step boundary. Only Date is faked so MySQL/Prisma
// sockets and timers keep working; both the test and the server read T0.
const T0 = Date.UTC(2026, 0, 15, 12, 0, 0);
const STEP = Math.floor(T0 / 30_000);
const codeFor = (secret: string, step = STEP) => totpAt(secret, step);
const sidCookie = (res: { cookies?: Array<{ name: string; value: string }> }) =>
  res.cookies?.find((c) => c.name === 'sid')?.value;

let app: ReturnType<typeof buildApp>;

beforeEach(() => {
  vi.useFakeTimers({ now: T0, toFake: ['Date'] });
  app = buildApp();
});

afterEach(async () => {
  await app.close();
  vi.useRealTimers();
});

const post = (url: string, payload?: object, cookie?: string) =>
  app.inject({ method: 'POST', url, payload, headers: cookie ? { cookie } : {} });

/** Enrolls and activates TOTP for `user`, returning the enrolled secret and recovery codes. */
async function enrollAndActivate(user: TestUser) {
  const sid = await loginAs(app, user);
  const enroll = await post('/auth/mfa/enroll', undefined, sid);
  expect(enroll.statusCode).toBe(200);
  const { secret } = enroll.json() as { secret: string };
  const activate = await post('/auth/mfa/activate', { code: codeFor(secret) }, sid);
  expect(activate.statusCode).toBe(200);
  const { recoveryCodes } = activate.json() as { recoveryCodes: string[] };
  return { sid, secret, recoveryCodes };
}

/** Password login for an MFA-enabled user: returns the MFA challenge token. */
async function passwordLoginForMfa(user: TestUser): Promise<string> {
  const res = await post('/auth/login', { email: user.email, password: user.password });
  expect(res.statusCode).toBe(401);
  const body = res.json() as { mfaToken: string };
  return body.mfaToken;
}

describe('M1 MFA — TOTP enrollment and activation', () => {
  it('POST /auth/mfa/enroll returns a base32 secret and an otpauth URL containing it', async () => {
    const user = await createUser();
    const sid = await loginAs(app, user);

    const res = await post('/auth/mfa/enroll', undefined, sid);

    expect(res.statusCode).toBe(200);
    const body = res.json() as { secret: string; otpauthUrl: string };
    expect(body.secret).toMatch(/^[A-Z2-7]{32}$/);
    expect(body.otpauthUrl).toMatch(/^otpauth:\/\/totp\//);
    expect(body.otpauthUrl).toContain(encodeURIComponent(body.secret));
  });

  it('POST /auth/mfa/enroll requires an authenticated session', async () => {
    await createUser();

    const res = await post('/auth/mfa/enroll');

    expect(res.statusCode).toBe(401);
  });

  it('a pending enrollment does not yet require MFA at login', async () => {
    const user = await createUser();
    const sid = await loginAs(app, user);
    const enroll = await post('/auth/mfa/enroll', undefined, sid);
    expect(enroll.statusCode).toBe(200);

    const res = await post('/auth/login', { email: user.email, password: user.password });

    expect(res.statusCode).toBe(200);
    expect(sidCookie(res)).toBeTruthy();
  });

  it('POST /auth/mfa/activate rejects an invalid TOTP code', async () => {
    const user = await createUser();
    const sid = await loginAs(app, user);
    const enroll = await post('/auth/mfa/enroll', undefined, sid);
    expect(enroll.statusCode).toBe(200);
    const { secret } = enroll.json() as { secret: string };

    const res = await post('/auth/mfa/activate', { code: '000000' }, sid);

    expect(res.statusCode).toBe(400);
  });

  it('POST /auth/mfa/activate with the current code enables MFA and returns recovery codes', async () => {
    const user = await createUser();

    const { recoveryCodes } = await enrollAndActivate(user);

    expect(recoveryCodes).toHaveLength(8);
    for (const code of recoveryCodes) expect(code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(new Set(recoveryCodes).size).toBe(8);
  });
});

describe('M1 MFA — login challenge', () => {
  it('correct password with MFA enabled returns a 401 MFA-required challenge and no session cookie', async () => {
    const user = await createUser();
    await enrollAndActivate(user);

    const res = await post('/auth/login', { email: user.email, password: user.password });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({
      error: true,
      code: 401,
      mfaRequired: true,
      mfaToken: expect.any(String),
      message: expect.any(String),
    });
    expect(sidCookie(res)).toBeUndefined();
  });

  it('wrong password with MFA enabled returns a plain 401 without an MFA challenge', async () => {
    const user = await createUser();
    await enrollAndActivate(user);

    const res = await post('/auth/login', { email: user.email, password: 'wrong-password' });

    expect(res.statusCode).toBe(401);
    expect(res.json()).not.toHaveProperty('mfaRequired');
    expect(res.json()).not.toHaveProperty('mfaToken');
  });

  it('POST /auth/mfa/verify with a valid code completes login and sets a session cookie', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    const mfaToken = await passwordLoginForMfa(user);

    const res = await post('/auth/mfa/verify', { mfaToken, code: codeFor(secret, STEP + 1) });

    expect(res.statusCode).toBe(200);
    expect(res.json().user).toMatchObject({ id: user.id, email: user.email });
    const sid = sidCookie(res);
    expect(sid).toBeTruthy();
    expect(await prisma.session.findFirst({ where: { userId: user.id, id: sid } })).toBeTruthy();
  });

  it('POST /auth/mfa/verify with an invalid code does not log in', async () => {
    const user = await createUser();
    await enrollAndActivate(user);
    const mfaToken = await passwordLoginForMfa(user);

    const res = await post('/auth/mfa/verify', { mfaToken, code: '000000' });

    expect(res.statusCode).toBe(401);
    expect(sidCookie(res)).toBeUndefined();
  });

  it('POST /auth/mfa/verify rejects an unknown mfaToken', async () => {
    await createUser();

    const res = await post('/auth/mfa/verify', { mfaToken: 'deadbeef', code: '123456' });

    expect(res.statusCode).toBe(401);
    expect(sidCookie(res)).toBeUndefined();
  });

  it('an mfaToken cannot be reused after a successful verification', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    const mfaToken = await passwordLoginForMfa(user);
    // The activation burned the current step; the next step's code is still
    // drift-valid and completes the login.
    const ok = await post('/auth/mfa/verify', { mfaToken, code: codeFor(secret, STEP + 1) });
    expect(ok.statusCode).toBe(200);

    const replay = await post('/auth/mfa/verify', { mfaToken, code: codeFor(secret, STEP + 1) });

    expect(replay.statusCode).toBe(401);
    expect(sidCookie(replay)).toBeUndefined();
  });
});

describe('M1 MFA — single-use recovery codes', () => {
  it('a recovery code completes the MFA login step and sets a session cookie', async () => {
    const user = await createUser();
    const { recoveryCodes } = await enrollAndActivate(user);
    const mfaToken = await passwordLoginForMfa(user);

    const res = await post('/auth/mfa/recovery', { mfaToken, code: recoveryCodes[0] });

    expect(res.statusCode).toBe(200);
    expect(res.json().user).toMatchObject({ id: user.id, email: user.email });
    expect(sidCookie(res)).toBeTruthy();
  });

  it('a used recovery code cannot be replayed', async () => {
    const user = await createUser();
    const { recoveryCodes } = await enrollAndActivate(user);
    const first = await post('/auth/mfa/recovery', {
      mfaToken: await passwordLoginForMfa(user),
      code: recoveryCodes[0],
    });
    expect(first.statusCode).toBe(200);

    const replay = await post('/auth/mfa/recovery', {
      mfaToken: await passwordLoginForMfa(user),
      code: recoveryCodes[0],
    });

    expect(replay.statusCode).toBe(401);
    expect(sidCookie(replay)).toBeUndefined();
  });

  it('each recovery code is independent (a second code still works)', async () => {
    const user = await createUser();
    const { recoveryCodes } = await enrollAndActivate(user);
    await post('/auth/mfa/recovery', {
      mfaToken: await passwordLoginForMfa(user),
      code: recoveryCodes[0],
    });

    const res = await post('/auth/mfa/recovery', {
      mfaToken: await passwordLoginForMfa(user),
      code: recoveryCodes[1],
    });

    expect(res.statusCode).toBe(200);
  });

  it('an unknown recovery code is rejected', async () => {
    const user = await createUser();
    await enrollAndActivate(user);
    const mfaToken = await passwordLoginForMfa(user);

    const res = await post('/auth/mfa/recovery', { mfaToken, code: 'AAAA-BBBB' });

    expect(res.statusCode).toBe(401);
    expect(sidCookie(res)).toBeUndefined();
  });
});
