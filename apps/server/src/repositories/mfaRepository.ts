import { createHash, randomBytes, randomInt } from 'node:crypto';
import type { AuthUser } from './authRepository';
import { prisma } from '../db';
import { NotFoundError, UnauthorizedError, ValidationError } from '../errors';
import { generateTotpSecret, otpauthUrl, verifyTotp, verifyTotpStep } from '../auth/totp';

/** Login challenges and recovery codes live 10 minutes and 7 days respectively. */
const CHALLENGE_TTL_MS = 10 * 60_000;
const SESSION_TTL_MS = 7 * 24 * 3_600_000;
const RECOVERY_CODE_COUNT = 8;
const RECOVERY_CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/** Failed code attempts after which an MFA challenge is permanently dead. */
const MFA_MAX_FAILED_ATTEMPTS = 5;
/** How long a per-user MFA lock refuses new challenges after too many failures. */
const MFA_LOCKOUT_MS = 15 * 60_000;
/** Password reauthentication window for starting enrollment on an existing session. */
const ENROLLMENT_REAUTH_MS = 15 * 60_000;

const hex = () => randomBytes(32).toString('hex');
/** SHA-256 for high-entropy tokens/codes: deterministic so lookups can be indexed, and irreversible on disk. */
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

/** A Prisma interactive-transaction client (same query surface as `prisma`). */
type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/** True when the user's per-user MFA lock currently refuses verification attempts. */
const activelyLocked = (lockedUntil: Date | null) =>
  lockedUntil !== null && lockedUntil.getTime() > Date.now();

/** Row filter matching a user row only while no active per-user MFA lock is held. */
const lockFilter = () => ({
  OR: [{ mfaLockedUntil: null }, { mfaLockedUntil: { lte: new Date() } }],
});

/** Generates 8 single-use recovery codes in the XXXX-XXXX format. */
export async function generateRecoveryCodes(): Promise<string[]> {
  const codes = new Set<string>();
  while (codes.size < RECOVERY_CODE_COUNT) {
    const part = () =>
      Array.from(
        { length: 4 },
        () => RECOVERY_CODE_ALPHABET[randomInt(RECOVERY_CODE_ALPHABET.length)],
      ).join('');
    codes.add(`${part()}-${part()}`);
  }
  return [...codes];
}

/** True when the user belongs to at least one group whose policy requires MFA. */
export async function isMfaRequiredByPolicy(userId: number): Promise<boolean> {
  const group = await prisma.group.findFirst({
    where: { requireMfa: true, members: { some: { userId } } },
    select: { id: true },
  });
  return group !== null;
}

/** Creates a single-use, hashed login challenge; returns the plaintext token. */
async function createMfaChallenge(userId: number): Promise<string> {
  const token = hex();
  await prisma.mfaChallenge.create({
    data: { token: sha256(token), userId, expiresAt: new Date(Date.now() + CHALLENGE_TTL_MS) },
  });
  return token;
}

/** Resolves a still-valid challenge to its user id (without consuming it). */
async function loadChallenge(mfaToken: string): Promise<{ userId: number }> {
  const challenge = await prisma.mfaChallenge.findUnique({ where: { token: sha256(mfaToken) } });
  if (
    !challenge ||
    challenge.usedAt ||
    challenge.expiresAt.getTime() <= Date.now() ||
    // A challenge that exhausted its own failed-attempt budget is permanently
    // dead, independent of the per-user lock: it must not verify anything.
    challenge.failedAttempts >= MFA_MAX_FAILED_ATTEMPTS
  ) {
    throw new UnauthorizedError('invalid or expired mfa token');
  }
  return { userId: challenge.userId };
}

interface SessionResult {
  user: AuthUser;
  session: { id: string; expiresAt: Date };
}

/** Loads a challenge's user (active, unexpired) or throws 401. */
async function challengeUser(userId: number): Promise<AuthUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, realName: true, isActive: true, disabledText: true },
  });
  if (!user || !user.isActive || user.disabledText)
    throw new UnauthorizedError('invalid or expired mfa token');
  return { id: user.id, email: user.email, realName: user.realName };
}

