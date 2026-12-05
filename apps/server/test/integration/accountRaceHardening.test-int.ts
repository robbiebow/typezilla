import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { createTaxonomy, createUser, insertBug, loginAs } from '../helpers/fixtures';

/**
 * M1 gate2 tester G (red step): account-level race hardening.
 *
 * Contract for the builder (`src/repositories/authRepository.ts`):
 *
 * 1. Lockout accounting must be atomic (a single conditional
 *    increment-and-lock on the row, not a client-side read-modify-write):
 *       - below the threshold, concurrent wrong-password attempts must all be
 *         counted (no lost increments),
 *       - once concurrent failures reach LOGIN_MAX_FAILURES the account is
 *         locked, and no burst of parallel guesses — however far above the
 *         threshold — can slip past the lock or create a session.
 *
 * 2. Email change (`confirmEmailChange` / `migrateEmailReferences`) is a full
 *    identity migration that also covers impersonation audit trails and
 *    duplicate CC rows:
 *       - BugActivity.impersonatedBy and Session.impersonatedBy are rewritten
 *         to the new email,
 *       - a bug CC'd on both the old and the new address ends with a single
 *         merged row: the unique(bugId, email) constraint is satisfied by
 *         merging, not by leaking P2002 to the caller, and no duplicate or
 *         old-email row remains.
 *
 * RED state: `login` counts failures with a read-modify-write (concurrent
 * attempts all read the same counter and lose increments), and
 * `migrateEmailReferences` neither touches the impersonatedBy columns nor
 * merges CC rows (a bug CC'd on both addresses trips P2002). The failures
 * below ARE the specified missing behavior; no workaround is attempted.
 */

// Fixed time so lockout windows and token expiries are deterministic. Only
// Date is faked so MySQL/Prisma sockets and timers keep working.
const T0 = Date.UTC(2026, 0, 15, 12, 0, 0);
const HEX64 = /^[0-9a-f]{64}$/;
const LOCK_FAILURES = 3;
const LOCK_MINUTES = 30;

const OLD = 'racer@x.io';
const NEW = 'settled@x.io';

let app: ReturnType<typeof buildApp>;
const originalMax = process.env.LOGIN_MAX_FAILURES;
const originalMinutes = process.env.LOGIN_LOCKOUT_MINUTES;

beforeEach(() => {
  vi.useFakeTimers({ now: T0, toFake: ['Date'] });
  process.env.LOGIN_MAX_FAILURES = String(LOCK_FAILURES);
  process.env.LOGIN_LOCKOUT_MINUTES = String(LOCK_MINUTES);
  clearSentMails();
  app = buildApp();
});

afterEach(async () => {
  await app.close();
  vi.useRealTimers();
  if (originalMax === undefined) delete process.env.LOGIN_MAX_FAILURES;
  else process.env.LOGIN_MAX_FAILURES = originalMax;
  if (originalMinutes === undefined) delete process.env.LOGIN_LOCKOUT_MINUTES;
  else process.env.LOGIN_LOCKOUT_MINUTES = originalMinutes;
});

const post = (url: string, payload?: object, cookie?: string) =>
  app.inject({ method: 'POST', url, payload, headers: cookie ? { cookie } : {} });

/** Requests and confirms an email change for `user` via the public routes. */
async function changeEmail(user: { email: string; password: string }, to: string) {
  const cookie = await loginAs(app, user);
  const request = await post(
    '/auth/email/change',
    { password: user.password, newEmail: to },
    cookie,
  );
  expect(request.statusCode).toBe(202);
  const mail = getSentMails().find((m) => String(m.to) === to);
  const token = `${mail?.text ?? ''}${mail?.html ?? ''}`.match(HEX64)?.[0];
  if (!token) throw new Error(`no confirmation token mailed to ${to}`);
  return post('/auth/email/confirm', { token });
}

