import { createHash, randomBytes } from 'node:crypto';
import {
  createApiKeySchema,
  emailChangeSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  unlockSchema,
} from '@typezilla/shared';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { prisma } from '../db';
import {
  ConflictError,
  MfaRequiredError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../errors';
import { requireAdmin } from '../routes/adminGuard';
import { isMfaRequiredByPolicy, requireMfaChallenge } from './mfaRepository';
import { prismaCode } from './prismaErrors';
import { pruneLastVisits } from './bugUserLastVisitRepository';
import { getSystemParameterValues } from './systemParameterRepository';

const DEFAULT_BCRYPT_ROUNDS = 10;
/** Read per call so tests can lower the cost via BCRYPT_ROUNDS. */
const bcryptRounds = () => Number(process.env.BCRYPT_ROUNDS) || DEFAULT_BCRYPT_ROUNDS;
const ACTIVATION_TTL_MS = 24 * 3_600_000;
const SESSION_TTL_MS = 7 * 24 * 3_600_000;
const TOKEN_TTL_MS = 24 * 3_600_000;
/** Login lockout: after this many consecutive password failures the account locks. */
const loginMaxFailures = () => Number(process.env.LOGIN_MAX_FAILURES) || 5;
/** Login lockout window in minutes. */
const loginLockoutMs = () => (Number(process.env.LOGIN_LOCKOUT_MINUTES) || 30) * 60_000;
/** Compared against when the user does not exist, so login timing does not reveal account existence. */
let dummyHash: { rounds: number; hash: Promise<string> } | undefined;
/** Generated lazily at the current bcryptRounds() cost so it matches real hashes; cached per cost. */
const getDummyHash = (): Promise<string> => {
  const rounds = bcryptRounds();
  if (dummyHash?.rounds !== rounds) {
    dummyHash = { rounds, hash: bcrypt.hash('dummy-password-for-timing', rounds) };
  }
  return dummyHash.hash;
};
const INVALID_TOKEN = 'invalid or expired activation token';
const INVALID_RECOVERY_TOKEN = 'invalid or expired token';
const impersonateSchema = z.object({ email: z.email() });

/** User.authProvider values: explicit account provenance. */
export const AUTH_PROVIDER_LOCAL = 'local';
export const AUTH_PROVIDER_LDAP = 'ldap';
export const AUTH_PROVIDER_RADIUS = 'radius';
export const AUTH_PROVIDER_ENV = 'env';

export interface AuthUser {
  id: number;
  email: string;
  /** Display name (profiles.realname). */
  realName?: string | null;
  /** Acting admin's email when this user is being impersonated; absent otherwise. */
  impersonatedBy?: string;
}

const hex = () => randomBytes(32).toString('hex');
/**
 * SHA-256 rather than bcrypt (deviates from the M2 brief): keys are 256-bit random tokens, so
 * brute force is infeasible without a slow hash, and a deterministic hash allows indexed lookup.
 */
const hashKey = (key: string) => createHash('sha256').update(key).digest('hex');

/** Schema used when the configured password policy was already enforced by the caller. */
const registerSchemaPolicyChecked = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  realName: z.string().min(1).max(191).optional(),
});

export async function registerUser(
  input: unknown,
  options: { passwordChecked?: boolean } = {},
): Promise<{ userId: number; activationToken: string }> {
  const { email, password, realName } = (
    options.passwordChecked ? registerSchemaPolicyChecked : registerSchema
  ).parse(input);
  // Retired addresses stay reserved: a retired email keeps pointing at the
  // account that used it, so a new self-registration may never claim it.
  if (await prisma.previousUserEmail.findUnique({ where: { email }, select: { id: true } })) {
    throw new ConflictError('email already registered');
  }
  const passwordHash = await bcrypt.hash(password, bcryptRounds());
  const activationToken = hex();
  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        ...(realName !== undefined ? { realName } : {}),
        // Self-registered accounts are local: a directory entry must never claim one.
        authProvider: AUTH_PROVIDER_LOCAL,
        activationTokens: {
          create: { token: activationToken, expiresAt: new Date(Date.now() + ACTIVATION_TTL_MS) },
        },
      },
      select: { id: true },
    });
    return { userId: user.id, activationToken };
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('email already registered');
    throw err;
  }
}

