import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createUser, loginAs, type TestUser } from '../helpers/fixtures';

// Test-only RFC 6238 reference implementation (mirrors mfa.test-int.ts) used to
// compute valid codes against deterministic secrets and a fixed time.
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
const WRONG_CODE = '000000';
/** Mirrors MFA_LOCKOUT_MS: 15 minutes of per-user lock after too many failures. */
const LOCKOUT_MS = 15 * 60_000;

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
async function enrollAndActivate(
  user: TestUser,
): Promise<{ secret: string; recoveryCodes: string[] }> {
  const sid = await loginAs(app, user);
  const enroll = await post('/auth/mfa/enroll', undefined, sid);
  expect(enroll.statusCode).toBe(200);
  const { secret } = enroll.json() as { secret: string };
  const activate = await post('/auth/mfa/activate', { code: codeFor(secret) }, sid);
  expect(activate.statusCode).toBe(200);
  const { recoveryCodes } = activate.json() as { recoveryCodes: string[] };
  return { secret, recoveryCodes };
}

/** Password login for an MFA-enabled user: returns a fresh MFA challenge token. */
async function passwordLoginForMfa(user: TestUser): Promise<string> {
  const res = await post('/auth/login', { email: user.email, password: user.password });
  expect(res.statusCode).toBe(401);
  const body = res.json() as { mfaToken: string };
  return body.mfaToken;
}

/** The user's MFA lock/failure state straight from the database. */
async function mfaState(userId: number) {
  const row = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { mfaFailureCount: true, mfaLockedUntil: true },
  });
  return {
    failureCount: row.mfaFailureCount,
    locked: row.mfaLockedUntil !== null && row.mfaLockedUntil.getTime() > Date.now(),
  };
}

/** Submits enough wrong TOTP codes on `token` to trip the per-user MFA lock. */
async function lockOutViaWrongTotp(token: string) {
  for (let i = 0; i < 5; i += 1) {
    const res = await post('/auth/mfa/verify', { mfaToken: token, code: WRONG_CODE });
    expect(res.statusCode).toBe(401);
  }
}

