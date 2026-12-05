import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createUser, loginAs, type TestUser } from '../helpers/fixtures';

// Test-only RFC 6238 reference implementation (mirrors mfa.test-int.ts) used to
// compute codes for deterministic secrets at a fixed, controlled time.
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

// Fixed time at an exact 30s step boundary. Only Date is faked so MySQL/Prisma
// sockets and timers keep working; both the test and the server read T0.
const T0 = Date.UTC(2026, 0, 15, 12, 0, 0);
const STEP = Math.floor(T0 / 30_000);
const codeFor = (secret: string, step = STEP) => totpAt(secret, step);

/** One 30s TOTP timestep. */
const STEP_MS = 30_000;

/** The MFA challenge attempt limit the hardening must enforce (see notes). */
const MFA_MAX_FAILED_ATTEMPTS = 5;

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

/** Enrolls and activates TOTP for `user`, returning the enrolled secret. */
async function enrollAndActivate(user: TestUser): Promise<string> {
  const sid = await loginAs(app, user);
  const enroll = await post('/auth/mfa/enroll', undefined, sid);
  expect(enroll.statusCode).toBe(200);
  const { secret } = enroll.json() as { secret: string };
  const activate = await post('/auth/mfa/activate', { code: codeFor(secret) }, sid);
  expect(activate.statusCode).toBe(200);
  return secret;
}

/** Password login for an MFA-enabled user: returns a fresh MFA challenge token. */
async function passwordLoginForMfa(user: TestUser): Promise<string> {
  const res = await post('/auth/login', { email: user.email, password: user.password });
  expect(res.statusCode).toBe(401);
  const body = res.json() as { mfaToken: string };
  return body.mfaToken;
}

/** Locks `user` directly (deterministic: no reliance on failure counting). */
async function lockUser(user: TestUser): Promise<void> {
  await prisma.user.update({
    where: { id: user.id },
    data: { lockedUntil: new Date(T0 + 10 * 60_000) },
  });
}

describe('M1 security hardening — locked account has no password oracle', () => {
  it('a locked account returns the same generic invalid-credentials response for the right and the wrong password', async () => {
    const user = await createUser();
    await lockUser(user);

    const rightPassword = await post('/auth/login', { email: user.email, password: user.password });
    const wrongPassword = await post('/auth/login', {
      email: user.email,
      password: 'wrong-password',
    });

    expect(rightPassword.statusCode).toBe(401);
    expect(wrongPassword.statusCode).toBe(401);
    // Byte-identical bodies: no field may distinguish a correct guess from a miss.
    expect(rightPassword.json()).toEqual(wrongPassword.json());
    // The response is the generic invalid-credentials one, not a lockout notice.
    const body = rightPassword.json() as { message?: string };
    expect(body.message).toBe('invalid credentials');
    expect(JSON.stringify(body)).not.toMatch(/lock/i);
    // No password oracle: neither guess produces a session.
    expect(sidCookie(rightPassword)).toBeUndefined();
    expect(sidCookie(wrongPassword)).toBeUndefined();
    expect(await prisma.session.findFirst({ where: { userId: user.id } })).toBeNull();
  });

  it('a locked account stays locked (and unlogged) after a correct-password attempt', async () => {
    const user = await createUser();
    await lockUser(user);

    const res = await post('/auth/login', { email: user.email, password: user.password });

    expect(res.statusCode).toBe(401);
    const row = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { lockedUntil: true },
    });
    expect(row.lockedUntil?.getTime()).toBeGreaterThan(T0);
  });
});

describe('M1 security hardening — MFA challenge attempt limit', () => {
  it('an MFA challenge is invalidated after five failed code attempts: a valid code no longer completes it', async () => {
    const user = await createUser();
    const secret = await enrollAndActivate(user);
    const mfaToken = await passwordLoginForMfa(user);

    for (let attempt = 1; attempt <= MFA_MAX_FAILED_ATTEMPTS; attempt += 1) {
      const res = await post('/auth/mfa/verify', { mfaToken, code: '000000' });
      expect(res.statusCode).toBe(401);
    }

    // The challenge is now dead: even the correct code for the current step is refused.
    const res = await post('/auth/mfa/verify', { mfaToken, code: codeFor(secret) });

    expect(res.statusCode).toBe(401);
    expect(sidCookie(res)).toBeUndefined();
    expect(await prisma.session.findFirst({ where: { userId: user.id } })).toBeNull();
  });

  it('failed attempts below the limit do not kill the challenge: a valid code still completes it', async () => {
    const user = await createUser();
    const secret = await enrollAndActivate(user);
    const mfaToken = await passwordLoginForMfa(user);

    const failures = MFA_MAX_FAILED_ATTEMPTS - 1;
    for (let attempt = 1; attempt <= failures; attempt += 1) {
      const res = await post('/auth/mfa/verify', { mfaToken, code: '000000' });
      expect(res.statusCode).toBe(401);
    }

    const res = await post('/auth/mfa/verify', { mfaToken, code: codeFor(secret, STEP + 1) });

    expect(res.statusCode).toBe(200);
    expect(sidCookie(res)).toBeTruthy();
  });
});

describe('M1 security hardening — TOTP timestep replay', () => {
  it('a used TOTP timestep cannot be replayed through a fresh challenge', async () => {
    const user = await createUser();
    const secret = await enrollAndActivate(user);
    const firstToken = await passwordLoginForMfa(user);
    // Consume a fresh timestep's code (the activation step is already burned):
    // the next step is still drift-valid at the frozen time.
    const first = await post('/auth/mfa/verify', {
      mfaToken: firstToken,
      code: codeFor(secret, STEP + 1),
    });
    expect(first.statusCode).toBe(200);

    // Still within the same 30s timestep: a fresh challenge must not accept the
    // already-used code again.
    const secondToken = await passwordLoginForMfa(user);
    const replay = await post('/auth/mfa/verify', {
      mfaToken: secondToken,
      code: codeFor(secret, STEP + 1),
    });

    expect(replay.statusCode).toBe(401);
    expect(sidCookie(replay)).toBeUndefined();
  });

  it('a valid code from a later timestep still completes the MFA login after a replay was refused', async () => {
    const user = await createUser();
    const secret = await enrollAndActivate(user);
    const firstToken = await passwordLoginForMfa(user);
    const first = await post('/auth/mfa/verify', {
      mfaToken: firstToken,
      code: codeFor(secret, STEP + 1),
    });
    expect(first.statusCode).toBe(200);

    // Same step, fresh challenge: replay refused...
    const secondToken = await passwordLoginForMfa(user);
    const replay = await post('/auth/mfa/verify', {
      mfaToken: secondToken,
      code: codeFor(secret, STEP + 1),
    });
    expect(replay.statusCode).toBe(401);

    // ...but the next timestep's genuine code works: only used timesteps are burned.
    vi.setSystemTime(T0 + STEP_MS + 1_000);
    const thirdToken = await passwordLoginForMfa(user);
    const res = await post('/auth/mfa/verify', {
      mfaToken: thirdToken,
      code: codeFor(secret, STEP + 2),
    });

    expect(res.statusCode).toBe(200);
    const sid = sidCookie(res);
    expect(sid).toBeTruthy();
    expect(await prisma.session.findFirst({ where: { userId: user.id, id: sid } })).toBeTruthy();
  });
});
