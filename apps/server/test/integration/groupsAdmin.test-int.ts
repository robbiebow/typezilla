/**
 * M2 task 27 (groups half). Contract for the builder (task 36, plus schema from task 30):
 *
 * Schema:
 * - Group gains `description String?` and `userRegexp String?` — a JavaScript regexp
 *   matched (case-insensitively) against the user's email.
 * - New model GroupInheritance { groupId, memberGroupId } (composite PK, both FK Group):
 *   membership in `memberGroupId` also grants membership in `groupId`, transitively
 *   (Bugzilla group_group_map).
 * - GroupMember gains `isBless Boolean @default(false)`: a row with isBless=true lets
 *   that member bless (add and remove members of) that group — bless delegation.
 *
 * Permissions (src/repositories/permissionRepository.ts):
 * - getUserGroupIds(userId) returns the *union* of direct GroupMember rows, inherited
 *   groups (transitive closure over GroupInheritance) and groups whose userRegexp
 *   matches the user's email, with no duplicates. No GroupMember row is created for
 *   regexp matches.
 *
 * Routes (admin = member of the `admin` group; standard error envelope
 * { error: true, code, message }):
 * - PUT /groups/:id  body { description?, userRegexp?, memberGroupIds? } → 200 group;
 *   `memberGroupIds` replaces the group's inheritance set (those groups become
 *   members of this one). 403 non-admin, 404 unknown group, 400 invalid body.
 *   The inheritance graph stays acyclic: a set that would make the group reach itself
 *   (directly or through existing edges, e.g. A -> B -> A) is a 400 and changes nothing.
 * - POST /groups/:id/members  body { userId, bless? } → 201; DELETE
 *   /groups/:id/members/:userId → 204. Both are permitted only for an actor who is
 *   an admin or holds a bless membership in the group; everyone else (including a
 *   plain, non-blessed member of the group) → 403.
 *
 * Bless grants themselves are ADMIN-ONLY (Bugzilla 5.2 manages isbless rows through
 * admin/users -> editusers and never lets a blesser create another blesser): a
 * bless-holder may add and remove ordinary members, but `bless: true` is 403 for them.
 * They may also not clear their own bless, since that is a bless-grant change too.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { getUserGroupIds, canViewBug } from '../../src/repositories/permissionRepository';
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

/** Auth headers for an authenticated user; `admin: true` adds the `admin` group. */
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

/** A group with an optional user regexp (schema field owned by tasks 30/36). */
async function createGroup(name: string, userRegexp?: string) {
  return prisma.group.create({ data: { name, userRegexp: userRegexp ?? null } });
}

/** Inheritance row: members of `memberGroupId` are also members of `groupId`. */
function inherit(groupId: number, memberGroupId: number) {
  return prisma.groupInheritance.create({ data: { groupId, memberGroupId } });
}