export async function activateUser(token: string): Promise<void> {
  const row = await prisma.activationToken.findUnique({ where: { token } });
  if (!row || row.usedAt || row.expiresAt.getTime() <= Date.now()) {
    throw new ValidationError(INVALID_TOKEN);
  }
  await prisma.$transaction(async (tx) => {
    // The usedAt filter makes concurrent activations single-use.
    const claimed = await tx.activationToken.updateMany({
      where: { id: row.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count === 0) throw new ValidationError(INVALID_TOKEN);
    await tx.user.update({ where: { id: row.userId }, data: { isActive: true } });
  });
}

export async function login(
  input: unknown,
): Promise<{ user: AuthUser; session: { id: string; expiresAt: Date } }> {
  const { email, password } = loginSchema.parse(input);
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      realName: true,
      isActive: true,
      disabledText: true,
      passwordHash: true,
      loginFailureCount: true,
      lockedUntil: true,
      mfaSecret: true,
    },
  });
  // The lockout is checked before the password comparison and reported with the
  // same generic message as any other failure: a locked account must not act as
  // an oracle revealing whether a password guess was correct.
  const locked = user?.lockedUntil != null && user.lockedUntil.getTime() > Date.now();
  const matches = await bcrypt.compare(password, user?.passwordHash ?? (await getDummyHash()));
  // A disabled account (disabledText set) can never log in, even with the right password.
  if (!user || !user.isActive || user.disabledText || locked || !matches) {
    // Consecutive-failure lockout counts only real password misses on a usable,
    // unlocked account; a locked login never extends its own lock window.
    if (!locked && user && user.isActive && !user.disabledText && !matches) {
      // Atomic increment-and-lock: a conditional counter bump on the row itself
      // so concurrent failures cannot lose increments, and a lock that fires
      // only once (the lockedUntil-null guard) so a burst past the threshold
      // never extends its own lock window.
      await prisma.user.updateMany({
        where: { id: user.id },
        data: { loginFailureCount: { increment: 1 } },
      });
      await prisma.user.updateMany({
        where: { id: user.id, lockedUntil: null, loginFailureCount: { gte: loginMaxFailures() } },
        data: { loginFailureCount: 0, lockedUntil: new Date(Date.now() + loginLockoutMs()) },
      });
    }
    throw new UnauthorizedError('invalid credentials');
  }
  if ((user.loginFailureCount ?? 0) !== 0 || user.lockedUntil) {
    await prisma.user.update({
      where: { id: user.id },
      data: { loginFailureCount: 0, lockedUntil: null },
    });
  }

  // MFA-enabled accounts and members of MFA-required groups do not get a session
  // from the password step: a single-use challenge must be completed first.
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

  const session = { id: hex(), expiresAt: new Date(Date.now() + SESSION_TTL_MS) };
  await prisma.session.create({ data: { ...session, userId: user.id } });
  await prisma.user.update({ where: { id: user.id }, data: { lastSeenAt: new Date() } });
  const { last_visit_keep_days: retention } = await getSystemParameterValues([
    'last_visit_keep_days',
  ]);
  const days = Number(retention);
  if (Number.isFinite(days) && days >= 0) {
    const cutoff = new Date(Date.now() - days * 24 * 3_600_000);
    await prisma.user.updateMany({
      where: { lastVisitAt: { lt: cutoff } },
      data: { lastVisitAt: null },
    });
    // Same window prunes the per-user, per-bug last-visit rows during login maintenance.
    await pruneLastVisits(user.id, cutoff);
  }
  return { user: { id: user.id, email: user.email, realName: user.realName }, session };
}

export async function logout(sessionId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { id: sessionId } });
}

/**
 * Starts an impersonation session: the session's `userId` is the target user and
 * `impersonatedBy` records the acting admin's email. The actor's own session id is
 * retained (`actorSessionId`) so {@link stopImpersonation} can restore it.
 * Admin-only (permission check lives here, per convention).
 */