/** Creates the session row for a completed MFA login step. */
async function createSession(tx: Tx, user: AuthUser): Promise<SessionResult> {
  const session = { id: hex(), expiresAt: new Date(Date.now() + SESSION_TTL_MS) };
  await tx.session.create({ data: { ...session, userId: user.id } });
  return { user, session };
}

/** Starts TOTP enrollment: stores a pending secret and returns it with its otpauth URL. */
export async function startEnrollment(
  userId: number,
  email: string,
): Promise<{ secret: string; otpauthUrl: string }> {
  const secret = await generateTotpSecret();
  await prisma.user.update({ where: { id: userId }, data: { mfaPendingSecret: secret } });
  return { secret, otpauthUrl: otpauthUrl(secret, email) };
}

/**
 * Activates the pending enrollment with a valid TOTP code: promotes the secret to
 * the user's enabled secret and replaces the recovery codes. Returns the plaintext
 * recovery codes (shown exactly once).
 */
export async function activateMfa(userId: number, code: string): Promise<string[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { mfaPendingSecret: true },
  });
  if (!user?.mfaPendingSecret) throw new ValidationError('no pending mfa enrollment');
  const step = await verifyTotpStep(user.mfaPendingSecret, code);
  if (step === null) throw new ValidationError('invalid totp code');

  const recoveryCodes = await generateRecoveryCodes();
  await prisma.$transaction(async (tx) => {
    // The still-pending guard keeps concurrent activations from enabling a stale secret.
    // The accepted timestep is burned immediately so the same code cannot be
    // replayed against the freshly enabled secret at login.
    const promoted = await tx.user.updateMany({
      where: { id: userId, mfaSecret: null },
      data: { mfaSecret: user.mfaPendingSecret, mfaPendingSecret: null, mfaLastUsedStep: step },
    });
    if (promoted.count === 0) throw new ValidationError('no pending mfa enrollment');
    // Sessions created before MFA existed were never MFA-authenticated and
    // must not outlive the enrollment they predate.
    await tx.session.deleteMany({ where: { userId } });
    // Fresh activation replaces any previous recovery codes.
    await tx.mfaRecoveryCode.deleteMany({ where: { userId } });
    await tx.mfaRecoveryCode.createMany({
      data: recoveryCodes.map((code) => ({ userId, codeHash: sha256(code) })),
    });
  });
  return recoveryCodes;
}

/** The MFA-required branch of password login: issues a challenge for an enrolled user. */
export async function requireMfaChallenge(userId: number): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { mfaLockedUntil: true },
  });
  if (user?.mfaLockedUntil && user.mfaLockedUntil.getTime() > Date.now()) {
    // A locked account gets the same generic failure as a wrong password: the
    // lock is durable in the database, so no fresh challenge can be minted.
    throw new UnauthorizedError('invalid credentials');
  }
  return createMfaChallenge(userId);
}

/**
 * Reserves a failed TOTP/recovery attempt against the per-user counter in the
 * database, atomically: an expired lock resets the failure history, the
 * reservation is a conditional increment that no-ops while a lock is active,
 * and the attempt that reaches the limit locks the account, burns every
 * outstanding challenge and terminates all sessions in the same transaction.
 * The counter survives restarts and fresh challenges. Returns false when the
 * attempt is refused: an active lock, or the reservation itself tripping it.
 */
