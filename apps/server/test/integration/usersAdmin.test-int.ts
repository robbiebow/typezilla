/**
 * M2 task 27 (users half). Contract for the builder (task 36, routes/features/usersAdmin.ts,
 * plus schema from task 30):
 *
 * editusers (admin = member of the `admin` group; error envelope { error: true, code, message }):
 * - GET /rest/user-admin?search=<substring>  → 200 { data: [{ id, email, isActive, realname,
 *   lastSeenAt }], total }, case-insensitive substring match on email, ordered by id asc;
 *   omitted search lists every user. 401 unauthenticated, 403 non-admin.
 * - PATCH /rest/user-admin/:id  body { email?, isActive?, realname? } → 200 updated user;
 *   404 unknown id, 409 email already in use, 400 invalid email.
 * - DELETE /rest/user-admin/:id → 204. Delete safety: 409 while the user is still
 *   referenced by a bug (reporter, assignee or QA contact email) — nothing is removed then.
 *   A clean user's sessions, API keys and group memberships are removed with them.
 *   404 unknown id, 403 non-admin, 401 unauthenticated.
 * - User gains `lastSeenAt DateTime?` (editusers "last seen date") and `realname String?`:
 *   lastSeenAt is null until the user logs in and is set by POST /auth/login.
 *
 * editsettings (CGI-020/SET-017):
 * - Model SettingDefinition { name (unique), defaultValue, isActive } for user preference
 *   setting definitions; model UserSettingPreference { userId, name, value } for per-user
 *   values (composite PK userId+name).
 * - GET  /rest/setting → 200 { data: [{ name, defaultValue, isActive }], total }; admin only
 *   (403 non-admin, 401 unauthenticated).
 * - GET  /rest/setting/:name → 200 { data: { name, defaultValue, isActive } } | 404 unknown.
 * - PUT  /rest/setting/:name body { defaultValue } → 200 updated row; 403 non-admin,
 *   404 unknown name, 400 empty value.
 * - Repository src/repositories/settingRepository.ts: getSettingValue(userId, name) returns
 *   the user's stored preference when one exists, else the definition's defaultValue.
 *
 * editwhines (CGI-024): admins manage every user's whine schedules.
 * - GET    /rest/whine-admin → 200 { data: whine[], total } listing ALL users' schedules;
 *   403 non-admin, 401 unauthenticated.
 * - PATCH  /rest/whine-admin/:id body { isActive?, hourUtc? } → 200 schedule, for any
 *   owner; 404 unknown id, 403 non-admin.
 * - DELETE /rest/whine-admin/:id → 204 for any owner; 404 unknown, 403 non-admin.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createSavedSearch } from '../../src/repositories/savedSearchRepository';
import { createWhine } from '../../src/repositories/whineRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

/** Auth headers; `admin: true` also adds the `admin` group membership. */
async function authed(admin = false) {
  const user = await createUser();
  if (admin) {
    const group =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(user.id, group.id);
  }
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];

async function makeWhineFor(user: { id: number; email: string }) {
  const saved = await createSavedSearch(user.id, 'search', chart);
  return createWhine(user.id, {
    savedSearchId: saved.id,
    recipients: [user.email],
    cadence: 'daily',
  });
}

describe('editusers: GET /rest/user-admin search', () => {
  it('returns 401 with the envelope without credentials', async () => {
    const res = await app.inject({ method: 'GET', url: '/rest/user-admin' });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });

  it('returns 403 for a non-admin', async () => {
    const { headers } = await authed();

    const res = await app.inject({ method: 'GET', url: '/rest/user-admin', headers });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });

  it('finds users by case-insensitive email substring and reports last-seen', async () => {
    const { headers, user } = await authed(true);
    const alice = await createUser({ email: 'alice+editusers@example.com' });
    const bob = await createUser({ email: 'bob@example.com' });
    await loginAs(app, alice);

    const res = await app.inject({
      method: 'GET',
      url: '/rest/user-admin?search=EDITUSERS',
      headers,
    });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.total).toBe(1);
    expect(body.data).toEqual([
      {
        id: alice.id,
        email: alice.email,
        isActive: true,
        realname: expect.any(String),
        lastSeenAt: expect.any(String),
      },
    ]);
    expect(body.data.map((u: { id: number }) => u.id)).not.toContain(bob.id);
    expect(body.data.map((u: { id: number }) => u.id)).not.toContain(user.id);
  });
});