describe('concurrent wrong-password attempts vs the lockout threshold', () => {
  it('counts every concurrent failure below the threshold (no lost increments)', async () => {
    const user = await createUser();
    const wrong = () => post('/auth/login', { email: user.email, password: 'not-the-password' });

    // LOCK_FAILURES - 1 concurrent wrong passwords: below the threshold.
    const attempts = await Promise.all(Array.from({ length: LOCK_FAILURES - 1 }, wrong));

    for (const res of attempts) expect(res.statusCode).toBe(401);
    // Direct DB assertion: both increments persisted — a lost update would
    // leave the counter below the number of attempts that actually failed.
    const row = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { loginFailureCount: true, lockedUntil: true },
    });
    expect(row.loginFailureCount).toBe(LOCK_FAILURES - 1);
    expect(row.lockedUntil).toBeNull();
  });

  it('locks the account when concurrent failures reach the threshold', async () => {
    const user = await createUser();
    const wrong = () => post('/auth/login', { email: user.email, password: 'not-the-password' });

    // Exactly the threshold, all in flight at once: a read-modify-write
    // counter loses increments here and the account never locks.
    const attempts = await Promise.all(Array.from({ length: LOCK_FAILURES }, wrong));

    for (const res of attempts) expect(res.statusCode).toBe(401);
    const row = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { loginFailureCount: true, lockedUntil: true },
    });
    expect(row.lockedUntil).not.toBeNull();
    expect(row.lockedUntil!.getTime()).toBeGreaterThan(T0);
    // No parallel guess produced a session.
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });

  it('a burst far above the threshold still locks the account without extending the window', async () => {
    const user = await createUser();
    const wrong = () => post('/auth/login', { email: user.email, password: 'not-the-password' });

    const attempts = await Promise.all(Array.from({ length: LOCK_FAILURES * 3 }, wrong));

    for (const res of attempts) expect(res.statusCode).toBe(401);
    const row = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { lockedUntil: true },
    });
    expect(row.lockedUntil).not.toBeNull();
    // Locked at the threshold: no later concurrent attempt pushed the lock
    // past one full lockout window.
    expect(row.lockedUntil!.getTime()).toBeLessThanOrEqual(T0 + LOCK_MINUTES * 60_000);
    expect(await prisma.session.count({ where: { userId: user.id } })).toBe(0);
  });
});

describe('email change — impersonation trails and CC merge', () => {
  it('rewrites BugActivity.impersonatedBy to the new email', async () => {
    const user = await createUser({ email: OLD });
    const taxonomy = await createTaxonomy('race-act');
    const bug = await insertBug(taxonomy, { reporterEmail: OLD });
    // Two audit rows: one impersonated by the migrating admin, one by someone else.
    await prisma.bugActivity.create({
      data: {
        bugId: bug.id,
        actorEmail: 'admin@x.io',
        field: 'status',
        oldValue: null,
        newValue: 'NEW',
        impersonatedBy: OLD,
      },
    });
    await prisma.bugActivity.create({
      data: {
        bugId: bug.id,
        actorEmail: 'other-admin@x.io',
        field: 'status',
        oldValue: null,
        newValue: 'CONFIRMED',
        impersonatedBy: 'someone-else@x.io',
      },
    });

    const res = await changeEmail(user, NEW);
    expect(res.statusCode).toBe(200);

    const rows = await prisma.bugActivity.findMany({
      where: { bugId: bug.id },
      select: { impersonatedBy: true },
    });
    expect(rows.map((r) => r.impersonatedBy).sort()).toEqual([NEW, 'someone-else@x.io'].sort());
    expect(await prisma.bugActivity.count({ where: { impersonatedBy: OLD } })).toBe(0);
  });

  it('rewrites Session.impersonatedBy on every session the admin impersonated', async () => {
    const user = await createUser({ email: OLD });
    const other = await createUser();
    // The migrating admin impersonated `other`; a second, unrelated session stays as-is.
    await prisma.session.create({
      data: {
        id: 'race-sess-1',
        userId: other.id,
        expiresAt: new Date(T0 + 60_000),
        impersonatedBy: OLD,
      },
    });
    await prisma.session.create({
      data: {
        id: 'race-sess-2',
        userId: user.id,
        expiresAt: new Date(T0 + 60_000),
        impersonatedBy: 'someone-else@x.io',
      },
    });

    const res = await changeEmail(user, NEW);
    expect(res.statusCode).toBe(200);

    expect(
      (await prisma.session.findUniqueOrThrow({ where: { id: 'race-sess-1' } })).impersonatedBy,
    ).toBe(NEW);
    expect(
      (await prisma.session.findUniqueOrThrow({ where: { id: 'race-sess-2' } })).impersonatedBy,
    ).toBe('someone-else@x.io');
    expect(await prisma.session.count({ where: { impersonatedBy: OLD } })).toBe(0);
  });

  it('merges duplicate old/new CC rows into one, without P2002 or residual duplicates', async () => {
    const user = await createUser({ email: OLD });
    const taxonomy = await createTaxonomy('race-cc');
    const bug = await insertBug(taxonomy, { reporterEmail: OLD });
    // The bug is CC'd on both the old and the new address: rewriting the old
    // row naively collides with the new one on unique(bugId, email).
    await prisma.bugCc.create({ data: { bugId: bug.id, email: OLD } });
    await prisma.bugCc.create({ data: { bugId: bug.id, email: NEW } });
    await prisma.bugCc.create({ data: { bugId: bug.id, email: 'keep@x.io' } });

    const res = await changeEmail(user, NEW);

    // The confirm must succeed by merging, not by surfacing the unique
    // violation as a 409/500.
    expect(res.statusCode).toBe(200);
    const cc = await prisma.bugCc.findMany({ where: { bugId: bug.id }, select: { email: true } });
    expect(cc.map((c) => c.email).sort()).toEqual(['keep@x.io', NEW].sort());
    expect(await prisma.bugCc.count({ where: { bugId: bug.id } })).toBe(2);
  });
});