export async function impersonate(
  actor: AuthUser,
  input: unknown,
  actorSessionId?: string,
): Promise<{ user: AuthUser; session: { id: string; expiresAt: Date } }> {
  await requireAdmin(actor.id);
  const { email } = impersonateSchema.parse(input);
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, realName: true },
  });
  if (!user) throw new NotFoundError('user not found');
  const session = { id: hex(), expiresAt: new Date(Date.now() + SESSION_TTL_MS) };
  await prisma.session.create({
    data: {
      ...session,
      userId: user.id,
      impersonatedBy: actor.email,
      actorSessionId: actorSessionId ?? null,
    },
  });
  return { user: { id: user.id, email: user.email, realName: user.realName }, session };
}

/**
 * Stops an impersonation: deletes the impersonation session and restores the
 * actor's retained session. The impersonation always ends; a 401 is raised only
 * when the actor's session can no longer be restored (expired or gone).
 * Permission check lives here: only a session that is actually impersonating
 * (with a recorded actor) can be stopped.
 */
export async function stopImpersonation(
  sessionId: string,
): Promise<{ user: AuthUser; session: { id: string; expiresAt: Date } }> {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    select: { impersonatedBy: true, actorSessionId: true },
  });
  if (!session?.impersonatedBy) throw new UnauthorizedError('not an impersonation session');
  await prisma.session.deleteMany({ where: { id: sessionId } });
  const actorSession = session.actorSessionId
    ? await prisma.session.findUnique({
        where: { id: session.actorSessionId },
        select: {
          id: true,
          expiresAt: true,
          user: { select: { id: true, email: true, isActive: true } },
        },
      })
    : null;
  if (
    !actorSession ||
    actorSession.expiresAt.getTime() <= Date.now() ||
    !actorSession.user.isActive
  ) {
    throw new UnauthorizedError('the impersonated session cannot be restored');
  }
  return {
    user: { id: actorSession.user.id, email: actorSession.user.email },
    session: { id: actorSession.id, expiresAt: actorSession.expiresAt },
  };
}

/** All users (id + email); admin-only (permission check lives here). */
export async function listUsers(actorId: number): Promise<Array<{ id: number; email: string }>> {
  await requireAdmin(actorId);
  return prisma.user.findMany({ select: { id: true, email: true }, orderBy: { id: 'asc' } });
}

export async function resolveSessionUser(sessionId: string): Promise<AuthUser | null> {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    select: {
      expiresAt: true,
      impersonatedBy: true,
      user: {
        select: { id: true, email: true, realName: true, isActive: true, disabledText: true },
      },
    },
  });
  if (
    !session ||
    session.expiresAt.getTime() <= Date.now() ||
    !session.user.isActive ||
    session.user.disabledText
  ) {
    return null;
  }
  return {
    id: session.user.id,
    email: session.user.email,
    realName: session.user.realName,
    ...(session.impersonatedBy ? { impersonatedBy: session.impersonatedBy } : {}),
  };
}

export async function resolveApiKeyUser(key: string): Promise<AuthUser | null> {
  const row = await prisma.apiKey.findUnique({
    where: { keyHash: hashKey(key) },
    select: {
      revoked: true,
      revokedAt: true,
      user: {
        select: {
          id: true,
          email: true,
          realName: true,
          isActive: true,
          disabledText: true,
          mfaSecret: true,
        },
      },
    },
  });
  if (!row || row.revoked || row.revokedAt || !row.user.isActive || row.user.disabledText)
    return null;
  // API keys are the noninteractive path: they remain usable for MFA-enabled users,
  // but a group MFA policy is never bypassed for a member that has not enrolled.
  if (!row.user.mfaSecret && (await isMfaRequiredByPolicy(row.user.id))) return null;
  return { id: row.user.id, email: row.user.email, realName: row.user.realName };
}

export async function createApiKey(
  userId: number,
  input: unknown,
): Promise<{ id: number; name: string; description?: string | null; key: string }> {
  const { name, description } = createApiKeySchema.parse(input);
  const key = hex();
  const row = await prisma.apiKey.create({
    data: { userId, name, description: description ?? null, keyHash: hashKey(key) },
    select: { id: true, name: true },
  });
  // Preserve the pre-5.2 response shape when no description was supplied.
  return { id: row.id, name: row.name, ...(description !== undefined ? { description } : {}), key };
}

/** Lists the caller's API keys: metadata only — never the key or its hash. */
export async function listApiKeys(
  userId: number,
): Promise<Array<{ id: number; name: string; description: string | null; revoked: boolean }>> {
  return prisma.apiKey.findMany({
    where: { userId },
    select: { id: true, name: true, description: true, revoked: true },
    orderBy: { id: 'asc' },
  });
}

