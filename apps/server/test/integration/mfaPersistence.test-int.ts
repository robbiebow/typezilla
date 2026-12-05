import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  addToGroup,
  createUser,
  createGroupRow,
  loginAs,
  type TestUser,
} from '../helpers/fixtures';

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

const BAD_CODE = '000000';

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

/** The challenge row for a plaintext mfaToken (hashed on insert). */
const challengeRow = async (mfaToken: string) => {
  const { createHash } = await import('node:crypto');
  const token = createHash('sha256').update(mfaToken).digest('hex');
  return prisma.mfaChallenge.findUnique({ where: { token } });
};

describe('M1 gate 2 — MFA attempt counters persist per user in the database', () => {
  it('failed code attempts accumulate per user across separate challenges until lockout', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);

    // Three failures on the first challenge.
    const firstToken = await passwordLoginForMfa(user);
    for (let i = 0; i < 3; i += 1) {
      expect(
        (await post('/auth/mfa/verify', { mfaToken: firstToken, code: BAD_CODE })).statusCode,
      ).toBe(401);
    }
    // Two more failures on a fresh challenge for the same user: the per-user
    // counter must carry over, so the fifth failure locks the account.
    const secondToken = await passwordLoginForMfa(user);
    for (let i = 0; i < 2; i += 1) {
      expect(
        (await post('/auth/mfa/verify', { mfaToken: secondToken, code: BAD_CODE })).statusCode,
      ).toBe(401);
    }

    const res = await post('/auth/mfa/verify', { mfaToken: secondToken, code: codeFor(secret) });

    expect(res.statusCode).toBe(401);
    expect(sidCookie(res)).toBeUndefined();
    // The lock is durable: the challenge row is dead in the database, not in a Map.
    const row = await challengeRow(secondToken);
    expect(row?.usedAt).not.toBeNull();
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it('failed recovery code attempts count toward the same per-user failure limit', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    const mfaToken = await passwordLoginForMfa(user);

    for (let i = 0; i < 4; i += 1) {
      expect((await post('/auth/mfa/verify', { mfaToken, code: BAD_CODE })).statusCode).toBe(401);
    }
    expect((await post('/auth/mfa/recovery', { mfaToken, code: 'AAAA-BBBB' })).statusCode).toBe(
      401,
    );

    const res = await post('/auth/mfa/verify', { mfaToken, code: codeFor(secret) });

    expect(res.statusCode).toBe(401);
    expect(sidCookie(res)).toBeUndefined();
    expect((await challengeRow(mfaToken))?.usedAt).not.toBeNull();
  });

  it('concurrent verification of one TOTP step through two challenges allows only one success', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    // A code for the next timestep: valid through drift tolerance but not the
    // step already burned by the activation itself.
    const code = codeFor(secret, STEP + 1);
    const tokenA = await passwordLoginForMfa(user);
    const tokenB = await passwordLoginForMfa(user);

    const results = await Promise.all([
      post('/auth/mfa/verify', { mfaToken: tokenA, code }),
      post('/auth/mfa/verify', { mfaToken: tokenB, code }),
    ]);

    const successes = results.filter((r) => r.statusCode === 200);
    expect(successes).toHaveLength(1);
    expect(results.filter((r) => r.statusCode === 401)).toHaveLength(1);
    // Exactly one session may be created for the single consumed timestep.
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(1);
  });
});

describe('M1 gate 2 — a per-user MFA lock stops unlimited fresh challenges', () => {
  it('after lockout, password login issues no new MFA challenge', async () => {
    const user = await createUser();
    const { secret } = await enrollAndActivate(user);
    const mfaToken = await passwordLoginForMfa(user);
    for (let i = 0; i < 5; i += 1) {
      await post('/auth/mfa/verify', { mfaToken, code: BAD_CODE });
    }
    const challengesBefore = await prisma.mfaChallenge.count({ where: { userId: user.id } });

    const res = await post('/auth/login', { email: user.email, password: user.password });

    expect(res.statusCode).toBe(401);
    expect(res.json()).not.toHaveProperty('mfaToken');
    expect(sidCookie(res)).toBeUndefined();
    // No new challenge row: the lock is persisted per user, not per challenge.
    expect(await prisma.mfaChallenge.count({ where: { userId: user.id } })).toBe(challengesBefore);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });
});

describe('M1 gate 2 — enrollment reauthentication and step burning', () => {
  it('MFA enrollment requires password reauthentication: an aged session cannot enroll', async () => {
    const user = await createUser();
    const staleSid = await loginAs(app, user);
    const sidValue = staleSid.split('=')[1];
    // Age the session far beyond any reauthentication window while keeping it valid.
    await prisma.session.update({
      where: { id: sidValue },
      data: { createdAt: new Date(T0 - 30 * 24 * 3_600_000) },
    });

    const refused = await post('/auth/mfa/enroll', undefined, staleSid);

    expect(refused.statusCode).toBe(401);
    expect(
      await prisma.user.findUnique({ where: { id: user.id }, select: { mfaPendingSecret: true } }),
    ).toMatchObject({ mfaPendingSecret: null });

    // A fresh password login reauthenticates and unblocks enrollment.
    const freshSid = await loginAs(app, user);
    const res = await post('/auth/mfa/enroll', undefined, freshSid);

    expect(res.statusCode).toBe(200);
    expect((res.json() as { secret: string }).secret).toMatch(/^[A-Z2-7]{32}$/);
  });

  it('a valid mfaToken still drives policy enrollment when a stale sid cookie is present', async () => {
    const group = await createGroupRow('mfa-policy-group');
    const user = await createUser();
    await addToGroup(user.id, group.id);
    await prisma.group.update({ where: { id: group.id }, data: { requireMfa: true } });

    const login = await post('/auth/login', { email: user.email, password: user.password });
    expect(login.statusCode).toBe(401);
    const { mfaToken } = login.json() as { mfaToken: string };

    // A stale (unknown) sid cookie must not shadow the valid mfaToken.
    const res = await post('/auth/mfa/enroll', { mfaToken }, 'sid=stale-session-id');

    expect(res.statusCode).toBe(200);
    expect((res.json() as { secret: string }).secret).toMatch(/^[A-Z2-7]{32}$/);
  });

  it('activating enrollment burns the accepted TOTP step: the same code cannot complete a login', async () => {
    const user = await createUser();
    const sid = await loginAs(app, user);
    const enroll = await post('/auth/mfa/enroll', undefined, sid);
    expect(enroll.statusCode).toBe(200);
    const { secret } = enroll.json() as { secret: string };
    const activationCode = codeFor(secret);
    const activate = await post('/auth/mfa/activate', { code: activationCode }, sid);
    expect(activate.statusCode).toBe(200);

    const mfaToken = await passwordLoginForMfa(user);
    const res = await post('/auth/mfa/verify', { mfaToken, code: activationCode });

    expect(res.statusCode).toBe(401);
    expect(sidCookie(res)).toBeUndefined();
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });
});