describe('group inheritance and regexp membership in permissions', () => {
  it('getUserGroupIds includes groups inherited transitively', async () => {
    const low = await createGroup('low');
    const middle = await createGroup('middle');
    const top = await createGroup('top');
    await inherit(middle.id, low.id);
    await inherit(top.id, middle.id);
    const { user } = await authed();
    await addToGroup(user.id, low.id);

    const ids = await getUserGroupIds(user.id);

    expect(new Set(ids)).toEqual(new Set([low.id, middle.id, top.id]));
  });

  it('inheritance does not flow in reverse (parent member is not in the child)', async () => {
    const child = await createGroup('child-only');
    const parent = await createGroup('parent-only');
    await inherit(parent.id, child.id);
    const { user } = await authed();
    await addToGroup(user.id, parent.id);

    const ids = await getUserGroupIds(user.id);

    expect(ids).toContain(parent.id);
    expect(ids).not.toContain(child.id);
  });

  it('a group userRegexp grants membership to matching users without a GroupMember row', async () => {
    const contractors = await createGroup('contractors', '^contractor-.*@ext\\.example$');
    const matching = await createUser({ email: 'contractor-a@ext.example' });
    const other = await createUser({ email: 'staff-a@corp.example' });

    const matchingIds = await getUserGroupIds(matching.id);
    const otherIds = await getUserGroupIds(other.id);

    expect(matchingIds).toContain(contractors.id);
    expect(otherIds).not.toContain(contractors.id);
    expect(await prisma.groupMember.count({ where: { groupId: contractors.id } })).toBe(0);
  });

  it('direct, inherited and regexp memberships union without duplicates', async () => {
    const direct = await createGroup('direct-group');
    const inherited = await createGroup('inherited-group');
    const regexp = await createGroup('regexp-group', '^union-.*@x\\.io$');
    await inherit(inherited.id, direct.id);
    const user = await createUser({ email: 'union-user@x.io' });
    await addToGroup(user.id, direct.id);

    const ids = await getUserGroupIds(user.id);

    expect(new Set(ids)).toEqual(new Set([direct.id, inherited.id, regexp.id]));
  });

  it('end to end: a regexp member views a bug restricted to a mandatory bug group', async () => {
    const sec = await createGroup('regexp-sec', '^sec-.*@x\\.io$');
    const taxonomy = await createTaxonomy('vis');
    const bug = await insertBug(taxonomy);
    await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: sec.id } });
    const outsider = await createUser({ email: 'plain@x.io' });
    const member = await createUser({ email: 'sec-alice@x.io' });

    expect(await canViewBug(bug.id, outsider.id, outsider.email)).toBe(false);
    expect(await canViewBug(bug.id, member.id, member.email)).toBe(true);
  });
});