async function reserveMfaAttempt(userId: number, mfaToken: string): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    // A lock whose window has passed restarts the failure history before this attempt.
    await tx.user.updateMany({
      where: { id: userId, mfaLockedUntil: { not: null, lte: now } },
      data: { mfaFailureCount: 0, mfaLockedUntil: null },
    });
    // Reserve the attempt only while no active lock refuses it: a locked account
    // rejects the attempt without spending another failure slot.
    const reserved = await tx.user.updateMany({
      where: { id: userId, ...lockFilter() },
      data: { mfaFailureCount: { increment: 1 } },
    });
    if (reserved.count === 0) return false;
    // The challenge's own failure counter is persisted atomically alongside the
    // per-user one, so restarts and fresh challenges never reset the attempt history.
    await tx.mfaChallenge.updateMany({
      where: { token: sha256(mfaToken) },
      data: { failedAttempts: { increment: 1 } },
    });
    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { mfaFailureCount: true },
    });
    if (user.mfaFailureCount < MFA_MAX_FAILED_ATTEMPTS) return true;
    // The limit is reached: lock the user, burn every still-outstanding
    // challenge (a lock must not leave usable challenges behind) and kill all
    // sessions — failure and lock writes are one transaction, so a partial
    // write can never leak through. The attempt that tripped the lock loses too.
    await tx.user.update({
      where: { id: userId },
      data: { mfaLockedUntil: new Date(now.getTime() + MFA_LOCKOUT_MS) },
    });
    await tx.mfaChallenge.updateMany({ where: { userId, usedAt: null }, data: { usedAt: now } });
    await tx.session.deleteMany({ where: { userId } });
    return false;
  });
}

/** Completes an MFA login with a TOTP code; the challenge and code are both single-use. */
export async function verifyMfaChallenge(mfaToken: string, code: string): Promise<SessionResult> {
  const { userId } = await loadChallenge(mfaToken);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { mfaSecret: true },
  });
  const secret = user?.mfaSecret ?? null;
  const step = secret ? await verifyTotpStep(secret, code) : null;
  if (step === null) {
    // A wrong code is reserved atomically before it is rejected: whether or not
    // the reservation itself trips the lock, the attempt is refused.
    await reserveMfaAttempt(userId, mfaToken);
    // Unreachable: the wrong code is always rejected below.
    throw new UnauthorizedError('invalid mfa code');
  }
  // A correct code completes only when it wins the race for the user row: the
  // claim below is conditional on no active lock, so a concurrent failure burst
  // that trips the lock first rejects this attempt and rolls everything back.
  return prisma.$transaction(async (tx) => {
    // Re-validate under the transaction: reject whenever the per-user lock is
    // active, and confirm the account is still usable for a session.
    const current = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { mfaLockedUntil: true, isActive: true, disabledText: true },
    });
    if (activelyLocked(current.mfaLockedUntil) || !current.isActive || current.disabledText) {
      throw new UnauthorizedError('invalid or expired mfa token');
    }
    // Replay protection: the accepted timestep is claimed atomically on the user
    // row, so the same code never verifies twice even across concurrent challenges
    // or separate server instances. Claiming also resets the failure counter and
    // clears an expired lock.
    const claimed = await tx.user.updateMany({
      where: {
        id: userId,
        AND: [lockFilter(), { OR: [{ mfaLastUsedStep: null }, { mfaLastUsedStep: { lt: step } }] }],
      },
      data: { mfaLastUsedStep: step, mfaFailureCount: 0, mfaLockedUntil: null },
    });
    if (claimed.count === 0) throw new UnauthorizedError('invalid mfa code');
    // The challenge is consumed in the same transaction as the claim: a lock
    // tripped concurrently cannot leave a half-completed login behind.
    const used = await tx.mfaChallenge.updateMany({
      where: { token: sha256(mfaToken), usedAt: null },
      data: { usedAt: new Date() },
    });
    if (used.count === 0) throw new UnauthorizedError('invalid or expired mfa token');
    return createSession(tx, await challengeUser(userId));
  });
}

