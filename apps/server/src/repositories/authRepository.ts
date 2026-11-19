import { createHash, randomBytes } from 'node:crypto';
import {
  createApiKeySchema,
  loginSchema,
  registerSchema,
} from '@typezilla/shared';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { prisma } from '../db';
import { ConflictError, NotFoundError, UnauthorizedError, ValidationError } from '../errors';
import { requireAdmin } from '../routes/adminGuard';
import { prismaCode } from './prismaErrors';

const DEFAULT_BCRYPT_ROUNDS = 10;
/** Read per call so tests can lower the cost via BCRYPT_ROUNDS. */
const bcryptRounds = () => Number(process.env.BCRYPT_ROUNDS) || DEFAULT_BCRYPT_ROUNDS;
const ACTIVATION_TTL_MS = 24 * 3_600_000;
const SESSION_TTL_MS = 7 * 24 * 3_600_000;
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
const impersonateSchema = z.object({ email: z.email() });

/** User.authProvider values: explicit account provenance. */
export const AUTH_PROVIDER_LOCAL = 'local';
export const AUTH_PROVIDER_LDAP = 'ldap';

export interface AuthUser {
  id: number;
  email: string;
  /** Acting admin's email when this user is being impersonated; absent otherwise. */
  impersonatedBy?: string;
}

const hex = () => randomBytes(32).toString('hex');
/**
 * SHA-256 rather than bcrypt (deviates from the M2 brief): keys are 256-bit random tokens, so
 * brute force is infeasible without a slow hash, and a deterministic hash allows indexed lookup.
 */
const hashKey = (key: string) => createHash('sha256').update(key).digest('hex');

export async function registerUser(input: unknown): Promise<{ userId: number; activationToken: string }> {
  const { email, password } = registerSchema.parse(input);
  const passwordHash = await bcrypt.hash(password, bcryptRounds());
  const activationToken = hex();
  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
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
    select: { id: true, email: true, isActive: true, passwordHash: true },
  });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !user.isActive || !matches) throw new UnauthorizedError('invalid credentials');

  const session = { id: hex(), expiresAt: new Date(Date.now() + SESSION_TTL_MS) };
  await prisma.session.create({ data: { ...session, userId: user.id } });
  return { user: { id: user.id, email: user.email }, session };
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
    select: { id: true, email: true },
  });
  if (!user) throw new NotFoundError('user not found');
  const session = { id: hex(), expiresAt: new Date(Date.now() + SESSION_TTL_MS) };
  await prisma.session.create({
    data: { ...session, userId: user.id, impersonatedBy: actor.email, actorSessionId: actorSessionId ?? null },
  });
  return { user: { id: user.id, email: user.email }, session };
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
  if (!actorSession || actorSession.expiresAt.getTime() <= Date.now() || !actorSession.user.isActive) {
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
      user: { select: { id: true, email: true, isActive: true } },
    },
  });
  if (!session || session.expiresAt.getTime() <= Date.now() || !session.user.isActive) return null;
  return {
    id: session.user.id,
    email: session.user.email,
    ...(session.impersonatedBy ? { impersonatedBy: session.impersonatedBy } : {}),
  };
}

export async function resolveApiKeyUser(key: string): Promise<AuthUser | null> {
  const row = await prisma.apiKey.findUnique({
    where: { keyHash: hashKey(key) },
    select: { revokedAt: true, user: { select: { id: true, email: true, isActive: true } } },
  });
  if (!row || row.revokedAt || !row.user.isActive) return null;
  return { id: row.user.id, email: row.user.email };
}

export async function createApiKey(
  userId: number,
  input: unknown,
): Promise<{ id: number; name: string; key: string }> {
  const { name } = createApiKeySchema.parse(input);
  const key = hex();
  const row = await prisma.apiKey.create({
    data: { userId, name, keyHash: hashKey(key) },
    select: { id: true, name: true },
  });
  return { id: row.id, name: row.name, key };
}

export async function revokeApiKey(userId: number, id: number): Promise<void> {
  const row = await prisma.apiKey.findFirst({ where: { id, userId } });
  if (!row) throw new NotFoundError('api key not found');
  if (!row.revokedAt) {
    await prisma.apiKey.update({ where: { id }, data: { revokedAt: new Date() } });
  }
}