describe('editusers: PATCH /rest/user-admin/:id', () => {
  it('an admin updates email, active state and realname', async () => {
    const { headers } = await authed(true);
    const target = await createUser();

    const res = await app.inject({
      method: 'PATCH',
      url: `/rest/user-admin/${target.id}`,
      headers,
      payload: { email: 'renamed@example.com', isActive: false, realname: 'Renamed One' },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      id: target.id,
      email: 'renamed@example.com',
      isActive: false,
    });
    const stored = await prisma.user.findUniqueOrThrow({ where: { id: target.id } });
    expect(stored.email).toBe('renamed@example.com');
    expect(stored.isActive).toBe(false);
    expect(stored.realName).toBe('Renamed One');
  });

  it('returns 404 for an unknown id but 200 for an existing user', async () => {
    const { headers } = await authed(true);
    const target = await createUser();

    const unknown = await app.inject({
      method: 'PATCH',
      url: '/rest/user-admin/999999',
      headers,
      payload: { isActive: false },
    });
    const known = await app.inject({
      method: 'PATCH',
      url: `/rest/user-admin/${target.id}`,
      headers,
      payload: { realname: 'Known One' },
    });

    expect(unknown.statusCode).toBe(404);
    expect(known.statusCode).toBe(200);
  });

  it('returns 409 when the email is already in use and keeps the original', async () => {
    const { headers } = await authed(true);
    const target = await createUser({ email: 'keep-me@example.com' });
    const other = await createUser({ email: 'taken@example.com' });

    const res = await app.inject({
      method: 'PATCH',
      url: `/rest/user-admin/${target.id}`,
      headers,
      payload: { email: other.email },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
    expect((await prisma.user.findUniqueOrThrow({ where: { id: target.id } })).email).toBe(
      'keep-me@example.com',
    );
  });

  it('returns 400 for an invalid email', async () => {
    const { headers } = await authed(true);
    const target = await createUser();

    const res = await app.inject({
      method: 'PATCH',
      url: `/rest/user-admin/${target.id}`,
      headers,
      payload: { email: 'not-an-email' },
    });

    expect(res.statusCode).toBe(400);
  });

  it('returns 403 for a non-admin', async () => {
    const { headers } = await authed();
    const target = await createUser();

    const res = await app.inject({
      method: 'PATCH',
      url: `/rest/user-admin/${target.id}`,
      headers,
      payload: { isActive: false },
    });

    expect(res.statusCode).toBe(403);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: target.id } })).isActive).toBe(true);
  });
});

