import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LdapAuthProvider,
  ldapConfigSchema,
  type LdapProviderConfig,
} from '../../src/auth/providers/ldap';
import { UnauthorizedError, ValidationError } from '../../src/errors';

vi.mock('../../src/auth/ldapClient', () => ({
  bind: vi.fn(),
  search: vi.fn(),
}));

vi.mock('../../src/db', () => ({
  prisma: {
    user: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    group: {
      // Group MFA policy is checked on every successful directory login.
      findFirst: vi.fn(async () => null),
    },
    mfaChallenge: {
      create: vi.fn(),
    },
    session: {
      create: vi.fn(),
    },
  },
}));

import { bind, search } from '../../src/auth/ldapClient';
import { prisma } from '../../src/db';
import { getAuthProvider } from '../../src/auth';

const validConfig: LdapProviderConfig = {
  url: 'ldap://ldap.example.com:389',
  bindDnTemplate: 'uid={email},ou=people,dc=example,dc=com',
  emailAttribute: 'mail',
  groupAttribute: 'memberOf',
  roleMap: {
    'cn=admins,ou=groups,dc=example,dc=com': 'ADMIN',
    'cn=triagers,ou=groups,dc=example,dc=com': 'TRIAGER',
  },
};

const savedEnv: Record<string, string | undefined> = {};
const LDAP_ENV_VARS = [
  'AUTH_PROVIDER',
  'LDAP_URL',
  'LDAP_BIND_DN_TEMPLATE',
  'LDAP_EMAIL_ATTRIBUTE',
  'LDAP_GROUP_ATTRIBUTE',
  'LDAP_ROLE_MAP',
];

beforeEach(() => {
  for (const name of LDAP_ENV_VARS) savedEnv[name] = process.env[name];
});

afterEach(() => {
  for (const name of LDAP_ENV_VARS) {
    if (savedEnv[name] === undefined) delete process.env[name];
    else process.env[name] = savedEnv[name];
  }
  vi.clearAllMocks();
});

describe('LdapAuthProvider config schema validation', () => {
  it('rejects config missing the LDAP url with ValidationError', () => {
    const { url: _url, ...noUrl } = validConfig;

    expect(() => new LdapAuthProvider(noUrl)).toThrow(ValidationError);
    expect(() => ldapConfigSchema.parse(noUrl)).toThrow();
  });

  it('rejects a bind DN template without an {email} placeholder with ValidationError', () => {
    expect(
      () => new LdapAuthProvider({ ...validConfig, bindDnTemplate: 'ou=people,dc=example,dc=com' }),
    ).toThrow(ValidationError);
  });

  it('rejects a role map entry that is not a string-to-string mapping with ValidationError', () => {
    expect(
      () =>
        new LdapAuthProvider({
          ...validConfig,
          roleMap: { 'cn=admins,ou=groups,dc=example,dc=com': 42 as never },
        }),
    ).toThrow(ValidationError);
  });
});

