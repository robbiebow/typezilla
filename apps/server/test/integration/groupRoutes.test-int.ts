import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createApiKeyFor, createUser, loginAs } from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const call = (method: 'POST' | 'DELETE', url: string, headers: Record<string, string>, payload?: object) =>
  app.inject({ method, url, headers, payload });

async function authKinds() {
  const user = await createUser();
  // M2: membership management requires an admin or a bless membership; give the
  // actor an explicit admin group membership.
  const adminGroup =
    (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
    (await prisma.group.create({ data: { name: 'admin' } }));
  await prisma.groupMember.create({ data: { userId: user.id, groupId: adminGroup.id } });
  const cookie = await loginAs(app, user);
  const { key } = await createApiKeyFor(user);
  return { user, cookie: { cookie }, apiKey: { authorization: `ApiKey ${key}` } };
}

describe('group endpoints require authentication', () => {
  it('POST /groups returns 401 without credentials', async () => {
    expect((await call('POST', '/groups', {}, { name: 'g' })).statusCode).toBe(401);
  });

  it('POST /groups/:id/members returns 401 without credentials', async () => {
    const group = await prisma.group.create({ data: { name: 'g' } });

    const res = await call('POST', `/groups/${group.id}/members`, {}, { userId: 1 });

    expect(res.statusCode).toBe(401);
  });

  it('DELETE /groups/:id/members/:userId returns 401 without credentials', async () => {
    const res = await call('DELETE', '/groups/1/members/1', {});

    expect(res.statusCode).toBe(401);
  });

  it('creates no group when unauthenticated', async () => {
    await call('POST', '/groups', {}, { name: 'g' });

    expect(await prisma.group.count()).toBe(0);
  });
});

describe.each([['session cookie', 'cookie'], ['ApiKey header', 'apiKey']] as const)(
  'group endpoints with %s',
  (_label, kind) => {
    it('POST /groups returns 201 and persists the group', async () => {
      const auth = (await authKinds())[kind];

      const res = await call('POST', '/groups', auth, { name: 'admins' });

      expect(res.statusCode).toBe(201);
      expect(res.json()).toMatchObject({ id: expect.any(Number), name: 'admins' });
      expect(await prisma.group.count({ where: { name: 'admins' } })).toBe(1);
    });

    it('POST /groups/:id/members returns 201 and creates the membership', async () => {
      const { user, ...kinds } = await authKinds();
      const auth = kinds[kind];
      const group = await prisma.group.create({ data: { name: 'g' } });

      const res = await call('POST', `/groups/${group.id}/members`, auth, { userId: user.id });

      expect(res.statusCode).toBe(201);
      expect(await prisma.groupMember.count({ where: { groupId: group.id, userId: user.id } })).toBe(1);
    });

    it('DELETE /groups/:id/members/:userId returns 204 and removes the membership', async () => {
      const { user, ...kinds } = await authKinds();
      const auth = kinds[kind];
      const group = await prisma.group.create({ data: { name: 'g' } });
      await prisma.groupMember.create({ data: { groupId: group.id, userId: user.id } });

      const res = await call('DELETE', `/groups/${group.id}/members/${user.id}`, auth);

      expect(res.statusCode).toBe(204);
      expect(await prisma.groupMember.count({ where: { groupId: group.id } })).toBe(0);
    });
  },
);

describe('POST /groups errors', () => {
  it('returns 400 for an empty name', async () => {
    const { cookie } = await authKinds();

    const res = await call('POST', '/groups', cookie, { name: '' });

    expect(res.statusCode).toBe(400);
  });

  it('returns 409 for a duplicate name', async () => {
    const { cookie } = await authKinds();
    await call('POST', '/groups', cookie, { name: 'dup' });

    const res = await call('POST', '/groups', cookie, { name: 'dup' });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual({ error: true, code: 409, message: expect.any(String) });
  });
});

describe('POST /groups/:id/members errors', () => {
  it('returns 404 for an unknown group', async () => {
    const { user, cookie } = await authKinds();

    const res = await call('POST', '/groups/999999/members', cookie, { userId: user.id });

    expect(res.statusCode).toBe(404);
  });

  it('returns 404 for an unknown user', async () => {
    const { cookie } = await authKinds();
    const group = await prisma.group.create({ data: { name: 'g' } });

    const res = await call('POST', `/groups/${group.id}/members`, cookie, { userId: 999_999 });

    expect(res.statusCode).toBe(404);
  });

  it('returns 400 for a non-numeric group id', async () => {
    const { user, cookie } = await authKinds();

    const res = await call('POST', '/groups/abc/members', cookie, { userId: user.id });

    expect(res.statusCode).toBe(400);
  });

  it('returns 400 for a body without userId', async () => {
    const { cookie } = await authKinds();
    const group = await prisma.group.create({ data: { name: 'g' } });

    const res = await call('POST', `/groups/${group.id}/members`, cookie, {});

    expect(res.statusCode).toBe(400);
  });

  // M2 contract: POST on an existing member is a bless-grant upsert (see the
  // delegation case in groupsAdmin.test-int.ts), not a duplicate conflict.
  it('returns 201 and grants bless when the user is already a member', async () => {
    const { user, cookie } = await authKinds();
    const group = await prisma.group.create({ data: { name: 'g' } });
    await prisma.groupMember.create({ data: { groupId: group.id, userId: user.id } });

    const res = await call('POST', `/groups/${group.id}/members`, cookie, { userId: user.id, bless: true });

    expect(res.statusCode).toBe(201);
    expect(
      await prisma.groupMember.findUnique({
        where: { userId_groupId: { userId: user.id, groupId: group.id } },
        select: { isBless: true },
      }),
    ).toMatchObject({ isBless: true });
  });
});

describe('DELETE /groups/:id/members/:userId errors', () => {
  it('returns 404 when the user is not a member', async () => {
    const { user, cookie } = await authKinds();
    const group = await prisma.group.create({ data: { name: 'g' } });

    const res = await call('DELETE', `/groups/${group.id}/members/${user.id}`, cookie);

    expect(res.statusCode).toBe(404);
  });

  it('returns 400 for a non-numeric user id', async () => {
    const { cookie } = await authKinds();
    const group = await prisma.group.create({ data: { name: 'g' } });

    const res = await call('DELETE', `/groups/${group.id}/members/abc`, cookie);

    expect(res.statusCode).toBe(400);
  });
});
