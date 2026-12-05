/**
 * M4 buglist slice C — group-shared saved searches and footer listings.
 *
 * API contract:
 * - PUT /rest/saved-search/:id/groups/:groupId shares an owned search with a
 *   group the owner belongs to and returns 204.
 * - DELETE /rest/saved-search/:id/groups/:groupId removes that share and returns 204.
 * - GET /rest/saved-search/:id reads one visible saved search. Owners and active
 *   direct/inherited group members may read/run it; nonmembers receive 404.
 * - Only the owner may share, unshare, or delete a search. Group membership does
 *   not grant modification rights.
 * - GET /rest/saved-search remains the footer listing: own searches plus globally
 *   shared and visible group-shared searches, without duplicates or private leaks.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
  type TestUser,
} from '../helpers/fixtures';

const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

async function createSearch(owner: TestUser, name = 'Release blockers') {
  const cookie = await loginAs(app, owner);
  const res = await app.inject({
    method: 'POST',
    url: '/rest/saved-search',
    headers: { cookie },
    payload: { name, chart },
  });
  expect(res.statusCode).toBe(201);
  return { search: res.json() as { id: number; name: string }, cookie };
}

function share(searchId: number, groupId: number, cookie: string) {
  return app.inject({
    method: 'PUT',
    url: `/rest/saved-search/${searchId}/groups/${groupId}`,
    headers: { cookie },
  });
}

function unshare(searchId: number, groupId: number, cookie: string) {
  return app.inject({
    method: 'DELETE',
    url: `/rest/saved-search/${searchId}/groups/${groupId}`,
    headers: { cookie },
  });
}

function read(searchId: number, cookie: string) {
  return app.inject({ method: 'GET', url: `/rest/saved-search/${searchId}`, headers: { cookie } });
}

function run(searchId: number, cookie: string) {
  return app.inject({
    method: 'GET',
    url: `/rest/saved-search/${searchId}/run`,
    headers: { cookie },
  });
}

describe('group-shared saved searches', () => {
  it('lets the owner share with an authorized group and an active member read and run it', async () => {
    const owner = await createUser();
    const member = await createUser();
    const group = await createGroupRow('release-team');
    await addToGroup(owner.id, group.id);
    await addToGroup(member.id, group.id);
    const taxonomy = await createTaxonomy('group-share');
    const bug = await insertBug(taxonomy, { status: 'NEW' });
    const { search, cookie: ownerCookie } = await createSearch(owner);
    const memberCookie = await loginAs(app, member);

    const shared = await share(search.id, group.id, ownerCookie);

    expect(shared.statusCode).toBe(204);
    expect((await read(search.id, memberCookie)).statusCode).toBe(200);
    expect((await read(search.id, memberCookie)).json()).toMatchObject({
      id: search.id,
      name: search.name,
    });
    const result = await run(search.id, memberCookie);
    expect(result.statusCode).toBe(200);
    expect(result.json()).toMatchObject({ total: 1, data: [{ id: bug.id }] });
  });

  it('lets an inherited group member read and run the shared search', async () => {
    const owner = await createUser();
    const inheritedMember = await createUser();
    const group = await createGroupRow('release-team-inherited');
    const child = await createGroupRow('release-engineers');
    await addToGroup(owner.id, group.id);
    await addToGroup(inheritedMember.id, child.id);
    await prisma.groupInheritance.create({ data: { groupId: group.id, memberGroupId: child.id } });
    const { search, cookie: ownerCookie } = await createSearch(owner);
    const memberCookie = await loginAs(app, inheritedMember);
    expect((await share(search.id, group.id, ownerCookie)).statusCode).toBe(204);

    const readResult = await read(search.id, memberCookie);
    const runResult = await run(search.id, memberCookie);

    expect(readResult.statusCode).toBe(200);
    expect(runResult.statusCode).toBe(200);
  });

  it('hides a group-shared search from a nonmember', async () => {
    const owner = await createUser();
    const outsider = await createUser();
    const group = await createGroupRow('release-team-private');
    await addToGroup(owner.id, group.id);
    const { search, cookie: ownerCookie } = await createSearch(owner);
    const outsiderCookie = await loginAs(app, outsider);
    expect((await share(search.id, group.id, ownerCookie)).statusCode).toBe(204);

    const readResult = await read(search.id, outsiderCookie);
    const runResult = await run(search.id, outsiderCookie);

    expect(readResult.statusCode).toBe(404);
    expect(runResult.statusCode).toBe(404);
  });

  it('lets the owner unshare so a former recipient loses access while the owner retains control', async () => {
    const owner = await createUser();
    const member = await createUser();
    const group = await createGroupRow('release-team-unshare');
    await addToGroup(owner.id, group.id);
    await addToGroup(member.id, group.id);
    const { search, cookie: ownerCookie } = await createSearch(owner);
    const memberCookie = await loginAs(app, member);
    expect((await share(search.id, group.id, ownerCookie)).statusCode).toBe(204);

    const unshared = await unshare(search.id, group.id, ownerCookie);

    expect(unshared.statusCode).toBe(204);
    expect((await read(search.id, memberCookie)).statusCode).toBe(404);
    expect((await run(search.id, memberCookie)).statusCode).toBe(404);
    expect((await read(search.id, ownerCookie)).statusCode).toBe(200);
    expect((await run(search.id, ownerCookie)).statusCode).toBe(200);
  });

  it('stops honoring a group share when the owner leaves the group', async () => {
    const owner = await createUser();
    const member = await createUser();
    const group = await createGroupRow('owner-left-group');
    await addToGroup(owner.id, group.id);
    await addToGroup(member.id, group.id);
    const { search, cookie: ownerCookie } = await createSearch(owner);
    const memberCookie = await loginAs(app, member);
    expect((await share(search.id, group.id, ownerCookie)).statusCode).toBe(204);
    await prisma.groupMember.deleteMany({ where: { userId: owner.id, groupId: group.id } });

    expect((await read(search.id, memberCookie)).statusCode).toBe(404);
    expect((await run(search.id, memberCookie)).statusCode).toBe(404);
    const footer = await app.inject({
      method: 'GET',
      url: '/rest/saved-search',
      headers: { cookie: memberCookie },
    });
    expect(footer.json().data).toEqual([]);
    expect((await read(search.id, ownerCookie)).statusCode).toBe(200);
  });

  it('rejects sharing with a group the owner does not belong to', async () => {
    const owner = await createUser();
    const group = await createGroupRow('unauthorized-share-target');
    const { search, cookie } = await createSearch(owner);

    const res = await share(search.id, group.id, cookie);

    expect(res.statusCode).toBe(403);
  });

  it("does not let a group member change the owner's sharing settings", async () => {
    const owner = await createUser();
    const member = await createUser();
    const group = await createGroupRow('member-cannot-share');
    await addToGroup(owner.id, group.id);
    await addToGroup(member.id, group.id);
    const { search, cookie: ownerCookie } = await createSearch(owner);
    const memberCookie = await loginAs(app, member);
    expect((await share(search.id, group.id, ownerCookie)).statusCode).toBe(204);

    const res = await unshare(search.id, group.id, memberCookie);

    expect(res.statusCode).toBe(403);
    expect((await read(search.id, memberCookie)).statusCode).toBe(200);
  });

  it("does not let a group member delete the owner's shared search", async () => {
    const owner = await createUser();
    const member = await createUser();
    const group = await createGroupRow('member-cannot-delete');
    await addToGroup(owner.id, group.id);
    await addToGroup(member.id, group.id);
    const { search, cookie: ownerCookie } = await createSearch(owner);
    const memberCookie = await loginAs(app, member);
    expect((await share(search.id, group.id, ownerCookie)).statusCode).toBe(204);

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/saved-search/${search.id}`,
      headers: { cookie: memberCookie },
    });

    expect(res.statusCode).toBe(403);
    expect((await read(search.id, ownerCookie)).statusCode).toBe(200);
  });
});

describe('saved-search footer listing with group shares', () => {
  it('contains own and visible shared searches exactly once without leaking private searches', async () => {
    const owner = await createUser();
    const member = await createUser();
    const outsider = await createUser();
    const group = await createGroupRow('footer-release');
    const secondGroup = await createGroupRow('footer-quality');
    const hiddenGroup = await createGroupRow('footer-secret');
    await addToGroup(owner.id, group.id);
    await addToGroup(owner.id, secondGroup.id);
    await addToGroup(owner.id, hiddenGroup.id);
    await addToGroup(member.id, group.id);
    await addToGroup(member.id, secondGroup.id);
    const own = await createSearch(member, 'My private search');
    const ownShared = await createSearch(member, 'My group search');
    const visible = await createSearch(owner, 'Release search');
    const hidden = await createSearch(owner, 'Secret search');
    expect((await share(ownShared.search.id, group.id, own.cookie)).statusCode).toBe(204);
    expect((await share(visible.search.id, group.id, visible.cookie)).statusCode).toBe(204);
    expect((await share(visible.search.id, secondGroup.id, visible.cookie)).statusCode).toBe(204);
    expect((await share(hidden.search.id, hiddenGroup.id, hidden.cookie)).statusCode).toBe(204);
    const memberCookie = await loginAs(app, member);
    const outsiderCookie = await loginAs(app, outsider);

    const memberResult = await app.inject({
      method: 'GET',
      url: '/rest/saved-search',
      headers: { cookie: memberCookie },
    });
    const outsiderResult = await app.inject({
      method: 'GET',
      url: '/rest/saved-search',
      headers: { cookie: outsiderCookie },
    });

    expect(memberResult.statusCode).toBe(200);
    expect(memberResult.json().data.map((s: { id: number }) => s.id)).toEqual([
      own.search.id,
      ownShared.search.id,
      visible.search.id,
    ]);
    expect(new Set(memberResult.json().data.map((s: { id: number }) => s.id)).size).toBe(3);
    expect(outsiderResult.statusCode).toBe(200);
    expect(outsiderResult.json().data).toEqual([]);
  });
});