/** Revokes an API key by its plaintext value (XML-RPC `User.logout` token). */
export async function revokeApiKeyByValue(key: string): Promise<void> {
  await prisma.apiKey.updateMany({
    where: { keyHash: hashKey(key), revoked: false, revokedAt: null },
    data: { revoked: true, revokedAt: new Date() },
  });
}

export async function revokeApiKey(userId: number, id: number): Promise<void> {
  const row = await prisma.apiKey.findFirst({ where: { id, userId } });
  if (!row) throw new NotFoundError('api key not found');
  if (!row.revokedAt && !row.revoked) {
    await prisma.apiKey.update({ where: { id }, data: { revoked: true, revokedAt: new Date() } });
  }
}

/**
 * Mail body for a single-use token: the bare token while `urlbase` is unset
 * (clients extract it), else an absolute link under `urlbase`.
 */
async function tokenMailBody(path: string, token: string): Promise<string> {
  const { urlbase } = await getSystemParameterValues(['urlbase']);
  const base = urlbase.trim().replace(/\/+$/, '');
  return base ? `${base}/${path}?token=${token}` : token;
}

/** Sends a simple transactional mail through the configured transport. */
async function sendAccountMail(to: string, subject: string, text: string): Promise<void> {
  // Resolved lazily so a per-file transport mock applies even when this module is cached.
  const { getTransport } = await import('../notifications/transport');
  await getTransport().sendMail({ to, subject, text });
}

/** Admin-only unlock of a login-lockout: clears the failure counter and lock. */
export async function unlockAccount(actorId: number, input: unknown): Promise<void> {
  await requireAdmin(actorId);
  const { email } = unlockSchema.parse(input);
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) throw new NotFoundError('user not found');
  await prisma.user.update({
    where: { id: user.id },
    data: { loginFailureCount: 0, lockedUntil: null },
  });
}

/**
 * Starts an email change: re-verifies the password, stores a single-use token
 * (hashed) for the NEW address and mails the plaintext token there only. The
 * account email is unchanged until /auth/email/confirm.
 */
export async function requestEmailChange(actor: AuthUser, input: unknown): Promise<void> {
  const { password, newEmail } = emailChangeSchema.parse(input);
  const user = await prisma.user.findUnique({
    where: { id: actor.id },
    select: { id: true, email: true, passwordHash: true },
  });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new UnauthorizedError('invalid credentials');
  }
  const existing = await prisma.user.findUnique({
    where: { email: newEmail },
    select: { id: true },
  });
  if (existing) throw new ConflictError('email already registered');
  const reserved = await prisma.previousUserEmail.findUnique({
    where: { email: newEmail },
    select: { id: true },
  });
  if (reserved) throw new ConflictError('email already registered');

  const token = hex();
  await prisma.emailChangeToken.create({
    data: {
      token: hashKey(token),
      userId: user.id,
      newEmail,
      expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
    },
  });
  await sendAccountMail(
    newEmail,
    'Confirm your email change',
    await tokenMailBody('confirm-email', token),
  );
}

/**
 * Rewrites every email-keyed reference to the account from `from` to `to`,
 * inside the caller's transaction: history and visibility move with the person.
 */
