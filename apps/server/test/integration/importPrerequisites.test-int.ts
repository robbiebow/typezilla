/** M2 tasks 2 and 3: ensureCoreGroups() and its wiring into runSeed. */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ensureCoreGroups } from '../../src/db/groups';
import { runSeed } from '../../src/db/seed';
import { listComments } from '../../src/repositories/commentRepository';
import { getInsiderGroupId } from '../../src/repositories/permissionRepository';
import { createTaxonomy, insertBug } from '../helpers/fixtures';

const CORE = ['admin', 'editbugs', 'insider'];
const groupNames = async () =>
  (await prisma.group.findMany({ orderBy: { name: 'asc' } })).map((g) => g.name);

describe('ensureCoreGroups', () => {
  it('creates insider, editbugs and admin when none exist', async () => {
    await ensureCoreGroups();

    expect(await groupNames()).toEqual(CORE);
  });

  it('is idempotent: a second call creates no duplicates', async () => {
    await ensureCoreGroups();
    const before = await prisma.group.findMany({ orderBy: { id: 'asc' } });

    await ensureCoreGroups();

    expect(await prisma.group.findMany({ orderBy: { id: 'asc' } })).toEqual(before);
  });

  it('keeps an existing group row (same id) and creates only the missing ones', async () => {
    const admin = await prisma.group.create({ data: { name: 'admin' } });

    await ensureCoreGroups();

    expect(await groupNames()).toEqual(CORE);
    expect((await prisma.group.findUniqueOrThrow({ where: { name: 'admin' } })).id).toBe(admin.id);
  });

  it('does not create other groups', async () => {
    await ensureCoreGroups();

    expect(await prisma.group.count()).toBe(3);
  });
});

describe('runSeed core groups', () => {
  it('creates the core groups', async () => {
    await runSeed();

    expect(await groupNames()).toEqual(CORE);
  });

  it('stays idempotent with the core groups: running twice leaves 3 groups', async () => {
    await runSeed();
    await runSeed();

    expect(await prisma.group.count()).toBe(3);
  });

  it('makes getInsiderGroupId non-null', async () => {
    await runSeed();

    expect(await getInsiderGroupId()).not.toBeNull();
  });

  it('lets an insider member see a private comment that a non-member cannot', async () => {
    await runSeed();
    const insiderId = (await getInsiderGroupId())!;
    const insider = await prisma.user.create({
      data: { email: 'in@x.io', passwordHash: 'x', isActive: true },
    });
    const outsider = await prisma.user.create({
      data: { email: 'out@x.io', passwordHash: 'x', isActive: true },
    });
    await prisma.groupMember.create({ data: { userId: insider.id, groupId: insiderId } });
    const bug = await insertBug(await createTaxonomy());
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'r@x.io', text: 'secret', isPrivate: true },
    });

    const asInsider = await listComments(bug.id, {}, insider.id);
    const asOutsider = await listComments(bug.id, {}, outsider.id);

    expect([asInsider.total, asOutsider.total]).toEqual([1, 0]);
  });
});
