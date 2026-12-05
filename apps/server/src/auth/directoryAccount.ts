import { randomBytes } from 'node:crypto';
import { prisma } from '../db';
import { MfaRequiredError, UnauthorizedError } from '../errors';
import type { AuthUser } from '../repositories/authRepository';
import { isMfaRequiredByPolicy, requireMfaChallenge } from '../repositories/mfaRepository';

/** Same message as local login: failures never reveal whether the account exists. */
export const INVALID_CREDENTIALS = 'invalid credentials';

const SESSION_TTL_MS = 7 * 24 * 3_600_000;
const DEFAULT_ROLE = 'USER';

/**
 * A directory entry must never claim an account that owns local credentials.
 * Provenance is explicit (`User.authProvider`); rows that predate the column are
 * local when they carry a local bcrypt password hash.
 */
function isLocalAccount(user: { authProvider?: string | null; passwordHash: string }): boolean {
  if (user.authProvider) return user.authProvider === 'local';
  return /^\$2[aby]\$\d{2}\$/.test(user.passwordHash);
}

/**
 * Signs in an account whose credentials an external directory already verified:
 * provisions it on first login, refuses to take over local or deactivated
 * accounts, enforces the MFA policy, and opens a session. `role` is applied
 * (and re-applied on every login) only when the directory supplies one.
 */
export async function signInDirectoryAccount(params: {
  email: string;
  provider: string;
  role?: string;
}): Promise<{ user: AuthUser; session: { id: string; expiresAt: Date } }> {
  const { email, provider, role } = params;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && (isLocalAccount(existing) || !existing.isActive)) {
    // Never take over (or re-role) an existing local account, and never
    // resurrect an account an admin has deactivated. Same generic error as
    // any other failure: no account-existence leak.
    throw new UnauthorizedError(INVALID_CREDENTIALS);
  }

  const user = await prisma.user.upsert({
    where: { email },
    create: {
      email,
      role: role ?? DEFAULT_ROLE,
      isActive: true,
      // Directory-provisioned accounts carry explicit provenance.
      authProvider: provider,
      // Directory accounts have no local password; store an unusable hash.
      passwordHash: randomBytes(32).toString('hex'),
    },
    update: { ...(role !== undefined ? { role } : {}), authProvider: provider },
  });

  // Directory logins enforce the same MFA policy as local ones: an enrolled
  // account gets a login challenge, and a member of an MFA-required group
  // that has not enrolled gets an enrollment-required challenge. In neither
  // case may the password step create a session directly.
  if (user.mfaSecret) {
    throw new MfaRequiredError('mfa verification required', {
      mfaToken: await requireMfaChallenge(user.id),
    });
  }
  if (await isMfaRequiredByPolicy(user.id)) {
    throw new MfaRequiredError('mfa enrollment required', {
      mfaToken: await requireMfaChallenge(user.id),
      enrollmentRequired: true,
    });
  }

  const session = await prisma.session.create({
    data: {
      id: randomBytes(32).toString('hex'),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      userId: user.id,
    },
  });
  return {
    user: { id: user.id, email: user.email },
    session: { id: session.id, expiresAt: session.expiresAt },
  };
}
