import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LdapAuthProvider, type LdapProviderConfig } from '../../src/auth/providers/ldap';
import { MfaRequiredError } from '../../src/errors';

// LDAP network access is fully mocked: the provider must never open a real
// connection during unit tests. Prisma is mocked so MFA policy decisions can be
// exercised deterministically against fixed directory entries.
vi.mock('../../src/auth/ldapClient', () => ({
  bind: vi.fn(),
  search: vi.fn(),
}));

vi.mock('../../src/db', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    group: {
      findFirst: vi.fn(),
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

const validConfig: LdapProviderConfig = {
  url: 'ldap://ldap.example.com:389',
  bindDnTemplate: 'uid={email},ou=people,dc=example,dc=com',
  emailAttribute: 'mail',
  groupAttribute: 'memberOf',
  roleMap: {},
};

/** A successful directory bind + entry read for `email`. */
function directoryAccepts(email: string, memberOf: string[] = []) {
  vi.mocked(bind).mockResolvedValue(undefined);
  vi.mocked(search).mockResolvedValue([{ mail: email, memberOf }]);
}

beforeEach(() => {
  directoryAccepts('jdoe@example.com');
  // Default session row so an (unhardened) direct session creation resolves
  // cleanly and the tests fail on the missing MFA policy, not on a TypeError.
  vi.mocked(prisma.session.create).mockResolvedValue({
    id: 'sess-unhardened',
    expiresAt: new Date(0),
  } as never);
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('LDAP password login enforces the same MFA policy as local login', () => {
  it('an LDAP account with MFA enabled gets an MFA challenge instead of a session', async () => {
    const provider = new LdapAuthProvider(validConfig);
    directoryAccepts('jdoe@example.com');
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.user.upsert).mockResolvedValue({
      id: 11,
      email: 'jdoe@example.com',
      role: 'USER',
      isActive: true,
      mfaSecret: 'JBSWY3DPEHPK3PXP',
    } as never);
    vi.mocked(prisma.mfaChallenge.create).mockResolvedValue({} as never);

    const error = await provider
      .authenticate({ email: 'jdoe@example.com', password: 'password123' })
      .catch((e: Error) => e);

    expect(error).toBeInstanceOf(MfaRequiredError);
    expect((error as MfaRequiredError).extras.mfaToken).toEqual(expect.any(String));
    // The password step must not create a session directly.
    expect(prisma.session.create).not.toHaveBeenCalled();
  });

  it('an LDAP account in an MFA-required group gets an enrollment-required challenge when not enrolled', async () => {
    const provider = new LdapAuthProvider(validConfig);
    directoryAccepts('jdoe@example.com', ['cn=mfa-required,ou=groups,dc=example,dc=com']);
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.user.upsert).mockResolvedValue({
      id: 12,
      email: 'jdoe@example.com',
      role: 'USER',
      isActive: true,
      mfaSecret: null,
    } as never);
    // isMfaRequiredByPolicy: the user belongs to a group whose policy requires MFA.
    vi.mocked(prisma.group.findFirst).mockResolvedValue({ id: 7 } as never);
    vi.mocked(prisma.mfaChallenge.create).mockResolvedValue({} as never);

    const error = await provider
      .authenticate({ email: 'jdoe@example.com', password: 'password123' })
      .catch((e: Error) => e);

    expect(error).toBeInstanceOf(MfaRequiredError);
    expect((error as MfaRequiredError).extras.enrollmentRequired).toBe(true);
    expect((error as MfaRequiredError).extras.mfaToken).toEqual(expect.any(String));
    expect(prisma.session.create).not.toHaveBeenCalled();
  });

  it('an LDAP account outside MFA-required groups with no enrolled secret still logs in directly', async () => {
    const provider = new LdapAuthProvider(validConfig);
    directoryAccepts('jdoe@example.com');
    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.user.upsert).mockResolvedValue({
      id: 13,
      email: 'jdoe@example.com',
      role: 'USER',
      isActive: true,
      mfaSecret: null,
    } as never);
    vi.mocked(prisma.group.findFirst).mockResolvedValue(null);
    vi.mocked(prisma.session.create).mockResolvedValue({
      id: 'sess-1',
      expiresAt: new Date(),
    } as never);

    const result = await provider.authenticate({
      email: 'jdoe@example.com',
      password: 'password123',
    });

    expect(prisma.session.create).toHaveBeenCalledTimes(1);
    expect(result.user).toMatchObject({ id: 13, email: 'jdoe@example.com' });
  });
});