async function migrateEmailReferences(
  tx: Pick<
    typeof prisma,
    | 'bug'
    | 'bugCc'
    | 'bugComment'
    | 'bugActivity'
    | 'attachment'
    | 'bugVote'
    | 'whineRecipient'
    | 'flag'
    | 'componentCc'
    | 'component'
    | 'session'
  >,
  from: string,
  to: string,
): Promise<void> {
  await tx.bug.updateMany({ where: { reporterEmail: from }, data: { reporterEmail: to } });
  await tx.bug.updateMany({ where: { assigneeEmail: from }, data: { assigneeEmail: to } });
  await tx.bug.updateMany({ where: { qaContactEmail: from }, data: { qaContactEmail: to } });
  // Impersonation audit trails move with the identity too: the admin's email
  // is recorded on every history row and session they impersonated through.
  await tx.bugActivity.updateMany({
    where: { impersonatedBy: from },
    data: { impersonatedBy: to },
  });
  await tx.session.updateMany({ where: { impersonatedBy: from }, data: { impersonatedBy: to } });
  // Merge duplicate CCs first: a bug CC'd on both addresses keeps a single row
  // for the new one, so rewriting the rest cannot collide on unique(bugId, email).
  await tx.bugCc.deleteMany({
    where: { email: from, bug: { ccs: { some: { email: to } } } },
  });
  await tx.bugCc.updateMany({ where: { email: from }, data: { email: to } });
  await tx.bugComment.updateMany({ where: { authorEmail: from }, data: { authorEmail: to } });
  await tx.bugActivity.updateMany({ where: { actorEmail: from }, data: { actorEmail: to } });
  await tx.attachment.updateMany({ where: { authorEmail: from }, data: { authorEmail: to } });
  await tx.bugVote.updateMany({ where: { email: from }, data: { email: to } });
  await tx.whineRecipient.updateMany({ where: { email: from }, data: { email: to } });
  await tx.flag.updateMany({ where: { setterEmail: from }, data: { setterEmail: to } });
  await tx.flag.updateMany({ where: { requesteeEmail: from }, data: { requesteeEmail: to } });
  await tx.componentCc.updateMany({ where: { email: from }, data: { email: to } });
  await tx.component.updateMany({
    where: { defaultAssignee: from },
    data: { defaultAssignee: to },
  });
}

/**
 * Confirms an email change with the mailed token; single-use. An email change
 * is an identity migration: the account moves to the new address and every
 * email-keyed reference moves with it, atomically, while the old address is
 * reserved (PreviousUserEmail) so no other account may ever claim it.
 */
export async function confirmEmailChange(token: string): Promise<void> {
  const row = await prisma.emailChangeToken.findUnique({ where: { token: hashKey(token) } });
  if (!row || row.usedAt || row.expiresAt.getTime() <= Date.now()) {
    throw new ValidationError(INVALID_RECOVERY_TOKEN);
  }
  try {
    await prisma.$transaction(async (tx) => {
      // The usedAt filter makes concurrent confirmations single-use.
      const claimed = await tx.emailChangeToken.updateMany({
        where: { id: row.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (claimed.count === 0) throw new ValidationError(INVALID_RECOVERY_TOKEN);
      const user = await tx.user.findUniqueOrThrow({
        where: { id: row.userId },
        select: { email: true },
      });
      await migrateEmailReferences(tx, user.email, row.newEmail);
      await tx.user.update({ where: { id: row.userId }, data: { email: row.newEmail } });
      // Reserve the retired address under this account: registration and any
      // other account's email change must reject it (409).
      await tx.previousUserEmail.deleteMany({ where: { email: user.email } });
      await tx.previousUserEmail.create({
        data: { email: user.email, userId: row.userId },
      });
    });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('email already registered');
    throw err;
  }
}

/**
 * Forgotten password: always reports acceptance (no account enumeration) and
 * mails a single-use reset token only for a known, usable account.
 */
export async function forgotPassword(input: unknown): Promise<void> {
  const { email } = forgotPasswordSchema.parse(input);
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, isActive: true, disabledText: true },
  });
  if (!user || !user.isActive || user.disabledText) return;
  const token = hex();
  await prisma.passwordResetToken.create({
    data: {
      token: hashKey(token),
      userId: user.id,
      expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
    },
  });
  await sendAccountMail(email, 'Reset your password', await tokenMailBody('reset-password', token));
}

/** Resets a password with a mailed token; single-use, revokes existing sessions. */
export async function resetPassword(input: unknown): Promise<void> {
  const { token, password } = resetPasswordSchema.parse(input);
  const row = await prisma.passwordResetToken.findUnique({ where: { token: hashKey(token) } });
  if (!row || row.usedAt || row.expiresAt.getTime() <= Date.now()) {
    throw new ValidationError(INVALID_RECOVERY_TOKEN);
  }
  const passwordHash = await bcrypt.hash(password, bcryptRounds());
  await prisma.$transaction(async (tx) => {
    const claimed = await tx.passwordResetToken.updateMany({
      where: { id: row.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count === 0) throw new ValidationError(INVALID_RECOVERY_TOKEN);
    await tx.user.update({ where: { id: row.userId }, data: { passwordHash } });
    await tx.session.deleteMany({ where: { userId: row.userId } });
  });
}