describe('editusers: DELETE /rest/user-admin/:id delete safety', () => {
  it('returns 409 while the user is referenced as a bug reporter and keeps the user', async () => {
    const { headers } = await authed(true);
    const target = await createUser({ email: 'reporter@example.com' });
    await insertBug(await createTaxonomy('del'), { reporterEmail: target.email });

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/user-admin/${target.id}`,
      headers,
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
    expect(await prisma.user.count({ where: { id: target.id } })).toBe(1);
  });

  it('returns 409 while the user is referenced as a bug assignee', async () => {
    const { headers } = await authed(true);
    const target = await createUser({ email: 'assignee@example.com' });
    await insertBug(await createTaxonomy('del2'), { assigneeEmail: target.email });

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/user-admin/${target.id}`,
      headers,
    });

    expect(res.statusCode).toBe(409);
    expect(await prisma.user.count({ where: { id: target.id } })).toBe(1);
  });

  it('deletes a clean user and removes their sessions, API keys and memberships', async () => {
    const { headers } = await authed(true);
    const target = await createUser();
    const { key } = await createApiKeyFor(target);
    expect(key).toBeTruthy();
    await prisma.session.create({
      data: { id: 'del-sid', userId: target.id, expiresAt: new Date() },
    });
    const group = await createGroupRow('del-members');
    await addToGroup(target.id, group.id);

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/user-admin/${target.id}`,
      headers,
    });

    expect(res.statusCode).toBe(204);
    expect(await prisma.user.count({ where: { id: target.id } })).toBe(0);
    expect(await prisma.session.count({ where: { userId: target.id } })).toBe(0);
    expect(await prisma.apiKey.count({ where: { userId: target.id } })).toBe(0);
    expect(await prisma.groupMember.count({ where: { userId: target.id } })).toBe(0);
  });

  it('returns 404 for an unknown id and 403 for a non-admin', async () => {
    const admin = await authed(true);
    const plain = await authed();
    const target = await createUser();

    expect(
      (
        await app.inject({
          method: 'DELETE',
          url: '/rest/user-admin/999999',
          headers: admin.headers,
        })
      ).statusCode,
    ).toBe(404);
    expect(
      (
        await app.inject({
          method: 'DELETE',
          url: `/rest/user-admin/${target.id}`,
          headers: plain.headers,
        })
      ).statusCode,
    ).toBe(403);
    expect(await prisma.user.count({ where: { id: target.id } })).toBe(1);
  });
});

describe('editusers: last-seen tracking', () => {
  it('lastSeenAt is null before the first login and set by POST /auth/login', async () => {
    const user = await createUser({ email: 'last-seen@example.com' });
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).lastSeenAt).toBeNull();

    await loginAs(app, user);

    expect(
      (await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).lastSeenAt,
    ).toBeInstanceOf(Date);
  });
});

describe('editsettings', () => {
  beforeEach(async () => {
    await prisma.settingDefinition.create({
      data: { name: 'skin', defaultValue: 'classic', isActive: true },
    });
    await prisma.settingDefinition.create({
      data: { name: 'post_bug_submit', defaultValue: 'off', isActive: true },
    });
  });

  it('GET /rest/setting lists definitions with defaults for an admin', async () => {
    const { headers } = await authed(true);

    const res = await app.inject({ method: 'GET', url: '/rest/setting', headers });

    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.total).toBeGreaterThanOrEqual(2);
    const skin = body.data.find((s: { name: string }) => s.name === 'skin');
    expect(skin).toEqual({ name: 'skin', defaultValue: 'classic', isActive: true });
  });

  it('GET /rest/setting is 401 unauthenticated and 403 for a non-admin', async () => {
    const { headers } = await authed();

    expect((await app.inject({ method: 'GET', url: '/rest/setting' })).statusCode).toBe(401);
    expect((await app.inject({ method: 'GET', url: '/rest/setting', headers })).statusCode).toBe(
      403,
    );
  });

  it('GET /rest/setting/:name returns one definition and 404 for an unknown name', async () => {
    const { headers } = await authed(true);

    const known = await app.inject({ method: 'GET', url: '/rest/setting/skin', headers });
    const unknown = await app.inject({ method: 'GET', url: '/rest/setting/nope', headers });

    expect(known.statusCode).toBe(200);
    expect(known.json().data).toEqual({ name: 'skin', defaultValue: 'classic', isActive: true });
    expect(unknown.statusCode).toBe(404);
  });

  it('an admin changes the default value; non-admins cannot', async () => {
    const admin = await authed(true);
    const plain = await authed();

    const ok = await app.inject({
      method: 'PUT',
      url: '/rest/setting/skin',
      headers: admin.headers,
      payload: { defaultValue: 'modern' },
    });
    const forbidden = await app.inject({
      method: 'PUT',
      url: '/rest/setting/skin',
      headers: plain.headers,
      payload: { defaultValue: 'hacker' },
    });

    expect(ok.statusCode).toBe(200);
    expect(ok.json().data).toMatchObject({ name: 'skin', defaultValue: 'modern' });
    expect(forbidden.statusCode).toBe(403);
    expect(
      (await prisma.settingDefinition.findUniqueOrThrow({ where: { name: 'skin' } })).defaultValue,
    ).toBe('modern');
  });

  it('PUT /rest/setting/:name is 404 for an unknown name', async () => {
    const { headers } = await authed(true);

    const res = await app.inject({
      method: 'PUT',
      url: '/rest/setting/nope',
      headers,
      payload: { defaultValue: 'x' },
    });

    expect(res.statusCode).toBe(404);
  });

  it('getSettingValue falls back to the definition default and prefers a stored preference', async () => {
    const { user } = await authed();
    // Dynamically imported: settingRepository does not exist until task 36 builds it.
    const { getSettingValue } = await import('../../src/repositories/settingRepository');

    expect(await getSettingValue(user.id, 'skin')).toBe('classic');

    await prisma.userSettingPreference.create({
      data: { userId: user.id, name: 'skin', value: 'dark' },
    });

    expect(await getSettingValue(user.id, 'skin')).toBe('dark');
    expect(await getSettingValue(user.id, 'post_bug_submit')).toBe('off');
  });
});

describe('editwhines: /rest/whine-admin', () => {
  it('lists every user’s schedules for an admin, 403 for a non-admin, 401 unauthenticated', async () => {
    const { user: owner, headers: ownerHeaders } = await authed();
    const whine = await makeWhineFor(owner);
    const admin = await authed(true);
    const plain = await authed();

    const asAdmin = await app.inject({
      method: 'GET',
      url: '/rest/whine-admin',
      headers: admin.headers,
    });
    const asPlain = await app.inject({
      method: 'GET',
      url: '/rest/whine-admin',
      headers: plain.headers,
    });
    const anon = await app.inject({ method: 'GET', url: '/rest/whine-admin' });

    expect(asAdmin.statusCode).toBe(200);
    const body = asAdmin.json();
    expect(body.total).toBe(1);
    expect(body.data[0]).toMatchObject({ id: whine.id, createdByUserId: owner.id, isActive: true });
    expect(asPlain.statusCode).toBe(403);
    expect(anon.statusCode).toBe(401);
    expect(ownerHeaders.authorization).toBeTruthy();
  });

  it('an admin patches another user’s schedule; a non-admin cannot', async () => {
    const { user: owner } = await authed();
    const whine = await makeWhineFor(owner);
    const admin = await authed(true);
    const plain = await authed();

    const ok = await app.inject({
      method: 'PATCH',
      url: `/rest/whine-admin/${whine.id}`,
      headers: admin.headers,
      payload: { isActive: false, hourUtc: 17 },
    });
    const forbidden = await app.inject({
      method: 'PATCH',
      url: `/rest/whine-admin/${whine.id}`,
      headers: plain.headers,
      payload: { isActive: true },
    });

    expect(ok.statusCode).toBe(200);
    expect(ok.json()).toMatchObject({ id: whine.id, isActive: false, hourUtc: 17 });
    expect(forbidden.statusCode).toBe(403);
    const stored = await prisma.whineSchedule.findUniqueOrThrow({ where: { id: whine.id } });
    expect(stored.isActive).toBe(false);
    expect(stored.hourUtc).toBe(17);
  });

  it('an admin deletes another user’s schedule; unknown ids 404; non-admins 403', async () => {
    const { user: owner } = await authed();
    const whine = await makeWhineFor(owner);
    const admin = await authed(true);
    const plain = await authed();

    expect(
      (
        await app.inject({
          method: 'DELETE',
          url: '/rest/whine-admin/999999',
          headers: admin.headers,
        })
      ).statusCode,
    ).toBe(404);
    expect(
      (
        await app.inject({
          method: 'DELETE',
          url: `/rest/whine-admin/${whine.id}`,
          headers: plain.headers,
        })
      ).statusCode,
    ).toBe(403);
    expect(
      (
        await app.inject({
          method: 'DELETE',
          url: `/rest/whine-admin/${whine.id}`,
          headers: admin.headers,
        })
      ).statusCode,
    ).toBe(204);
    expect(await prisma.whineSchedule.count({ where: { id: whine.id } })).toBe(0);
  });
});
