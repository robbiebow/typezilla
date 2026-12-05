import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  addToGroup,
  createGroupRow,
  createUser,
  loginAs,
  type TestUser,
} from '../helpers/fixtures';

// Test-only RFC 6238 reference implementation (mirrors mfa.test-int.ts) used to
// activate TOTP for members that have completed enrollment.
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

const post = (url: string, payload?: object, headers: Record<string, string> = {}) =>
  app.inject({ method: 'POST', url, payload, headers });

const put = (url: string, payload?: object, headers: Record<string, string> = {}) =>
  app.inject({ method: 'PUT', url, payload, headers });

/** A member of the built-in `admin` group (matches requireAdmin's definition). */
async function createAdmin(): Promise<TestUser> {
  const admin = await createUser();
  const group = await createGroupRow(`admin-${admin.id}`);
  // requireAdmin matches on the literal group name `admin`.
  await prisma.group.update({ where: { id: group.id }, data: { name: 'admin' } });
  await addToGroup(admin.id, group.id);
  return admin;
}

/** Enrolls and activates TOTP for `user`, returning the session cookie and secret. */
async function enrollAndActivate(user: TestUser): Promise<{ sid: string; secret: string }> {
  const sid = await loginAs(app, user);
  const enroll = await post('/auth/mfa/enroll', undefined, { cookie: sid });
  expect(enroll.statusCode).toBe(200);
  const { secret } = enroll.json() as { secret: string };
  const activate = await post('/auth/mfa/activate', { code: codeFor(secret) }, { cookie: sid });
  expect(activate.statusCode).toBe(200);
  return { sid, secret };
}

/** Marks `group` as requiring MFA, as an administrator. */
async function requireMfa(groupId: number, requireMfa = true) {
  const admin = await createAdmin();
  const sid = await loginAs(app, admin);
  const res = await put(`/groups/${groupId}/mfa`, { requireMfa }, { cookie: sid });
  expect(res.statusCode).toBe(200);
  return res;
}

describe('M1 group MFA policy — administration', () => {
  it('an administrator can mark a group as requiring MFA', async () => {
    const group = await createGroupRow('mfa-required');

    const res = await requireMfa(group.id);

    expect(res.json()).toEqual({ id: group.id, requireMfa: true });
    const row = await prisma.group.findUniqueOrThrow({ where: { id: group.id } });
    expect(row.requireMfa).toBe(true);
  });

  it('marking a group as requiring MFA is admin-only', async () => {
    const group = await createGroupRow('mfa-required');
    const pleb = await createUser();
    const sid = await loginAs(app, pleb);

    const res = await put(`/groups/${group.id}/mfa`, { requireMfa: true }, { cookie: sid });

    expect(res.statusCode).toBe(403);
    const row = await prisma.group.findUniqueOrThrow({ where: { id: group.id } });
    expect(row.requireMfa).toBe(false);
  });

  it('marking a group as requiring MFA requires an authenticated session', async () => {
    const group = await createGroupRow('mfa-required');

    const res = await put(`/groups/${group.id}/mfa`, { requireMfa: true });

    expect(res.statusCode).toBe(401);
  });
});

describe('M1 group MFA policy — login behavior', () => {
  it('a member without MFA cannot complete password-only login and is guided to enrollment', async () => {
    const group = await createGroupRow('mfa-required');
    const member = await createUser();
    await addToGroup(member.id, group.id);
    await requireMfa(group.id);

    const res = await post('/auth/login', { email: member.email, password: member.password });

    expect(res.statusCode).toBe(401);
    const body = res.json();
    expect(body.mfaRequired).toBe(true);
    expect(body.enrollmentRequired).toBe(true);
    expect(sidCookie(res)).toBeUndefined();
    expect(await prisma.session.findFirst({ where: { userId: member.id } })).toBeNull();
  });

  it('a member with MFA enabled logs in through the normal MFA challenge', async () => {
    const group = await createGroupRow('mfa-required');
    const member = await createUser();
    await addToGroup(member.id, group.id);
    const { secret } = await enrollAndActivate(member);
    await requireMfa(group.id);

    const login = await post('/auth/login', { email: member.email, password: member.password });
    expect(login.statusCode).toBe(401);
    const { mfaToken } = login.json();

    const verify = await post('/auth/mfa/verify', { mfaToken, code: codeFor(secret, STEP + 1) });

    expect(verify.statusCode).toBe(200);
    expect(sidCookie(verify)).toBeTruthy();
  });

  it('a user who is not a member of an MFA-required group is unaffected', async () => {
    const group = await createGroupRow('mfa-required');
    const member = await createUser();
    await addToGroup(member.id, group.id);
    await requireMfa(group.id);
    const outsider = await createUser();

    const res = await post('/auth/login', { email: outsider.email, password: outsider.password });

    expect(res.statusCode).toBe(200);
    expect(sidCookie(res)).toBeTruthy();
  });
});

