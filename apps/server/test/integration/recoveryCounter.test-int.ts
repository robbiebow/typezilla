/**
 * M1 gate 5, tester (RED step): the recovery-code failure counter.
 *
 * Contract for the builder:
 *
 * 1. Wrong TOTP and wrong recovery codes share ONE per-user failure counter
 *    (mfaFailureCount). Alternating wrong TOTP and wrong recovery attempts
 *    accumulate 1, 2, 3, 4 ... and the fifth wrong attempt of EITHER kind
 *    locks the account (failureCount 5, mfaLockedUntil set). A failed claim
 *    never resets the counter, and a locked account gets no fresh challenge.
 * 2. A single wrong recovery code from a clean state counts as exactly one
 *    failure (failureCount 1, no lock) and leaves the challenge usable: the
 *    next correct TOTP code on the SAME challenge completes the login.
 * 3. Per-challenge failedAttempts is enforced: a challenge that has
 *    accumulated MFA_MAX_FAILED_ATTEMPTS (5) failed attempts is permanently
 *    dead on its own, even when the per-user counter is clean — a CORRECT
 *    TOTP code on such a challenge is rejected and mints no session.
 * 4. A recovery claim that fails (the single-use code was claimed
 *    concurrently, so the claim loses the race) still increments the
 *    per-user counter: one winner plus one losing claim ends at
 *    failureCount 1, not 0.
 */
import { createHash, createHmac } from 'node:crypto';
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
const WRONG_TOTP = '000000';
const WRONG_RECOVERY = 'AAAA-BBBB';
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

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

describe('M1 gate 5 — recovery-code failure counter', () => {
  it('alternating wrong TOTP and recovery codes accumulate 1,2,3,4 and lock at 5, with no reset on failed claims', async () => {
    const user = await createUser();
    const { recoveryCodes } = await enrollAndActivate(user);
    const token = await passwordLoginForMfa(user);
    expect(recoveryCodes.length).toBeGreaterThan(0);

    // Wrong TOTP and wrong recovery codes share ONE counter: each failure of
    // either kind increments it, none of them resets it.
    const wrongTotp = await post('/auth/mfa/verify', { mfaToken: token, code: WRONG_TOTP });
    expect(wrongTotp.statusCode).toBe(401);
    expect(await mfaState(user.id)).toEqual({ failureCount: 1, locked: false });

    const wrongRecovery = await post('/auth/mfa/recovery', {
      mfaToken: token,
      code: WRONG_RECOVERY,
    });
    expect(wrongRecovery.statusCode).toBe(401);
    expect(await mfaState(user.id)).toEqual({ failureCount: 2, locked: false });

    await post('/auth/mfa/verify', { mfaToken: token, code: WRONG_TOTP });
    expect(await mfaState(user.id)).toEqual({ failureCount: 3, locked: false });

    // The per-challenge failure history tracks the per-user one.
    const challenge = await prisma.mfaChallenge.findUniqueOrThrow({
      where: { token: sha256(token) },
      select: { failedAttempts: true },
    });
    expect(challenge.failedAttempts).toBe(3);

    const wrongRecovery2 = await post('/auth/mfa/recovery', {
      mfaToken: token,
      code: WRONG_RECOVERY,
    });
    expect(wrongRecovery2.statusCode).toBe(401);
    expect(await mfaState(user.id)).toEqual({ failureCount: 4, locked: false });

    // The fifth failure — of either kind — trips the lock.
    const fifth = await post('/auth/mfa/verify', { mfaToken: token, code: WRONG_TOTP });
    expect(fifth.statusCode).toBe(401);
    expect(await mfaState(user.id)).toEqual({ failureCount: 5, locked: true });

    // A locked account mints no fresh challenge from password login.
    const login = await post('/auth/login', { email: user.email, password: user.password });
    expect(login.statusCode).toBe(401);
    expect((login.json() as { mfaToken?: string }).mfaToken).toBeUndefined();
    // And no session was ever created.
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it('one wrong recovery code from a clean state leaves failureCount 1 and a still-usable challenge', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    const token = await passwordLoginForMfa(user);

    const wrong = await post('/auth/mfa/recovery', { mfaToken: token, code: WRONG_RECOVERY });
    expect(wrong.statusCode).toBe(401);
    expect(await mfaState(user.id)).toEqual({ failureCount: 1, locked: false });

    // One failure neither burns the challenge nor relocks anything: the next
    // correct TOTP code on the SAME challenge completes the login.
    const correct = await post('/auth/mfa/verify', {
      mfaToken: token,
      code: codeFor(secret, STEP + 1),
    });
    expect(correct.statusCode).toBe(200);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
    // A successful claim resets the failure history to zero.
    expect(await mfaState(user.id)).toEqual({ failureCount: 0, locked: false });
  });

  it('a challenge that has accumulated five failedAttempts is dead even with a clean per-user counter', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    const token = await passwordLoginForMfa(user);
    expect(await mfaState(user.id)).toEqual({ failureCount: 0, locked: false });

    // Five failed attempts were already spent on this challenge (for example
    // through failed recovery claims); the per-user counter stayed clean.
    await prisma.mfaChallenge.update({
      where: { token: sha256(token) },
      data: { failedAttempts: 5 },
    });

    // The challenge is permanently dead on its own: even a CORRECT TOTP code
    // must be refused and mint no session.
    const res = await post('/auth/mfa/verify', {
      mfaToken: token,
      code: codeFor(secret, STEP + 1),
    });
    expect(res.statusCode).toBe(401);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
    // The refused attempt did not lock the user: a fresh challenge is issued.
    const fresh = await passwordLoginForMfa(user);
    const retry = await post('/auth/mfa/verify', {
      mfaToken: fresh,
      code: codeFor(secret, STEP + 1),
    });
    expect(retry.statusCode).toBe(200);
  });

  it('a recovery claim that loses the concurrent single-use race still increments the per-user counter', async () => {
    const user = await createUser();
    const { recoveryCodes } = await enrollAndActivate(user);
    const validCode = recoveryCodes[0]!;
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

    // The LOSING claim is a failed claim: it must still be counted against
    // the per-user counter (the winner's reset brought it to 0, the loser's
    // failure brings it to 1) instead of vanishing.
    expect(await mfaState(user.id)).toEqual({ failureCount: 1, locked: false });
  });
});
