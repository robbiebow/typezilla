import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';

/**
 * Unit tests for the impersonation API (pv1 follow-up).
 *
 * The specified design (these tests are the spec):
 * - POST /auth/impersonate with body { email } starts an impersonation session.
 *   It is guarded by requireAuth + requireAdmin (group-based admin detection).
 * - A session row records the actor via an `impersonatedBy` column (the acting
 *   admin's email; identity is email-keyed in this project).
 * - GET /auth/me reports `impersonatedBy` while impersonating.
 * - Bug mutations made while impersonating write BugActivity rows with
 *   actorEmail = the acting admin, labelled as impersonation.
 *
 * Prisma is fully mocked, following auth.login.test.ts.
 */
const db = vi.hoisted(() => {
  const prisma = {
    user: { findUnique: vi.fn(), findFirst: vi.fn(), findMany: vi.fn() },
    session: { create: vi.fn(), findUnique: vi.fn(), deleteMany: vi.fn() },
    group: { findUnique: vi.fn(), findMany: vi.fn(async () => []) },
    groupInheritance: { findMany: vi.fn(async () => []) },
    groupMember: { findMany: vi.fn(), findFirst: vi.fn() },
    productGroupControl: { findMany: vi.fn() },
    // Registry-compatible parameter rows: the site-parameter hook and account
    // policy read the table per request. `debug_group` is blanked so error
    // envelopes keep their exact shape (debug detail is covered by the
    // paramEffects suite); `usestatuswhiteboard` is enabled so whiteboard
    // edits (and their activity rows) are not silently dropped.
    systemParameter: {
      findMany: vi.fn(async () => [{ name: 'debug_group', value: '' }]),
      findUnique: vi.fn(async ({ where }: { where: { name: string } }) =>
        where.name === 'usestatuswhiteboard'
          ? { name: where.name, value: '1' }
          : where.name === 'debug_group'
            ? { name: where.name, value: '' }
            : null,
      ),
    },
    bug: { findUnique: vi.fn(), update: vi.fn() },
    bugActivity: { create: vi.fn() },
    bugKeyword: { findMany: vi.fn() },
    bugCustomValue: { findMany: vi.fn() },
    customField: { findMany: vi.fn() },
    bugVote: { findUnique: vi.fn() },
    watchUser: { findMany: vi.fn() },
    emailPreference: { findMany: vi.fn() },
    $transaction: vi.fn(),
  };
  // $transaction hands the same mocked client to the callback (single-object tx).
  prisma.$transaction = vi.fn((fn: (tx: unknown) => unknown) => fn(prisma));
  return { prisma };
});

vi.mock('../../src/db', () => db);

const ADMIN = { id: 1, email: 'admin@x.io', isActive: true };
const TARGET = { id: 2, email: 'target@x.io', isActive: true };
const ADMIN_GROUP_ID = 10;
const future = () => new Date(Date.now() + 24 * 3_600_000);

/** admin session (no impersonation) */
const adminSession = {
  id: 'adminsidsidsidsidsidsidsidsidsidsidsidsidsidsidsidsidsidsid',
  expiresAt: future(),
  impersonatedBy: null,
  user: ADMIN,
};
/** impersonation session created by the admin for the target */
const impersonationSession = {
  id: 'impsidimpsidimpsidimpsidimpsidimpsidimpsidimpsidimpsidimpsid',
  expiresAt: future(),
  impersonatedBy: ADMIN.email,
  user: TARGET,
};

beforeEach(() => {
  // Group-based admin detection: ADMIN (id 1) is in the admin group, nobody else.
  db.prisma.group.findUnique.mockImplementation(async ({ where }: { where: { name: string } }) =>
    where.name === 'admin' ? { id: ADMIN_GROUP_ID } : null,
  );
  db.prisma.groupMember.findMany.mockImplementation(
    async ({ where }: { where: { userId: number } }) =>
      where.userId === ADMIN.id ? [{ groupId: ADMIN_GROUP_ID }] : [],
  );
  db.prisma.session.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) => {
    if (where.id === adminSession.id) return adminSession;
    if (where.id === impersonationSession.id) return impersonationSession;
    return null;
  });
  db.prisma.user.findUnique.mockImplementation(async ({ where }: { where: { email?: string } }) =>
    where.email === TARGET.email ? TARGET : where.email === ADMIN.email ? ADMIN : null,
  );
  db.prisma.session.create.mockResolvedValue({});
});

afterEach(() => {
  vi.clearAllMocks();
});

