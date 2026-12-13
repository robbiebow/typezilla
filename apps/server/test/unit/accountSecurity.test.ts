import bcrypt from 'bcrypt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';

/**
 * Unit tests for M1 task 10a (account security, first slice): realName persistence
 * and exposure, disabledText blocking login/session/API-key use, and password
 * complexity validation. Prisma is fully mocked, following auth.login.test.ts /
 * adminUsers.test.ts: 400s for password policy come from validation, never the DB.
 *
 * Mail suppression for disabled users is covered in the integration suite
 * (accountSecurity.test-int.ts) because it needs the real notification pipeline.
 */

const db = vi.hoisted(() => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(async () => ({})),
      updateMany: vi.fn(async () => ({ count: 0 })),
    },
    session: { findUnique: vi.fn(), create: vi.fn() },
    apiKey: { findUnique: vi.fn() },
    // Group MFA policy is checked on every successful password login; the
    // admin-group probe backs /auth/me's isAdmin flag.
    group: {
      findFirst: vi.fn(async () => null),
      findMany: vi.fn(async () => []),
      findUnique: vi.fn(async () => null),
    },
    groupInheritance: { findMany: vi.fn(async () => []) },
    groupMember: { findMany: vi.fn(async () => []) },
    // Retired-email reservations are checked on self-registration.
    previousUserEmail: { findUnique: vi.fn(async () => null) },
    // Site-parameter hook (findMany) and account-policy params (findMany)
    // fall back to registry defaults.
    systemParameter: { findMany: vi.fn(async () => []), findUnique: vi.fn(async () => null) },
    // Retention prune on login removes stale per-user/per-bug rows.
    bugUserLastVisit: { deleteMany: vi.fn(async () => ({ count: 0 })) },
  },
}));

vi.mock('../../src/db', () => db);

const GOOD_PASSWORD = 'password123';
const HASH = bcrypt.hashSync(GOOD_PASSWORD, Number(process.env.BCRYPT_ROUNDS) || 4);
const future = () => new Date(Date.now() + 24 * 3_600_000);

beforeEach(() => {
  vi.clearAllMocks();
  db.prisma.user.create.mockResolvedValue({ id: 1 });
  db.prisma.session.create.mockResolvedValue({});
});

async function post(url: string, payload: unknown) {
  const app = buildApp();
  const res = await app.inject({ method: 'POST', url, payload: payload as object });
  await app.close();
  return res;
}

async function get(url: string, headers: Record<string, string> = {}, cookie?: string) {
  const app = buildApp();
  const res = await app.inject({
    method: 'GET',
    url,
    headers: { ...headers, ...(cookie ? { cookie } : {}) },
  });
  await app.close();
  return res;
}

describe('realName (M1 task 10a: persistence and exposure)', () => {
  it('persists realName when registering', async () => {
    const res = await post('/auth/register', {
      email: 'jane@x.io',
      password: GOOD_PASSWORD,
      realName: 'Jane Doe',
    });

    expect(res.statusCode).toBe(201);
    expect(db.prisma.user.create.mock.calls[0]?.[0]).toMatchObject({
      data: { email: 'jane@x.io', realName: 'Jane Doe' },
    });
  });

  it('exposes realName in the login response', async () => {
    db.prisma.user.findUnique.mockResolvedValue({
      id: 7,
      email: 'jane@x.io',
      realName: 'Jane Doe',
      isActive: true,
      passwordHash: HASH,
    });

    const res = await post('/auth/login', { email: 'jane@x.io', password: GOOD_PASSWORD });

    expect(res.statusCode).toBe(200);
    expect(res.json().user).toMatchObject({ id: 7, email: 'jane@x.io', realName: 'Jane Doe' });
  });

  it('exposes realName in /auth/me for a session user', async () => {
    db.prisma.session.findUnique.mockResolvedValue({
      expiresAt: future(),
      impersonatedBy: null,
      user: {
        id: 7,
        email: 'jane@x.io',
        realName: 'Jane Doe',
        isActive: true,
        disabledText: null,
      },
    });

    const res = await get('/auth/me', {}, 'sid=whatever');

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: 7, email: 'jane@x.io', realName: 'Jane Doe' });
  });
});

describe('disabledText (M1 task 10a: blocks every auth path)', () => {
  const disabledUser = {
    id: 8,
    email: 'banned@x.io',
    realName: 'Banned User',
    isActive: true,
    disabledText: 'suspended for abuse',
    passwordHash: HASH,
  };

  it('refuses login for a user whose disabledText is set', async () => {
    db.prisma.user.findUnique.mockResolvedValue(disabledUser);

    const res = await post('/auth/login', { email: 'banned@x.io', password: GOOD_PASSWORD });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
  });

  it('refuses an existing session whose user became disabled', async () => {
    db.prisma.session.findUnique.mockResolvedValue({
      expiresAt: future(),
      impersonatedBy: null,
      user: disabledUser,
    });

    const res = await get('/auth/me', {}, 'sid=whatever');

    expect(res.statusCode).toBe(401);
  });

  it('refuses an API key whose owner became disabled', async () => {
    db.prisma.apiKey.findUnique.mockResolvedValue({
      revokedAt: null,
      user: disabledUser,
    });

    const res = await get('/auth/me', { authorization: 'ApiKey somekey' });

    expect(res.statusCode).toBe(401);
  });
});

describe('password complexity (M1 task 10a: registration validation)', () => {
  const register = (password: string) =>
    post('/auth/register', { email: 'pw@x.io', password, realName: 'P W' });

  it('rejects a too-short password with the standard error envelope', async () => {
    const res = await register('Abc12');

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
  });

  it('rejects letters-only passwords as too simple', async () => {
    const res = await register('password');

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
  });

  it('rejects digits-only passwords as too simple', async () => {
    const res = await register('12345678');

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
  });

  it('rejects a password that contains the registrant email as too simple', async () => {
    const res = await post('/auth/register', {
      email: 'guessable@x.io',
      password: 'guessable@x.io1',
      realName: 'G U',
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
  });
});
