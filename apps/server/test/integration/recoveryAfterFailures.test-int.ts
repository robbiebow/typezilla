/**
 * M1 gate 4, tester A (RED step): recovery after MFA failures.
 *
 * Contract for the builder:
 *
 * 1. Four wrong TOTP attempts bring the per-user failure counter to 4 (the
 *    limit is 5, see mfaLockEnforcement.test-int.ts). A VALID recovery code
 *    submitted at that point must still complete the login: it succeeds, mints
 *    a session, and clears/resets the failure state (mfaFailureCount 0,
 *    mfaLockedUntil null) instead of the reservation tripping the lock.
 * 2. The reset is durable: after a successful recovery the failure history
 *    starts from zero, so one more wrong TOTP code counts as 1 and does not
 *    relock the user.
 * 3. Wrong recovery attempts still count toward the lock: four wrong TOTP
 *    attempts followed by one WRONG recovery code trips the lock
 *    (failureCount 5, locked), and a locked account gets no fresh challenge
 *    from password login.
 */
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

/** Four wrong TOTP submissions: one failure short of the 5-attempt lock. */
async function fourWrongTotp(token: string) {
  for (let i = 0; i < 4; i += 1) {
    const res = await post('/auth/mfa/verify', { mfaToken: token, code: WRONG_CODE });
    expect(res.statusCode).toBe(401);
  }
}

describe('M1 gate 4 — recovery after wrong TOTP attempts', () => {
  it('a valid recovery code succeeds after four wrong TOTP attempts and resets the failure state', async () => {
    const user = await createUser();
    const { recoveryCodes } = await enrollAndActivate(user);
    const token = await passwordLoginForMfa(user);
    await fourWrongTotp(token);
    expect(await mfaState(user.id)).toEqual({ failureCount: 4, locked: false });

    const res = await post('/auth/mfa/recovery', { mfaToken: token, code: recoveryCodes[0] });

    expect(res.statusCode).toBe(200);
    expect(res.cookies?.some((c) => c.name === 'sid')).toBe(true);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
    expect(await mfaState(user.id)).toEqual({ failureCount: 0, locked: false });
  });

  it('the reset failure history starts from zero: one wrong TOTP afterwards does not relock', async () => {
    const user = await createUser();
    const { recoveryCodes } = await enrollAndActivate(user);
    const token = await passwordLoginForMfa(user);
    await fourWrongTotp(token);
    const recovered = await post('/auth/mfa/recovery', { mfaToken: token, code: recoveryCodes[0] });
    expect(recovered.statusCode).toBe(200);

    // A fresh challenge after the successful recovery, then one wrong code.
    const freshToken = await passwordLoginForMfa(user);
    const res = await post('/auth/mfa/verify', { mfaToken: freshToken, code: WRONG_CODE });

    expect(res.statusCode).toBe(401);
    expect(await mfaState(user.id)).toEqual({ failureCount: 1, locked: false });
  });

  it('a wrong recovery attempt after four wrong TOTP attempts still trips the lock', async () => {
    const user = await createUser();
    await enrollAndActivate(user);
    const token = await passwordLoginForMfa(user);
    await fourWrongTotp(token);

    const res = await post('/auth/mfa/recovery', { mfaToken: token, code: 'AAAA-BBBB' });

    expect(res.statusCode).toBe(401);
    expect(res.cookies?.some((c) => c.name === 'sid')).toBe(false);
    expect(await mfaState(user.id)).toEqual({ failureCount: 5, locked: true });
    // A locked account gets no fresh challenge from password login.
    const loginRes = await post('/auth/login', { email: user.email, password: user.password });
    expect(loginRes.statusCode).toBe(401);
    expect((loginRes.json() as Record<string, unknown>).mfaToken).toBeUndefined();
  });
});