async function inject(method: string, url: string, opts: { payload?: object; sid?: string } = {}) {
  const app = buildApp();
  const res = await app.inject({
    method,
    url,
    ...(opts.payload !== undefined && { payload: opts.payload }),
    ...(opts.sid !== undefined && { headers: { cookie: `sid=${opts.sid}` } }),
  });
  await app.close();
  return res;
}

describe('POST /auth/impersonate (unit)', () => {
  it('requires authentication', async () => {
    const res = await inject('POST', '/auth/impersonate', { payload: { email: TARGET.email } });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
  });

  it('rejects a non-admin with a 403 envelope', async () => {
    // A real, active, non-admin session.
    const plebSession = { ...adminSession, user: { id: 3, email: 'pleb@x.io', isActive: true } };
    db.prisma.session.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) =>
      where.id === plebSession.id ? plebSession : null,
    );

    const res = await inject('POST', '/auth/impersonate', {
      payload: { email: TARGET.email },
      sid: plebSession.id,
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: true, code: 403, message: expect.any(String) });
  });

  it('returns 404 with the envelope when the target user does not exist', async () => {
    const res = await inject('POST', '/auth/impersonate', {
      payload: { email: 'ghost@x.io' },
      sid: adminSession.id,
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: true, code: 404, message: expect.any(String) });
    // The target lookup actually happened and no impersonation session was created.
    expect(db.prisma.user.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { email: 'ghost@x.io' } }),
    );
    expect(db.prisma.session.create).not.toHaveBeenCalled();
  });

  it('creates an impersonation session recording actor and target, and sets the sid cookie', async () => {
    const res = await inject('POST', '/auth/impersonate', {
      payload: { email: TARGET.email },
      sid: adminSession.id,
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.user).toEqual({ id: TARGET.id, email: TARGET.email });
    expect(body.impersonatedBy).toBe(ADMIN.email);

    // The session row records the actor (impersonatedBy) and the target (userId).
    expect(db.prisma.session.create).toHaveBeenCalledTimes(1);
    const data = db.prisma.session.create.mock.calls[0][0].data as Record<string, unknown>;
    expect(data.userId).toBe(TARGET.id);
    expect(data.impersonatedBy).toBe(ADMIN.email);
    // Same session shape as login: 64-char hex id, ~7-day TTL.
    expect(String(data.id)).toMatch(/^[0-9a-f]{64}$/);
    expect(new Date(data.expiresAt as string).getTime()).toBeGreaterThan(Date.now());
    expect(new Date(data.expiresAt as string).getTime()).toBeLessThan(
      Date.now() + 7 * 24 * 3_600_000 + 60_000,
    );

    // The new session replaces the admin's sid cookie.
    expect(res.cookies.find((c) => c.name === 'sid')?.value).toBe(data.id);
  });

  it('records the actor session id so stopping can restore the admin session', async () => {
    const res = await inject('POST', '/auth/impersonate', {
      payload: { email: TARGET.email },
      sid: adminSession.id,
    });

    expect(res.statusCode).toBe(200);
    const data = db.prisma.session.create.mock.calls[0][0].data as Record<string, unknown>;
    expect(data.actorSessionId).toBe(adminSession.id);
  });
});