describe('M1 API keys — Bugzilla 5.2 description and revoked fields', () => {
  it('POST /auth/api-keys accepts an optional description and returns it', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);

    const res = await post(
      '/auth/api-keys',
      { name: 'ci', description: 'CI pipeline key' },
      { cookie },
    );

    expect(res.statusCode).toBe(201);
    const body = res.json() as { name: string; description: string; key: string };
    expect(body.name).toBe('ci');
    expect(body.description).toBe('CI pipeline key');
    const row = await prisma.apiKey.findFirstOrThrow({ where: { userId: user.id } });
    expect(row.description).toBe('CI pipeline key');
  });

  it('GET /auth/api-keys lists description and revoked, never the key or its hash', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);
    const first = (
      await post('/auth/api-keys', { name: 'one', description: 'first key' }, { cookie })
    ).json() as { key: string };
    const second = (await post('/auth/api-keys', { name: 'two' }, { cookie })).json() as {
      key: string;
    };
    const revoked = await app.inject({
      method: 'DELETE',
      url: `/auth/api-keys/${(await prisma.apiKey.findFirstOrThrow({ where: { name: 'two' } })).id}`,
      headers: { cookie },
    });
    expect(revoked.statusCode).toBe(204);

    const res = await app.inject({ method: 'GET', url: '/auth/api-keys', headers: { cookie } });

    expect(res.statusCode).toBe(200);
    const body = res.json() as Array<{
      id: number;
      name: string;
      description: string | null;
      revoked: boolean;
    }>;
    expect(body).toHaveLength(2);
    const one = body.find((k) => k.name === 'one');
    const two = body.find((k) => k.name === 'two');
    expect(one).toMatchObject({ description: 'first key', revoked: false });
    expect(two).toMatchObject({ description: null, revoked: true });
    expect(res.body).not.toContain(first.key);
    expect(res.body).not.toContain(second.key);
  });

  it('a revoked API key cannot authenticate', async () => {
    const user = await createUser();
    const cookie = await loginAs(app, user);
    const { key } = (await post('/auth/api-keys', { name: 'ci' }, { cookie })).json() as {
      key: string;
    };
    const row = await prisma.apiKey.findFirstOrThrow({ where: { userId: user.id } });
    await app.inject({ method: 'DELETE', url: `/auth/api-keys/${row.id}`, headers: { cookie } });

    const res = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: { authorization: `ApiKey ${key}` },
    });

    expect(res.statusCode).toBe(401);
  });
});

describe('M1 API keys — interaction with account MFA policy', () => {
  it('an API key does not bypass group MFA policy for a member without MFA', async () => {
    const group = await createGroupRow('mfa-required');
    const member = await createUser();
    const cookie = await loginAs(app, member);
    const { key } = (await post('/auth/api-keys', { name: 'ci' }, { cookie })).json() as {
      key: string;
    };
    await addToGroup(member.id, group.id);
    await requireMfa(group.id);

    const res = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: { authorization: `ApiKey ${key}` },
    });

    expect(res.statusCode).toBe(401);
  });

  it('an API key remains a usable noninteractive path for an MFA-enabled member', async () => {
    const group = await createGroupRow('mfa-required');
    const member = await createUser();
    const { secret } = await enrollAndActivate(member);
    // Activating MFA revokes the pre-MFA session; complete an MFA login for a
    // fresh one before creating the API key.
    const login = await post('/auth/login', { email: member.email, password: member.password });
    const { mfaToken } = login.json() as { mfaToken: string };
    const verified = await post('/auth/mfa/verify', { mfaToken, code: codeFor(secret, STEP + 1) });
    expect(verified.statusCode).toBe(200);
    const sid = `sid=${sidCookie(verified)}`;
    const { key } = (await post('/auth/api-keys', { name: 'ci' }, { cookie: sid })).json() as {
      key: string;
    };
    await addToGroup(member.id, group.id);
    await requireMfa(group.id);

    const res = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: { authorization: `ApiKey ${key}` },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: member.id, email: member.email });
  });
});
