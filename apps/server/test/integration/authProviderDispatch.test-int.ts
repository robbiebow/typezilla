import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import * as auth from '../../src/auth';
import * as ldapClient from '../../src/auth/ldapClient';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ValidationError } from '../../src/errors';

/**
 * Critical 3 follow-up: the selected auth provider must actually serve requests.
 *
 * These tests prove that routes/auth.ts and middleware/auth.ts dispatch through
 * `getAuthProvider()` (selected at boot from AUTH_PROVIDER) instead of calling
 * `authRepository` directly. The LDAP client seam (`src/auth/ldapClient.ts`) is
 * faked so `AUTH_PROVIDER=ldap` can be exercised without a live directory
 * server; everything else (app, routes, middleware, Prisma/MySQL) is real.
 *
 * Harness note (shared-worker integration suite): vitest.config.integration.ts
 * runs pool forks with `isolate: false`, so modules are cached across test files
 * inside a worker. Top-level `vi.mock` cannot intercept imports another file
 * already cached — the mock silently stops applying and the real module runs —
 * which made this file order-dependent (it passed alone, failed in the full
 * run). Instead each seam is a runtime spy on the shared module namespace:
 * callers resolve `getAuthProvider`/`bind`/`search` at call time, so cached
 * imports are intercepted no matter which file loaded them first. Untouched
 * spies call through to the real implementations, so boot-time provider
 * selection stays real; a test substitutes a fake only where it asserts
 * dispatch through that seam.
 */

const ENV_VARS = [
  'AUTH_PROVIDER',
  'LDAP_URL',
  'LDAP_BIND_DN_TEMPLATE',
  'LDAP_EMAIL_ATTRIBUTE',
  'LDAP_GROUP_ATTRIBUTE',
  'LDAP_ROLE_MAP',
] as const;

let savedEnv: Record<string, string | undefined>;

/** Per-test spy seams; rebuilt in beforeEach so no state leaks between tests. */
let mocks: {
  getAuthProvider: MockInstance<typeof auth.getAuthProvider>;
  bind: MockInstance<typeof ldapClient.bind>;
  search: MockInstance<typeof ldapClient.search>;
};

beforeEach(() => {
  savedEnv = Object.fromEntries(ENV_VARS.map((name) => [name, process.env[name]]));
  // Spy seams on the shared module namespaces. Callers look these exports up at
  // call time, so this works even when this worker cached the importing modules
  // (src/app.ts, src/auth/providers/ldap.ts) from another test file. By default
  // the spies delegate (call through) to the real implementations: boot-time
  // provider selection via getAuthProvider() stays real for every test.
  mocks = {
    getAuthProvider: vi.spyOn(auth, 'getAuthProvider'),
    bind: vi.spyOn(ldapClient, 'bind'),
    search: vi.spyOn(ldapClient, 'search'),
  };
  mocks.bind.mockResolvedValue(undefined);
  mocks.search.mockResolvedValue([]);
});

afterEach(() => {
  for (const name of ENV_VARS) {
    if (savedEnv[name] === undefined) delete process.env[name];
    else process.env[name] = savedEnv[name];
  }
  // Restore, never reset: these spies delegate to the real getAuthProvider /
  // bind / search, and the real implementations are what the other test files
  // sharing this worker's module cache must keep seeing. mockRestore() puts
  // them back untouched — no delegate implementation is erased — and the
  // per-test fakes below are plain vi.fn()s rebuilt for each test.
  vi.restoreAllMocks();
});

function makeFakeProvider() {
  const authenticate = vi.fn(async () => ({
    user: { id: 1, email: 'fake@x.io' },
    session: { id: 'fake-sid', expiresAt: new Date(Date.now() + 60_000) },
  }));
  return {
    provider: {
      register: vi.fn(),
      authenticate,
      logout: vi.fn(async () => undefined),
      resolveSessionUser: vi.fn(async (sid: string) =>
        sid === 'fake-sid' ? { id: 1, email: 'fake@x.io' } : null,
      ),
    },
    authenticate,
  };
}