describe('POST /auth/impersonate/stop (unit)', () => {
  /** The impersonation session as stored with the retained actor session reference. */
  const restorableSession = { ...impersonationSession, actorSessionId: adminSession.id };

  const mockSessions = (actorSession: object | null) => {
    db.prisma.session.findUnique.mockImplementation(
      async ({ where }: { where: { id: string } }) => {
        if (where.id === restorableSession.id) return restorableSession;
        if (where.id === adminSession.id) return actorSession;
        return null;
      },
    );
  };

  it('requires authentication', async () => {
    const res = await inject('POST', '/auth/impersonate/stop');

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
  });

  it('rejects a session that is not impersonating with a 401 envelope', async () => {
    const res = await inject('POST', '/auth/impersonate/stop', { sid: adminSession.id });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
    expect(db.prisma.session.deleteMany).not.toHaveBeenCalled();
  });

  it('ends the impersonation and restores the actor session', async () => {
    mockSessions(adminSession);

    const res = await inject('POST', '/auth/impersonate/stop', { sid: restorableSession.id });

    expect(res.statusCode).toBe(200);
    expect(res.json().user).toEqual({ id: ADMIN.id, email: ADMIN.email });
    // The impersonation session is deleted...
    expect(db.prisma.session.deleteMany).toHaveBeenCalledWith({
      where: { id: restorableSession.id },
    });
    // ...and the admin's own session is back in the sid cookie.
    expect(res.cookies.find((c) => c.name === 'sid')?.value).toBe(adminSession.id);
  });

  it('restores admin access: /auth/me with the restored session reports the admin', async () => {
    mockSessions(adminSession);

    const stop = await inject('POST', '/auth/impersonate/stop', { sid: restorableSession.id });
    const restoredSid = stop.cookies.find((c) => c.name === 'sid')?.value;

    const me = await inject('GET', '/auth/me', { sid: restoredSid! });
    expect(me.statusCode).toBe(200);
    const body = me.json();
    expect(body).toMatchObject({ id: ADMIN.id, email: ADMIN.email });
    expect(body.impersonatedBy ?? null).toBeNull();
  });

  it('ends the impersonation with a 401 envelope when the actor session can no longer be restored', async () => {
    mockSessions({ ...adminSession, expiresAt: new Date(Date.now() - 1000) });

    const res = await inject('POST', '/auth/impersonate/stop', { sid: restorableSession.id });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
    // The impersonation always ends, but no session is restored into the cookie.
    expect(db.prisma.session.deleteMany).toHaveBeenCalledWith({
      where: { id: restorableSession.id },
    });
    expect(res.cookies.find((c) => c.name === 'sid')).toBeUndefined();
  });
});

describe('GET /auth/me while impersonating (unit)', () => {
  it('reports the target user plus impersonatedBy', async () => {
    const res = await inject('GET', '/auth/me', { sid: impersonationSession.id });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      id: TARGET.id,
      email: TARGET.email,
      impersonatedBy: ADMIN.email,
      isAdmin: false,
    });
  });

  it('does not report impersonatedBy for a normal session', async () => {
    const res = await inject('GET', '/auth/me', { sid: adminSession.id });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.id).toBe(ADMIN.id);
    expect(body.email).toBe(ADMIN.email);
    expect(body.impersonatedBy ?? null).toBeNull();
  });
});

describe('bug mutations while impersonating (unit)', () => {
  const bugRow = {
    id: 5,
    productId: 1,
    componentId: 1,
    versionId: 1,
    summary: 'a bug',
    status: 'CONFIRMED',
    resolution: null,
    duplicateOfId: null,
    severity: 'normal',
    priority: 'P2',
    hardware: null,
    os: null,
    reporterEmail: 'reporter@x.io',
    assigneeEmail: null,
    qaContactEmail: null,
    alias: null,
    whiteboard: null,
    targetMilestoneId: null,
    deadline: null,
    everconfirmed: true,
    votesTotal: 0,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    // Visibility shape used by the write-side canViewBugRow guard.
    reporterAccessible: true,
    cclistAccessible: true,
    groups: [],
    ccs: [],
  };

  beforeEach(() => {
    db.prisma.bug.findUnique.mockResolvedValue(bugRow);
    db.prisma.bug.update.mockResolvedValue({ ...bugRow, whiteboard: 'audit-note' });
    db.prisma.bugKeyword.findMany.mockResolvedValue([]);
    db.prisma.bugCustomValue.findMany.mockResolvedValue([]);
    db.prisma.customField.findMany.mockResolvedValue([]);
    db.prisma.bugVote.findUnique.mockResolvedValue(null);
    // No product group controls: the target may edit the bug.
    db.prisma.productGroupControl.findMany.mockResolvedValue([]);
  });

  it('writes BugActivity with the actor (admin) email, labelled as impersonation', async () => {
    const res = await inject('PUT', '/rest/bug/5', {
      payload: { whiteboard: 'audit-note' },
      sid: impersonationSession.id,
    });

    expect(res.statusCode).toBe(200);

    expect(db.prisma.bugActivity.create).toHaveBeenCalled();
    const entry = db.prisma.bugActivity.create.mock.calls[0][0].data as Record<string, unknown>;
    // The activity is stamped with the acting admin, not the impersonated target.
    expect(entry.actorEmail).toBe(ADMIN.email);
    expect(entry.bugId).toBe(5);
    expect(entry.field).toBe('whiteboard');
    expect(entry.oldValue).toBeNull();
    expect(entry.newValue).toBe('audit-note');
    // The row is labelled as an impersonated change (marker shape is the
    // implementer's choice, but it must be identifiable as impersonation).
    expect(JSON.stringify(entry)).toMatch(/impersonat/i);
  });
});
