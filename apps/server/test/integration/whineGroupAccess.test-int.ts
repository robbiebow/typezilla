/**
 * M5 whine review finding: group recipient authorization.
 *
 * A whine whose `recipientGroupIds` would mail a group the creator cannot reach must not
 * be scheduled:
 * - a creator without direct or inherited membership in a recipient group (and without
 *   blessed authorization — the admin/canmodify analogue) gets 403 at the route /
 *   ForbiddenError at the repository, and nothing is written;
 * - a direct member, an inherited member (GroupInheritance), a blessed holder, and an
 *   admin may schedule mail for the group;
 * - with several recipient groups the creator must be authorized for every one of them.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ForbiddenError, ValidationError } from '../../src/errors';
import { createSavedSearch } from '../../src/repositories/savedSearchRepository';
import { createWhine } from '../../src/repositories/whineRepository';
import { addToGroup, createApiKeyFor, createGroupRow, createUser } from '../helpers/fixtures';

const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];

const ownSearch = async (userId: number) => createSavedSearch(userId, 'n', chart);

async function adminUser() {
  const admin = await createUser();
  const group =
    (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
    (await createGroupRow('admin'));
  await addToGroup(admin.id, group.id);
  return admin;
}

describe('createWhine — recipient group authorization (repository)', () => {
  it('throws ForbiddenError when the creator is not a member of the recipient group and writes nothing', async () => {
    const whiner = await createUser();
    const group = await createGroupRow('whine-nonmember');
    const saved = await ownSearch(whiner.id);

    await expect(
      createWhine(whiner.id, {
        savedSearchId: saved.id,
        recipients: [whiner.email],
        recipientGroupIds: [group.id],
        cadence: 'daily',
      }),
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect(await prisma.whineSchedule.count()).toBe(0);
    expect(await prisma.whineEvent.count()).toBe(0);
  });

  it('allows a direct member of the recipient group', async () => {
    const whiner = await createUser();
    const group = await createGroupRow('whine-direct-member');
    await addToGroup(whiner.id, group.id);
    const saved = await ownSearch(whiner.id);

    const whine = await createWhine(whiner.id, {
      savedSearchId: saved.id,
      recipients: [whiner.email],
      recipientGroupIds: [group.id],
      cadence: 'daily',
    });

    expect(whine.mailtoGroupId).toBe(group.id);
  });

  it('allows a member who inherits membership into the recipient group', async () => {
    const whiner = await createUser();
    const parent = await createGroupRow('whine-inherit-parent');
    const child = await createGroupRow('whine-inherit-child');
    await addToGroup(whiner.id, child.id);
    await prisma.groupInheritance.create({ data: { groupId: parent.id, memberGroupId: child.id } });
    const saved = await ownSearch(whiner.id);

    const whine = await createWhine(whiner.id, {
      savedSearchId: saved.id,
      recipients: [whiner.email],
      recipientGroupIds: [parent.id],
      cadence: 'daily',
    });

    expect(whine.mailtoGroupId).toBe(parent.id);
  });

  it('allows a blessed holder of the recipient group', async () => {
    const whiner = await createUser();
    const group = await createGroupRow('whine-bless-holder');
    await prisma.groupMember.create({
      data: { userId: whiner.id, groupId: group.id, isBless: true },
    });
    const saved = await ownSearch(whiner.id);

    const whine = await createWhine(whiner.id, {
      savedSearchId: saved.id,
      recipients: [whiner.email],
      recipientGroupIds: [group.id],
      cadence: 'daily',
    });

    expect(whine.mailtoGroupId).toBe(group.id);
  });

  it('allows an admin (blessed authorization) who is not a member', async () => {
    const whiner = await adminUser();
    const group = await createGroupRow('whine-admin-mailto');
    const saved = await ownSearch(whiner.id);

    const whine = await createWhine(whiner.id, {
      savedSearchId: saved.id,
      recipients: [whiner.email],
      recipientGroupIds: [group.id],
      cadence: 'daily',
    });

    expect(whine.mailtoGroupId).toBe(group.id);
  });

  it('rejects several recipient groups (a runtime schedule carries one) and writes nothing', async () => {
    const whiner = await createUser();
    const known = await createGroupRow('whine-known-group');
    const unknown = await createGroupRow('whine-unknown-group');
    await addToGroup(whiner.id, known.id);
    await addToGroup(whiner.id, unknown.id);
    const saved = await ownSearch(whiner.id);

    // Both groups are the creator's; the single-group constraint still rejects the whine,
    // so no group mail is scheduled from an unauthorized or malformed request.
    await expect(
      createWhine(whiner.id, {
        savedSearchId: saved.id,
        recipients: [whiner.email],
        recipientGroupIds: [known.id, unknown.id],
        cadence: 'daily',
      }),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(await prisma.whineSchedule.count()).toBe(0);
  });
});

describe('POST /rest/whine — recipient group authorization (route)', () => {
  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  it('returns the 403 envelope for a non-member and creates nothing', async () => {
    const whiner = await createUser();
    const { key } = await createApiKeyFor(whiner);
    const headers = { authorization: `ApiKey ${key}` };
    const group = await createGroupRow('whine-route-nonmember');
    const saved = await ownSearch(whiner.id);

    const res = await app.inject({
      method: 'POST',
      url: '/rest/whine',
      headers,
      payload: {
        savedSearchId: saved.id,
        recipients: [whiner.email],
        recipientGroupIds: [group.id],
        cadence: 'daily',
      },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: true, code: 403, message: expect.any(String) });
    expect(await prisma.whineSchedule.count()).toBe(0);
    expect(await prisma.whineEvent.count()).toBe(0);
  });
});
