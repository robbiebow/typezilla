import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';

/**
 * Unit tests for the admin user list (GET /admin/users), the impersonation
 * target picker. Admin-only via the repository's `requireAdmin`, HIDDEN from
 * the public OpenAPI document like the other admin UI endpoints.
 *
 * Prisma is fully mocked, following impersonation.test.ts.
 */
const db = vi.hoisted(() => {
  const prisma = {
    user: { findUnique: vi.fn(), findMany: vi.fn() },
    session: { findUnique: vi.fn() },
    group: { findUnique: vi.fn(), findMany: vi.fn(async () => []) },
    groupInheritance: { findMany: vi.fn(async () => []) },
    groupMember: { findMany: vi.fn() },
    // Site-parameter hook (findMany) and permission param effects (findUnique)
    // fall back to registry defaults.
    systemParameter: { findMany: vi.fn(async () => []), findUnique: vi.fn(async () => null) },
  };
  return { prisma };
});

vi.mock('../../src/db', () => db);

const ADMIN = { id: 1, email: 'admin@x.io', isActive: true };
const USER = { id: 2, email: 'user@x.io', isActive: true };
const ADMIN_GROUP_ID = 10;
const future = () => new Date(Date.now() + 24 * 3_600_000);

const adminSession = {
  id: 'adminsidsidsidsidsidsidsidsidsidsidsidsidsidsidsidsidsid',
  expiresAt: future(),
  impersonatedBy: null,
  user: ADMIN,
};
const plebSession = {
  id: 'plebsidsidsidsidsidsidsidsidsidsidsidsidsidsidsidsidsids',
  expiresAt: future(),
  impersonatedBy: null,
  user: USER,
};

beforeEach(() => {
  db.prisma.group.findUnique.mockImplementation(async ({ where }: { where: { name: string } }) =>
    where.name === 'admin' ? { id: ADMIN_GROUP_ID } : null,
  );
  db.prisma.groupMember.findMany.mockImplementation(
    async ({ where }: { where: { userId: number } }) =>
      where.userId === ADMIN.id ? [{ groupId: ADMIN_GROUP_ID }] : [],
  );
  db.prisma.session.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) => {
    if (where.id === adminSession.id) return adminSession;
    if (where.id === plebSession.id) return plebSession;
    return null;
  });
  db.prisma.user.findMany.mockResolvedValue([
    { id: ADMIN.id, email: ADMIN.email },
    { id: USER.id, email: USER.email },
  ]);
});

afterEach(() => {
  vi.clearAllMocks();
});

async function inject(method: string, url: string, opts: { sid?: string } = {}) {
  const app = buildApp();
  const res = await app.inject({
    method,
    url,
    ...(opts.sid !== undefined && { headers: { cookie: `sid=${opts.sid}` } }),
  });
  await app.close();
  return res;
}

describe('GET /admin/users (unit)', () => {
  it('requires authentication', async () => {
    const res = await inject('GET', '/admin/users');

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({ error: true, code: 401, message: expect.any(String) });
  });

  it('rejects a non-admin with a 403 envelope and lists nothing', async () => {
    const res = await inject('GET', '/admin/users', { sid: plebSession.id });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: true, code: 403, message: expect.any(String) });
    expect(db.prisma.user.findMany).not.toHaveBeenCalled();
  });

  it('lists every user with id and email for an admin', async () => {
    const res = await inject('GET', '/admin/users', { sid: adminSession.id });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual([
      { id: ADMIN.id, email: ADMIN.email },
      { id: USER.id, email: USER.email },
    ]);
    expect(db.prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ select: { id: true, email: true } }),
    );
  });
});