/** Completes an MFA login with a single-use recovery code. */
export async function redeemRecoveryCode(mfaToken: string, code: string): Promise<SessionResult> {
  const { userId } = await loadChallenge(mfaToken);
  // A valid code is not a failure: it is identified before any attempt is
  // reserved (mirroring verifyMfaChallenge, which only reserves wrong codes),
  // so a correct recovery code after four failures still completes and resets
  // the failure state instead of its own reservation tripping the lock. The
  // claim below stays conditional on no active lock, so a concurrent failure
  // burst that locks first still rejects this attempt.
  const validCode = await prisma.mfaRecoveryCode.findFirst({
    where: { userId, codeHash: sha256(code), usedAt: null },
    select: { id: true },
  });
  let reserved = false;
  if (validCode === null) {
    if (!(await reserveMfaAttempt(userId, mfaToken)))
      throw new UnauthorizedError('invalid mfa code');
    reserved = true;
  }
  // Single-use redemption: the code claim, challenge consumption, counter reset
  // and session creation are one transaction, and any failed step THROWS, so a
  // rejected claim rolls the whole transaction back — the failure counters are
  // reset only once a code is actually claimed, never by a failed claim. A
  // consumed code always mints exactly one session.
  try {
    return await prisma.$transaction(async (tx) => {
      // The user row is claimed first — the same row order as the failure
      // reservation — so a concurrent wrong attempt serializes against this
      // redemption instead of deadlocking. The reset is conditional on no active
      // lock and also clears an expired one, mirroring the reservation path.
      const released = await tx.user.updateMany({
        where: { id: userId, ...lockFilter() },
        data: { mfaFailureCount: 0, mfaLockedUntil: null },
      });
      if (released.count === 0) throw new UnauthorizedError('invalid mfa code');
      const claimed = await tx.mfaRecoveryCode.updateMany({
        where: { userId, codeHash: sha256(code), usedAt: null },
        data: { usedAt: new Date() },
      });
      if (claimed.count === 0) throw new UnauthorizedError('invalid mfa code');
      const used = await tx.mfaChallenge.updateMany({
        where: { token: sha256(mfaToken), usedAt: null },
        data: { usedAt: new Date() },
      });
      if (used.count === 0) throw new UnauthorizedError('invalid or expired mfa token');
      return createSession(tx, await challengeUser(userId));
    });
  } catch (err) {
    // The claim failed (unknown or already-used code, dead or consumed
    // challenge, or a lock that arrived mid-transaction) and rolled back: a
    // failed claim is still a failed attempt, so it counts against the
    // per-user counter and the challenge like any other failure — the winner
    // of a concurrent single-use race reset the counters, the loser's failure
    // re-increments them instead of vanishing.
    if (!reserved) await reserveMfaAttempt(userId, mfaToken);
    if (err instanceof UnauthorizedError) throw err;
    throw new UnauthorizedError('invalid mfa code');
  }
}

/**
 * Resolves the actor for enrollment/activation routes: an authenticated session or a
 * policy-guided login challenge (a member of an MFA-required group that has not enrolled yet).
 * Returns null when neither credential is present or usable.
 */
export async function resolveEnrollmentActor(
  sessionId: string | undefined,
  mfaToken: string | undefined,
): Promise<AuthUser | null> {
  if (sessionId) {
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      select: {
        createdAt: true,
        expiresAt: true,
        user: {
          select: { id: true, email: true, realName: true, isActive: true, disabledText: true },
        },
      },
    });
    if (
      session &&
      session.expiresAt.getTime() > Date.now() &&
      // Enrollment is a sensitive change: the session must be recent enough to
      // count as password reauthentication, not merely logged in.
      session.createdAt.getTime() > Date.now() - ENROLLMENT_REAUTH_MS &&
      session.user.isActive &&
      !session.user.disabledText
    ) {
      return { id: session.user.id, email: session.user.email, realName: session.user.realName };
    }
    // A stale/unknown sid must not shadow a valid mfaToken: fall through.
  }
  if (!mfaToken) return null;
  const { userId } = await loadChallenge(mfaToken);
  return challengeUser(userId);
}

/** The user's current MFA status for the profile UI. */
export async function getMfaStatus(
  userId: number,
): Promise<{ enrolled: boolean; pending: boolean }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { mfaSecret: true, mfaPendingSecret: true },
  });
  if (!user) throw new NotFoundError('user not found');
  return { enrolled: user.mfaSecret !== null, pending: user.mfaPendingSecret !== null };
}