describe('auth provider dispatch through getAuthProvider (boot-selected)', () => {
  it('login, logout and session resolution all dispatch through the boot-selected provider', async () => {
    const { provider, authenticate } = makeFakeProvider();
    mocks.getAuthProvider.mockImplementation(() => provider);
    const app = buildApp();
    try {
      const login = await app.inject({ method: 'POST', url: '/auth/login', payload: { email: 'fake@x.io', password: 'password123' } });
      expect(login.statusCode).toBe(200);
      expect(authenticate).toHaveBeenCalledTimes(1);
      expect(authenticate).toHaveBeenCalledWith({ email: 'fake@x.io', password: 'password123' });
      expect(login.cookies.find((c) => c.name === 'sid')?.value).toBe('fake-sid');

      const me = await app.inject({
        method: 'GET',
        url: '/auth/me',
        cookies: { sid: 'fake-sid' },
      });
      expect(me.statusCode).toBe(200);
      expect(provider.resolveSessionUser).toHaveBeenCalledWith('fake-sid');
      expect(me.json()).toEqual({ id: 1, email: 'fake@x.io' });

      const logout = await app.inject({
        method: 'POST',
        url: '/auth/logout',
        cookies: { sid: 'fake-sid' },
      });
      expect(logout.statusCode).toBe(204);
      expect(provider.logout).toHaveBeenCalledWith('fake-sid');
    } finally {
      await app.close();
    }
  });

  it('register dispatches through the boot-selected provider', async () => {
    const { provider } = makeFakeProvider();
    provider.register.mockResolvedValue({ userId: 42, activationToken: 'a'.repeat(64) });
    mocks.getAuthProvider.mockImplementation(() => provider);
    const app = buildApp();
    try {
      const res = await app.inject({
        method: 'POST',
        url: '/auth/register',
        payload: { email: 'fake@x.io', password: 'password123' },
      });
      expect(res.statusCode).toBe(201);
      expect(provider.register).toHaveBeenCalledWith(
        { email: 'fake@x.io', password: 'password123' },
        { passwordChecked: false },
      );
    } finally {
      await app.close();
    }
  });

  it('AUTH_PROVIDER=ldap: POST /auth/login authenticates through LdapAuthProvider via the ldapClient seam', async () => {
    process.env.AUTH_PROVIDER = 'ldap';
    process.env.LDAP_URL = 'ldap://ldap.example.com:389';
    process.env.LDAP_BIND_DN_TEMPLATE = 'uid={email},ou=people,dc=example,dc=com';
    mocks.bind.mockResolvedValue(undefined);
    mocks.search.mockResolvedValue([{ mail: 'ldap-user@x.io', memberOf: [] }]);

    const app = buildApp();
    try {
      const res = await app.inject({
        method: 'POST',
        url: '/auth/login',
        payload: { email: 'ldap-user@x.io', password: 'directory-password' },
      });

      expect(res.statusCode).toBe(200);
      expect(res.json()).toEqual({ user: { id: expect.any(Number), email: 'ldap-user@x.io' } });
      // Credentials were verified against the directory with the DN template.
      expect(mocks.bind).toHaveBeenCalledWith(
        'ldap://ldap.example.com:389',
        'uid=ldap-user@x.io,ou=people,dc=example,dc=com',
        'directory-password',
      );
      expect(mocks.search).toHaveBeenCalledTimes(1);
      // The account was provisioned by the LDAP provider, not local registration.
      const user = await prisma.user.findUniqueOrThrow({ where: { email: 'ldap-user@x.io' } });
      expect(user.isActive).toBe(true);
      expect(user.role).toBe('USER');
      expect(loginCookie(res)).toMatch(/^[0-9a-f]{64}$/);
    } finally {
      await app.close();
    }
  });

  it('AUTH_PROVIDER=ldap: POST /auth/register is rejected by the LDAP provider instead of creating a local user', async () => {
    process.env.AUTH_PROVIDER = 'ldap';
    process.env.LDAP_URL = 'ldap://ldap.example.com:389';
    process.env.LDAP_BIND_DN_TEMPLATE = 'uid={email},ou=people,dc=example,dc=com';

    const app = buildApp();
    try {
      const res = await app.inject({
        method: 'POST',
        url: '/auth/register',
        payload: { email: 'someone@x.io', password: 'password123' },
      });

      expect(res.statusCode).toBe(400);
      expect(res.json()).toMatchObject({ error: true, code: 400 });
      expect(await prisma.user.count({ where: { email: 'someone@x.io' } })).toBe(0);
    } finally {
      await app.close();
    }
  });

  it('AUTH_PROVIDER=ldap: session resolution still works for a session created by the LDAP provider', async () => {
    process.env.AUTH_PROVIDER = 'ldap';
    process.env.LDAP_URL = 'ldap://ldap.example.com:389';
    process.env.LDAP_BIND_DN_TEMPLATE = 'uid={email},ou=people,dc=example,dc=com';
    mocks.search.mockResolvedValue([{ mail: 'ldap-user@x.io', memberOf: [] }]);

    const app = buildApp();
    try {
      const login = await app.inject({
        method: 'POST',
        url: '/auth/login',
        payload: { email: 'ldap-user@x.io', password: 'directory-password' },
      });
      const sid = loginCookie(login);
      expect(sid).toMatch(/^[0-9a-f]{64}$/);

      const me = await app.inject({ method: 'GET', url: '/auth/me', cookies: { sid } });
      expect(me.statusCode).toBe(200);
      expect(me.json()).toEqual({ id: expect.any(Number), email: 'ldap-user@x.io', realName: null });

      const logout = await app.inject({ method: 'POST', url: '/auth/logout', cookies: { sid } });
      expect(logout.statusCode).toBe(204);
      expect(
        await prisma.session.count({ where: { id: sid } }),
      ).toBe(0);
    } finally {
      await app.close();
    }
  });

  it('an invalid AUTH_PROVIDER fails boot with a ValidationError instead of being ignored', () => {
    process.env.AUTH_PROVIDER = 'radius';

    expect(() => buildApp()).toThrow(ValidationError);
    expect(() => buildApp()).toThrow(/auth provider/i);
  });
});

describe('local behavior is preserved behind the provider seam', () => {
  it('register, activate and login still work with the default (local) provider', async () => {
    delete process.env.AUTH_PROVIDER;
    const app = buildApp();
    try {
      const register = await app.inject({
        method: 'POST',
        url: '/auth/register',
        payload: { email: 'local@x.io', password: 'password123' },
      });
      expect(register.statusCode).toBe(201);
      const { activationToken } = register.json() as { activationToken: string };

      const activate = await app.inject({
        method: 'POST',
        url: '/auth/activate',
        payload: { token: activationToken },
      });
      expect(activate.statusCode).toBe(200);

      const login = await app.inject({
        method: 'POST',
        url: '/auth/login',
        payload: { email: 'local@x.io', password: 'password123' },
      });
      expect(login.statusCode).toBe(200);
      expect(login.json()).toEqual({ user: { id: expect.any(Number), email: 'local@x.io', realName: null } });
      expect(mocks.bind).not.toHaveBeenCalled();
    } finally {
      await app.close();
    }
  });
});

function loginCookie(res: { cookies: Array<{ name: string; value: string }> }): string {
  return res.cookies.find((c) => c.name === 'sid')?.value ?? '';
}