describe('M1 gate 3 — MFA lock enforcement across outstanding challenges', () => {
  it('a per-user lock rejects and burns every older outstanding TOTP challenge', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    // Two outstanding challenges exist; the newer one is driven into the lock.
    const olderToken = await passwordLoginForMfa(user);
    const newerToken = await passwordLoginForMfa(user);

    await lockOutViaWrongTotp(newerToken);
    expect(await mfaState(user.id)).toEqual({ failureCount: 5, locked: true });

    // The still-unexpired older challenge must not survive the lock: neither a
    // correct TOTP code nor a recovery code may complete the login.
    const totp = await post('/auth/mfa/verify', {
      mfaToken: olderToken,
      code: codeFor(secret, STEP + 1),
    });
    expect(totp.statusCode).toBe(401);

    const recovery = await post('/auth/mfa/recovery', { mfaToken: olderToken, code: 'AAAA-BBBB' });
    expect(recovery.statusCode).toBe(401);

    // The rejected older challenge is burned so it cannot be retried after expiry.
    const burned = await prisma.mfaChallenge.findMany({
      where: { userId: user.id, usedAt: null },
      select: { token: true },
    });
    expect(burned).toEqual([]);
    // No session was minted for a locked account.
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it('a concurrent TOTP burst either admits the valid code before lockout or locks every attempt out', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    const token = await passwordLoginForMfa(user);
    const validCode = codeFor(secret, STEP + 1);
    expect(validCode).not.toBe(WRONG_CODE);
    // Reserve 4 of the 5 allowed failures, then race the final wrong code
    // against a fully valid code on the same challenge.
    for (let i = 0; i < 4; i += 1) {
      const res = await post('/auth/mfa/verify', { mfaToken: token, code: WRONG_CODE });
      expect(res.statusCode).toBe(401);
    }

    const [correctRes, wrongRes, wrongRes2] = await Promise.all([
      post('/auth/mfa/verify', { mfaToken: token, code: validCode }),
      post('/auth/mfa/verify', { mfaToken: token, code: WRONG_CODE }),
      post('/auth/mfa/verify', { mfaToken: token, code: WRONG_CODE }),
    ]);

    expect(wrongRes.statusCode).toBe(401);
    expect(wrongRes2.statusCode).toBe(401);
    if (correctRes.statusCode === 200) {
      // The valid transaction won before the final failure was reserved.
      expect(correctRes.cookies?.some((c) => c.name === 'sid')).toBe(true);
      expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
      expect((await mfaState(user.id)).locked).toBe(false);
    } else {
      expect(correctRes.statusCode).toBe(401);
      expect(correctRes.cookies?.find((c) => c.name === 'sid')).toBeUndefined();
      expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
      expect(await mfaState(user.id)).toEqual({ failureCount: 5, locked: true });
    }
  });

  it('a concurrent recovery burst either admits the valid code before lockout or leaves it unused', async () => {
    const user = await createUser();
    const { recoveryCodes } = await enrollAndActivate(user);
    const validCode = recoveryCodes[0];
    const token = await passwordLoginForMfa(user);
    for (let i = 0; i < 4; i += 1) {
      const res = await post('/auth/mfa/recovery', { mfaToken: token, code: 'AAAA-BBBB' });
      expect(res.statusCode).toBe(401);
    }
    // Setup pin: the four failed recovery claims each counted against the
    // per-user counter with no reset, so exactly one failure slot is left.
    expect(await mfaState(user.id)).toEqual({ failureCount: 4, locked: false });

    const [validRes, wrongRes] = await Promise.all([
      post('/auth/mfa/recovery', { mfaToken: token, code: validCode }),
      post('/auth/mfa/recovery', { mfaToken: token, code: 'AAAA-BBBB' }),
    ]);

    expect(wrongRes.statusCode).toBe(401);
    const row = await prisma.mfaRecoveryCode.findFirstOrThrow({
      where: { userId: user.id },
      select: { codeHash: true, usedAt: true },
    });
    if (validRes.statusCode === 200) {
      expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
      expect(row.usedAt).not.toBeNull();
      expect((await mfaState(user.id)).locked).toBe(false);
    } else {
      expect(validRes.statusCode).toBe(401);
      expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
      expect(row.usedAt).toBeNull();
      expect(await mfaState(user.id)).toEqual({ failureCount: 5, locked: true });
    }
  });

  it('redeeming the same recovery code on two concurrent challenges creates exactly one session', async () => {
    const user = await createUser();
    const { recoveryCodes } = await enrollAndActivate(user);
    const validCode = recoveryCodes[0];
    const tokenA = await passwordLoginForMfa(user);
    const tokenB = await passwordLoginForMfa(user);

    const [resA, resB] = await Promise.all([
      post('/auth/mfa/recovery', { mfaToken: tokenA, code: validCode }),
      post('/auth/mfa/recovery', { mfaToken: tokenB, code: validCode }),
    ]);

    // Single-use means exactly one winner, never two sessions.
    expect([resA.statusCode, resB.statusCode].sort()).toEqual([200, 401]);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
    const row = await prisma.mfaRecoveryCode.findFirstOrThrow({
      where: { userId: user.id },
      select: { usedAt: true },
    });
    expect(row.usedAt).not.toBeNull();
  });

  it('lock expiry resets the failure count so one wrong code does not immediately relock', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    const token = await passwordLoginForMfa(user);
    await lockOutViaWrongTotp(token);
    expect(await mfaState(user.id)).toEqual({ failureCount: 5, locked: true });

    // Past the 15-minute lock a fresh challenge is issued again.
    vi.setSystemTime(T0 + LOCKOUT_MS + 1_000);
    const freshToken = await passwordLoginForMfa(user);

    const res = await post('/auth/mfa/verify', { mfaToken: freshToken, code: WRONG_CODE });

    // The wrong code is rejected, but the failure history restarted at expiry:
    // one failure must not trip the limit (which needs 5) and relock the user.
    expect(res.statusCode).toBe(401);
    expect(await mfaState(user.id)).toEqual({ failureCount: 1, locked: false });
  });

  it('after lock expiry a correct code on a fresh challenge logs in again', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    const token = await passwordLoginForMfa(user);
    await lockOutViaWrongTotp(token);
    expect(await mfaState(user.id)).toEqual({ failureCount: 5, locked: true });

    vi.setSystemTime(T0 + LOCKOUT_MS + 1_000);
    const freshToken = await passwordLoginForMfa(user);

    // ~15 minutes later the live step is STEP+30; use a code inside its ±1 drift window.
    const res = await post('/auth/mfa/verify', {
      mfaToken: freshToken,
      code: codeFor(secret, STEP + 31),
    });

    expect(res.statusCode).toBe(200);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
  });
});