describe('LdapAuthProvider.authenticate (bind via DN template)', () => {
  it('binds with the DN template filled with the submitted email', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([{ mail: 'jdoe@example.com', memberOf: [] }]);
    vi.mocked(prisma.user.upsert).mockResolvedValue({ id: 11, email: 'jdoe@example.com' } as never);
    vi.mocked(prisma.session.create).mockResolvedValue({
      id: 'sess-1',
      expiresAt: new Date(),
    } as never);

    await provider.authenticate({ email: 'jdoe@example.com', password: 'password123' });

    expect(bind).toHaveBeenCalledWith(
      'ldap://ldap.example.com:389',
      'uid=jdoe@example.com,ou=people,dc=example,dc=com',
      'password123',
    );
  });

  it('looks up the email attribute on the bound DN', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([{ mail: 'jdoe@example.com', memberOf: [] }]);
    vi.mocked(prisma.user.upsert).mockResolvedValue({ id: 11, email: 'jdoe@example.com' } as never);
    vi.mocked(prisma.session.create).mockResolvedValue({
      id: 'sess-1',
      expiresAt: new Date(),
    } as never);

    await provider.authenticate({ email: 'jdoe@example.com', password: 'password123' });

    expect(search).toHaveBeenCalledWith(
      'ldap://ldap.example.com:389',
      'uid=jdoe@example.com,ou=people,dc=example,dc=com',
      ['mail', 'memberOf'],
    );
  });

  it('uses the entry email attribute as the account email', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([{ mail: 'jdoe@example.com', memberOf: [] }]);
    vi.mocked(prisma.user.upsert).mockResolvedValue({ id: 11, email: 'jdoe@example.com' } as never);
    vi.mocked(prisma.session.create).mockResolvedValue({
      id: 'sess-1',
      expiresAt: new Date(),
    } as never);

    const result = await provider.authenticate({
      email: 'jdoe@example.com',
      password: 'password123',
    });

    expect(prisma.user.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ create: expect.objectContaining({ email: 'jdoe@example.com' }) }),
    );
    expect(result.user).toEqual({ id: 11, email: 'jdoe@example.com' });
  });

  it('maps the first matching LDAP group to a role via the role map', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([
      {
        mail: 'admin@example.com',
        memberOf: [
          'cn=triagers,ou=groups,dc=example,dc=com',
          'cn=admins,ou=groups,dc=example,dc=com',
        ],
      },
    ]);
    vi.mocked(prisma.user.upsert).mockResolvedValue({
      id: 12,
      email: 'admin@example.com',
    } as never);
    vi.mocked(prisma.session.create).mockResolvedValue({
      id: 'sess-2',
      expiresAt: new Date(),
    } as never);

    await provider.authenticate({ email: 'admin@example.com', password: 'password123' });

    expect(prisma.user.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ create: expect.objectContaining({ role: 'ADMIN' }) }),
    );
  });

  it('falls back to the default user role when no group matches the role map', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([
      { mail: 'plain@example.com', memberOf: ['cn=nobody,ou=groups,dc=example,dc=com'] },
    ]);
    vi.mocked(prisma.user.upsert).mockResolvedValue({
      id: 13,
      email: 'plain@example.com',
    } as never);
    vi.mocked(prisma.session.create).mockResolvedValue({
      id: 'sess-3',
      expiresAt: new Date(),
    } as never);

    await provider.authenticate({ email: 'plain@example.com', password: 'password123' });

    expect(prisma.user.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ create: expect.objectContaining({ role: 'USER' }) }),
    );
  });

  it('creates a session on successful authentication', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([{ mail: 'jdoe@example.com', memberOf: [] }]);
    vi.mocked(prisma.user.upsert).mockResolvedValue({ id: 11, email: 'jdoe@example.com' } as never);
    vi.mocked(prisma.session.create).mockResolvedValue({
      id: 'sess-1',
      expiresAt: new Date(),
    } as never);

    const result = await provider.authenticate({
      email: 'jdoe@example.com',
      password: 'password123',
    });

    expect(prisma.session.create).toHaveBeenCalledTimes(1);
    expect(result.session).toEqual({ id: 'sess-1', expiresAt: expect.any(Date) });
  });
});

describe('LdapAuthProvider credential failures (no account-existence leak)', () => {
  it('throws UnauthorizedError when the LDAP bind fails', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockRejectedValue(new Error('LDAP: invalid credentials'));

    const error = await provider
      .authenticate({ email: 'jdoe@example.com', password: 'wrong-password' })
      .catch((e: Error) => e);

    expect(error).toBeInstanceOf(UnauthorizedError);
  });

  it('throws UnauthorizedError with the identical message when the attribute lookup finds no entry', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockRejectedValue(new Error('LDAP: invalid credentials'));

    const bindFailure = await provider
      .authenticate({ email: 'jdoe@example.com', password: 'wrong-password' })
      .catch((e: Error) => e);

    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([]);

    const lookupFailure = await provider
      .authenticate({ email: 'jdoe@example.com', password: 'password123' })
      .catch((e: Error) => e);

    expect(lookupFailure).toBeInstanceOf(UnauthorizedError);
    expect((lookupFailure as Error).message).toBe((bindFailure as Error).message);
  });

  it('throws UnauthorizedError when the entry lacks the email attribute', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([{ memberOf: [] }]);

    await expect(
      provider.authenticate({ email: 'jdoe@example.com', password: 'password123' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });
});

describe('LdapAuthProvider DN injection defenses (RFC4514 escaping)', () => {
  it('escapes a comma in the email before DN substitution', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([]);

    await provider
      .authenticate({ email: 'john,doe@example.com', password: 'password123' })
      .catch(() => undefined);

    expect(bind).toHaveBeenCalledWith(
      'ldap://ldap.example.com:389',
      'uid=john\\,doe@example.com,ou=people,dc=example,dc=com',
      'password123',
    );
  });

  it('escapes plus, quote, backslash, and angle brackets in the email before DN substitution', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([]);

    await provider
      .authenticate({ email: 'a+b"c\\d<e>@example.com', password: 'password123' })
      .catch(() => undefined);

    expect(bind).toHaveBeenCalledWith(
      'ldap://ldap.example.com:389',
      'uid=a\\+b\\"c\\\\d\\<e\\>@example.com,ou=people,dc=example,dc=com',
      'password123',
    );
  });

  it('escapes leading and trailing spaces and a leading hash in the email before DN substitution', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([]);

    await provider
      .authenticate({ email: ' #jdoe@example.com ', password: 'password123' })
      .catch(() => undefined);

    expect(bind).toHaveBeenCalledWith(
      'ldap://ldap.example.com:389',
      'uid=\\ \\#jdoe@example.com\\ ,ou=people,dc=example,dc=com',
      'password123',
    );
  });
});

