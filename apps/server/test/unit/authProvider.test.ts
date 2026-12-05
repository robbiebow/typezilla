import bcrypt from 'bcrypt';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getAuthProvider } from '../../src/auth';
import { LdapAuthProvider } from '../../src/auth/providers/ldap';
import { ValidationError } from '../../src/errors';

vi.mock('../../src/db', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(async () => null),
      create: vi.fn(async () => ({ id: 1 })),
      // Login-lockout bookkeeping (M1 task 10b) writes through here.
      update: vi.fn(async () => ({})),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    session: {
      create: vi.fn(),
      deleteMany: vi.fn(),
      findUnique: vi.fn(async () => null),
    },
    // Group MFA policy is checked on every successful password login.
    group: { findFirst: vi.fn(async () => null) },
    systemParameter: { findMany: vi.fn(async () => []), findUnique: vi.fn(async () => null) },
    // Retention prune on login removes stale per-user/per-bug rows.
    bugUserLastVisit: { deleteMany: vi.fn(async () => ({ count: 0 })) },
    // Retired-email reservations are checked on self-registration.
    previousUserEmail: { findUnique: vi.fn(async () => null) },
  },
}));

import { prisma } from '../../src/db';

const AUTH_PROVIDER_ENV = 'AUTH_PROVIDER';
const LDAP_ENV = [
  'LDAP_URL',
  'LDAP_BIND_DN_TEMPLATE',
  'LDAP_EMAIL_ATTRIBUTE',
  'LDAP_GROUP_ATTRIBUTE',
  'LDAP_ROLE_MAP',
];

let previousProvider: string | undefined;
let previousLdapEnv: Record<string, string | undefined> = {};

beforeEach(() => {
  previousProvider = process.env[AUTH_PROVIDER_ENV];
  previousLdapEnv = Object.fromEntries(LDAP_ENV.map((name) => [name, process.env[name]]));
});

afterEach(() => {
  if (previousProvider === undefined) delete process.env[AUTH_PROVIDER_ENV];
  else process.env[AUTH_PROVIDER_ENV] = previousProvider;
  for (const name of LDAP_ENV) {
    if (previousLdapEnv[name] === undefined) delete process.env[name];
    else process.env[name] = previousLdapEnv[name];
  }
  vi.restoreAllMocks();
});

describe('auth provider seam (config selection)', () => {
  it('defaults to the local provider when AUTH_PROVIDER is unset', async () => {
    delete process.env[AUTH_PROVIDER_ENV];
    const compare = vi.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: 1,
      email: 'user@x.io',
      isActive: true,
      passwordHash: '$2b$10$storedhash',
    } as never);
    vi.mocked(prisma.session.create).mockResolvedValue({} as never);

    const provider = getAuthProvider();
    const result = await provider.authenticate({ email: 'user@x.io', password: 'password123' });

    expect(compare).toHaveBeenCalledTimes(1);
    expect(result.user).toEqual({ id: 1, email: 'user@x.io' });
    expect(prisma.session.create).toHaveBeenCalledTimes(1);
  });

  it('selects the local provider when AUTH_PROVIDER=local', async () => {
    process.env[AUTH_PROVIDER_ENV] = 'local';
    vi.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: 2,
      email: 'local@x.io',
      isActive: true,
      passwordHash: '$2b$10$storedhash',
    } as never);
    vi.mocked(prisma.session.create).mockResolvedValue({} as never);

    const provider = getAuthProvider();
    const result = await provider.authenticate({ email: 'local@x.io', password: 'password123' });

    expect(result.user).toEqual({ id: 2, email: 'local@x.io' });
    expect(prisma.session.create).toHaveBeenCalledTimes(1);
  });

  it('selects the LDAP provider when AUTH_PROVIDER=ldap', () => {
    process.env[AUTH_PROVIDER_ENV] = 'ldap';
    process.env.LDAP_URL = 'ldap://ldap.example.com:389';
    process.env.LDAP_BIND_DN_TEMPLATE = 'uid={email},ou=people,dc=example,dc=com';

    const provider = getAuthProvider();

    expect(provider).toBeInstanceOf(LdapAuthProvider);
  });

  it('fails config validation at boot for an unknown provider name', () => {
    process.env[AUTH_PROVIDER_ENV] = 'radius';

    expect(() => getAuthProvider()).toThrow(ValidationError);
    expect(() => getAuthProvider()).toThrow(/auth provider/i);
  });
});

describe('local provider behavior (unchanged behind the seam)', () => {
  beforeEach(() => {
    delete process.env[AUTH_PROVIDER_ENV];
  });

  it('register returns the created user id and a hex activation token', async () => {
    const provider = getAuthProvider();
    vi.spyOn(bcrypt, 'hash').mockResolvedValue('$2b$10$storedhash' as never);
    vi.mocked(prisma.user.create).mockResolvedValue({ id: 7 } as never);

    const result = await provider.register({ email: 'new@x.io', password: 'password123' });

    expect(result).toMatchObject({ userId: 7 });
    expect(result.activationToken).toMatch(/^[0-9a-f]{64}$/);
  });

  it('authenticate rejects invalid credentials with UnauthorizedError', async () => {
    const provider = getAuthProvider();
    vi.spyOn(bcrypt, 'compare').mockResolvedValue(false as never);
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: 1,
      email: 'user@x.io',
      isActive: true,
      passwordHash: '$2b$10$storedhash',
    } as never);

    await expect(
      provider.authenticate({ email: 'user@x.io', password: 'wrong-password' }),
    ).rejects.toMatchObject({ name: 'UnauthorizedError' });
  });

  it('resolveSessionUser returns the AuthUser for a live session', async () => {
    const provider = getAuthProvider();
    vi.mocked(prisma.session.findUnique).mockResolvedValue({
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: 3, email: 'live@x.io', isActive: true },
    } as never);

    await expect(provider.resolveSessionUser('session-id')).resolves.toEqual({
      id: 3,
      email: 'live@x.io',
    });
  });

  it('resolveSessionUser returns null for an unknown session', async () => {
    const provider = getAuthProvider();
    vi.mocked(prisma.session.findUnique).mockResolvedValue(null as never);

    await expect(provider.resolveSessionUser('missing')).resolves.toBeNull();
  });

  it('logout deletes the session row', async () => {
    const provider = getAuthProvider();
    vi.mocked(prisma.session.deleteMany).mockResolvedValue(1 as never);

    await expect(provider.logout('session-id')).resolves.toBeUndefined();
    expect(prisma.session.deleteMany).toHaveBeenCalledWith({ where: { id: 'session-id' } });
  });
});