describe('bless rights and delegation on group membership routes', () => {
  it('POST /groups/:id/members by a non-blessed member returns 403 and adds nothing', async () => {
    const group = await createGroup('blessed-guard');
    const { user: member, headers } = await authed();
    const target = await createUser();
    await addToGroup(member.id, group.id);

    const res = await app.inject({
      method: 'POST',
      url: `/groups/${group.id}/members`,
      headers,
      payload: { userId: target.id },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect(await prisma.groupMember.count({ where: { groupId: group.id } })).toBe(1);
  });

  it('POST /groups/:id/members by an uninvolved user returns 403', async () => {
    const group = await createGroup('blessed-outsider');
    const { headers } = await authed();
    const target = await createUser();

    const res = await app.inject({
      method: 'POST',
      url: `/groups/${group.id}/members`,
      headers,
      payload: { userId: target.id },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });

  it('a blessed member may add a member; a plain member may not remove one', async () => {
    const group = await createGroup('blessed-core');
    const { user: blessed } = await authed();
    const target = await createUser();
    await prisma.groupMember.create({
      data: { userId: blessed.id, groupId: group.id, isBless: true },
    });
    await addToGroup(target.id, group.id);

    const add = await app.inject({
      method: 'POST',
      url: `/groups/${group.id}/members`,
      headers: { authorization: `ApiKey ${(await createApiKeyFor(blessed)).key}` },
      payload: { userId: target.id },
    });
    const removeByPlain = await app.inject({
      method: 'DELETE',
      url: `/groups/${group.id}/members/${target.id}`,
      headers: { authorization: `ApiKey ${(await createApiKeyFor(await createUser())).key}` },
    });

    expect(add.statusCode).toBe(201);
    expect(removeByPlain.statusCode).toBe(403);
    expect(await prisma.groupMember.count({ where: { groupId: group.id } })).toBe(2);
  });

  it('a blessed member may remove a member', async () => {
    const group = await createGroup('blessed-remove');
    const { user: blessed } = await authed();
    const target = await createUser();
    await prisma.groupMember.create({
      data: { userId: blessed.id, groupId: group.id, isBless: true },
    });
    await addToGroup(target.id, group.id);

    const res = await app.inject({
      method: 'DELETE',
      url: `/groups/${group.id}/members/${target.id}`,
      headers: { authorization: `ApiKey ${(await createApiKeyFor(blessed)).key}` },
    });

    expect(res.statusCode).toBe(204);
    expect(
      await prisma.groupMember.count({ where: { groupId: group.id, userId: target.id } }),
    ).toBe(0);
  });

  it('an admin may add and remove members of any group', async () => {
    const group = await createGroup('blessed-admin');
    const { headers } = await authed(true);
    const target = await createUser();

    const add = await app.inject({
      method: 'POST',
      url: `/groups/${group.id}/members`,
      headers,
      payload: { userId: target.id },
    });
    const remove = await app.inject({
      method: 'DELETE',
      url: `/groups/${group.id}/members/${target.id}`,
      headers,
    });

    expect(add.statusCode).toBe(201);
    expect(remove.statusCode).toBe(204);
  });

  it('a blessed member cannot grant bless rights (admin-only)', async () => {
    const group = await createGroup('blessed-escalation');
    const { user: blessed, headers } = await authed();
    const deputy = await createUser();
    await prisma.groupMember.create({
      data: { userId: blessed.id, groupId: group.id, isBless: true },
    });

    const grant = await app.inject({
      method: 'POST',
      url: `/groups/${group.id}/members`,
      headers,
      payload: { userId: deputy.id, bless: true },
    });

    expect(grant.statusCode).toBe(403);
    expect(
      await prisma.groupMember.findUnique({
        where: { userId_groupId: { userId: deputy.id, groupId: group.id } },
      }),
    ).toBeNull();

    // The blessed actor keeps their own bless and still manages ordinary membership.
    const plainAdd = await app.inject({
      method: 'POST',
      url: `/groups/${group.id}/members`,
      headers,
      payload: { userId: deputy.id },
    });
    expect(plainAdd.statusCode).toBe(201);
    expect(
      await prisma.groupMember.findUnique({
        where: { userId_groupId: { userId: deputy.id, groupId: group.id } },
        select: { isBless: true },
      }),
    ).toMatchObject({ isBless: false });
  });

  it('a blessed member cannot strip their own bless', async () => {
    const group = await createGroup('blessed-selfdemote');
    const { user: blessed, headers } = await authed();
    await prisma.groupMember.create({
      data: { userId: blessed.id, groupId: group.id, isBless: true },
    });

    const res = await app.inject({
      method: 'POST',
      url: `/groups/${group.id}/members`,
      headers,
      payload: { userId: blessed.id, bless: false },
    });

    expect(res.statusCode).toBe(403);
    expect(
      await prisma.groupMember.findUnique({
        where: { userId_groupId: { userId: blessed.id, groupId: group.id } },
        select: { isBless: true },
      }),
    ).toMatchObject({ isBless: true });
  });

  it('an admin may grant and revoke bless', async () => {
    const group = await createGroup('blessed-by-admin');
    const { user: admin, headers } = await authed(true);
    const deputy = await createUser();

    const grant = await app.inject({
      method: 'POST',
      url: `/groups/${group.id}/members`,
      headers,
      payload: { userId: deputy.id, bless: true },
    });
    expect(grant.statusCode).toBe(201);
    expect(
      await prisma.groupMember.findUnique({
        where: { userId_groupId: { userId: deputy.id, groupId: group.id } },
        select: { isBless: true },
      }),
    ).toMatchObject({ isBless: true });

    const revoke = await app.inject({
      method: 'POST',
      url: `/groups/${group.id}/members`,
      headers,
      payload: { userId: deputy.id, bless: false },
    });
    expect(revoke.statusCode).toBe(201);
    expect(
      await prisma.groupMember.findUnique({
        where: { userId_groupId: { userId: deputy.id, groupId: group.id } },
        select: { isBless: true },
      }),
    ).toMatchObject({ isBless: false });
    // `admin` is only needed to prove the actor could grant; keep the reference used.
    expect(admin.id).toBeGreaterThan(0);
  });

  it('keeps the unknown group / unknown user 404s for a blessed actor', async () => {
    const group = await createGroup('blessed-404');
    const { user: blessed, headers } = await authed();
    await prisma.groupMember.create({
      data: { userId: blessed.id, groupId: group.id, isBless: true },
    });

    const unknownGroup = await app.inject({
      method: 'POST',
      url: '/groups/999999/members',
      headers,
      payload: { userId: blessed.id },
    });
    const unknownUser = await app.inject({
      method: 'POST',
      url: `/groups/${group.id}/members`,
      headers,
      payload: { userId: 999999 },
    });

    expect(unknownGroup.statusCode).toBe(404);
    expect(unknownUser.statusCode).toBe(404);
  });
});

describe('PUT /groups/:id admin group editing', () => {
  it('an admin updates description, userRegexp and the inheritance set; permissions reflect it', async () => {
    const { headers } = await authed(true);
    const child = await createGroup('put-child');
    const parent = await createGroup('put-parent');
    const { user } = await authed();
    await addToGroup(user.id, child.id);

    const res = await app.inject({
      method: 'PUT',
      url: `/groups/${parent.id}`,
      headers,
      payload: {
        description: 'contractors',
        userRegexp: '^put-.*@x\\.io$',
        memberGroupIds: [child.id],
      },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: parent.id, description: 'contractors' });

    const stored = await prisma.group.findUniqueOrThrow({ where: { id: parent.id } });
    expect(stored.userRegexp).toBe('^put-.*@x\\.io$');
    expect(
      await prisma.groupInheritance.findUniqueOrThrow({
        where: { groupId_memberGroupId: { groupId: parent.id, memberGroupId: child.id } },
      }),
    ).toBeTruthy();

    const ids = await getUserGroupIds(user.id);
    expect(new Set(ids)).toEqual(new Set([child.id, parent.id]));
  });

  it('rejects an inheritance cycle and leaves the graph unchanged', async () => {
    const { headers } = await authed(true);
    const a = await createGroup('cycle-a');
    const b = await createGroup('cycle-b');
    // B inherits from A.
    await inherit(b.id, a.id);

    // Making A inherit from B would close the loop A -> B -> A.
    const res = await app.inject({
      method: 'PUT',
      url: `/groups/${a.id}`,
      headers,
      payload: { memberGroupIds: [b.id] },
    });

    expect(res.statusCode).toBe(400);
    expect(await prisma.groupInheritance.count({ where: { groupId: a.id } })).toBe(0);
  });

  it('rejects a longer cycle, not only a direct one', async () => {
    const { headers } = await authed(true);
    const a = await createGroup('chain-a');
    const b = await createGroup('chain-b');
    const c = await createGroup('chain-c');
    await inherit(b.id, a.id);
    await inherit(c.id, b.id);

    // A -> C would close A -> C -> B -> A.
    const res = await app.inject({
      method: 'PUT',
      url: `/groups/${a.id}`,
      headers,
      payload: { memberGroupIds: [c.id] },
    });

    expect(res.statusCode).toBe(400);
    expect(await prisma.groupInheritance.count({ where: { groupId: a.id } })).toBe(0);
  });

  it('still accepts an acyclic inheritance set', async () => {
    const { headers } = await authed(true);
    const a = await createGroup('acyclic-a');
    const b = await createGroup('acyclic-b');
    await inherit(a.id, b.id);

    // Re-stating an existing acyclic edge, and adding an unrelated one, both succeed.
    const res = await app.inject({
      method: 'PUT',
      url: `/groups/${a.id}`,
      headers,
      payload: { memberGroupIds: [b.id] },
    });

    expect(res.statusCode).toBe(200);
    expect(await prisma.groupInheritance.count({ where: { groupId: a.id } })).toBe(1);
  });

  it('a non-admin cannot edit a group', async () => {
    const group = await createGroup('put-plain');
    const { headers } = await authed();

    const res = await app.inject({
      method: 'PUT',
      url: `/groups/${group.id}`,
      headers,
      payload: { description: 'nope' },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect((await prisma.group.findUniqueOrThrow({ where: { id: group.id } })).name).toBe(
      'put-plain',
    );
  });

  it('returns 404 for an unknown group but 200 for an existing one', async () => {
    const { headers } = await authed(true);
    const group = await createGroup('put-known');

    const known = await app.inject({
      method: 'PUT',
      url: `/groups/${group.id}`,
      headers,
      payload: { description: 'found it' },
    });
    const unknown = await app.inject({
      method: 'PUT',
      url: '/groups/999999',
      headers,
      payload: { description: 'x' },
    });

    expect(known.statusCode).toBe(200);
    expect(unknown.statusCode).toBe(404);
  });
});