describe('LdapAuthProvider empty password defenses', () => {
  it('rejects an empty password with UnauthorizedError before any bind attempt', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([{ mail: 'jdoe@example.com', memberOf: [] }]);
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.user.findFirst).mockResolvedValue(null);

    const error = await provider
      .authenticate({ email: 'jdoe@example.com', password: '' })
      .catch((e: Error) => e);

    expect(error).toBeInstanceOf(UnauthorizedError);
    expect((error as Error).message).toBe('invalid credentials');
    expect(bind).not.toHaveBeenCalled();
  });
});

describe('LdapAuthProvider local account takeover defenses', () => {
  const localAdmin = {
    id: 1,
    email: 'admin@example.com',
    role: 'ADMIN',
    isActive: true,
    passwordHash: '$2b$12$localbcryptpasswordhashvalue',
  };

  it('cannot take over an existing local admin account whose email the directory entry claims', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([
      { mail: 'admin@example.com', memberOf: ['cn=triagers,ou=groups,dc=example,dc=com'] },
    ]);
    vi.mocked(prisma.user.findUnique).mockResolvedValue(localAdmin as never);
    vi.mocked(prisma.user.findFirst).mockResolvedValue(localAdmin as never);

    const error = await provider
      .authenticate({ email: 'attacker@example.com', password: 'password123' })
      .catch((e: Error) => e);

    expect(error).toBeInstanceOf(UnauthorizedError);
    expect((error as Error).message).toBe('invalid credentials');
    expect(prisma.user.upsert).not.toHaveBeenCalled();
    expect(prisma.session.create).not.toHaveBeenCalled();
  });

  it('cannot overwrite the role of an existing local account', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([
      {
        mail: 'local@example.com',
        memberOf: ['cn=admins,ou=groups,dc=example,dc=com'],
      },
    ]);
    const localUser = { ...localAdmin, id: 2, email: 'local@example.com', role: 'USER' };
    vi.mocked(prisma.user.findUnique).mockResolvedValue(localUser as never);
    vi.mocked(prisma.user.findFirst).mockResolvedValue(localUser as never);

    await expect(
      provider.authenticate({ email: 'local@example.com', password: 'password123' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
    expect(prisma.user.upsert).not.toHaveBeenCalled();
  });
});

describe('LdapAuthProvider directory account state', () => {
  it('rejects an existing inactive directory account with UnauthorizedError', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([{ mail: 'suspended@example.com', memberOf: [] }]);
    const inactiveDirectoryUser = {
      id: 3,
      email: 'suspended@example.com',
      role: 'USER',
      isActive: false,
      passwordHash: 'directory-managed-unusable-hash',
    };
    vi.mocked(prisma.user.findUnique).mockResolvedValue(inactiveDirectoryUser as never);
    vi.mocked(prisma.user.findFirst).mockResolvedValue(inactiveDirectoryUser as never);

    const error = await provider
      .authenticate({ email: 'suspended@example.com', password: 'password123' })
      .catch((e: Error) => e);

    expect(error).toBeInstanceOf(UnauthorizedError);
    expect((error as Error).message).toBe('invalid credentials');
    expect(prisma.session.create).not.toHaveBeenCalled();
  });

  it('lets a repeat legitimate directory user authenticate with the role from the directory mapping', async () => {
    const provider = new LdapAuthProvider(validConfig);
    vi.mocked(bind).mockResolvedValue(undefined);
    vi.mocked(search).mockResolvedValue([
      {
        mail: 'triager@example.com',
        memberOf: ['cn=triagers,ou=groups,dc=example,dc=com'],
      },
    ]);
    const existingDirectoryUser = {
      id: 4,
      email: 'triager@example.com',
      role: 'USER',
      isActive: true,
      passwordHash: 'directory-managed-unusable-hash',
    };
    vi.mocked(prisma.user.findUnique).mockResolvedValue(existingDirectoryUser as never);
    vi.mocked(prisma.user.findFirst).mockResolvedValue(existingDirectoryUser as never);
    vi.mocked(prisma.user.upsert).mockResolvedValue({
      id: 4,
      email: 'triager@example.com',
    } as never);
    vi.mocked(prisma.session.create).mockResolvedValue({
      id: 'sess-9',
      expiresAt: new Date(),
    } as never);

    const result = await provider.authenticate({
      email: 'triager@example.com',
      password: 'password123',
    });

    expect(prisma.user.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { email: 'triager@example.com' },
        create: expect.objectContaining({ role: 'TRIAGER' }),
        update: expect.objectContaining({ role: 'TRIAGER' }),
      }),
    );
    expect(result.user).toEqual({ id: 4, email: 'triager@example.com' });
    expect(prisma.session.create).toHaveBeenCalledTimes(1);
  });
});

describe('LdapAuthProvider is never the default provider', () => {
  it('does not select the LDAP provider when AUTH_PROVIDER is unset', () => {
    delete process.env.AUTH_PROVIDER;

    const provider = getAuthProvider();

    expect(provider).not.toBeInstanceOf(LdapAuthProvider);
  });
});
