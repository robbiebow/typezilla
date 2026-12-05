/**
 * M2 task 22. Contract for src/import/writers/users.ts (see helpers/importWriters.ts for the shared rules):
 *
 *   writeUsersAndGroups(ctx: WriterContext, input: {
 *     profiles: { userid, login_name, realname, disabledtext }[];
 *     groups: { id, name, description, isbuggroup, userregexp }[];
 *     userGroups: { user_id, group_id, isbless, grant_type }[];
 *     groupGroups: { member_id, grantor_id, grant_type }[];
 *     insiderGroup: string;                    // the source group that becomes 'insider'
 *   }): Promise<void>
 *   - Groups: mapGroup (insiderGroup -> 'insider'); created by name, an existing target group (for
 *     example a core group) is reused. ImportMap 'group'. GROUP_REGEX_IGNORED warnings go to the report.
 *     'admin', 'editbugs' and 'insider' exist after the call even if the source lacks them.
 *   - Users: mapUser. Created with isActive = !disabledtext and passwordHash '!imported'. Rows whose folded
 *     emails are equal merge into ONE user; every source id maps to it ('user' ImportMap). A user whose
 *     folded email already exists in the target is reused and left unchanged.
 *   - Memberships: flattenGroups (transitive, isbless=0, grant_type=0), written as GroupMember rows keyed
 *     by the target user and group ids. Merged duplicate users get the union. Existing rows are not
 *     duplicated. A second call writes nothing: ImportMap rows skip users and groups.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { createUser } from '../helpers/fixtures';
import { importUsers, newCtx, readSource, type Source } from '../helpers/importWriters';

let s: Source;
beforeAll(async () => {
  s = await readSource();
});

const user = (email: string) => prisma.user.findUnique({ where: { email } });
const groupsOf = async (email: string) =>
  (await prisma.groupMember.findMany({ where: { user: { email } }, include: { group: true } }))
    .map((m) => m.group.name)
    .sort();
const mapRow = (entity: string, sourceId: number) =>
  prisma.importMap.findUnique({ where: { entity_sourceId: { entity, sourceId } } });

describe('writeUsersAndGroups: groups (task 22)', () => {
  it('renames the insider source group to insider', async () => {
    await importUsers(newCtx(), s);

    expect(await prisma.group.findUnique({ where: { name: 'insider' } })).not.toBeNull();
    expect(await prisma.group.findUnique({ where: { name: 'insidergroup' } })).toBeNull();
  });

  it('records the renamed group in ImportMap under the source id', async () => {
    await importUsers(newCtx(), s);

    const insider = await prisma.group.findUnique({ where: { name: 'insider' } });
    expect((await mapRow('group', 3))!.targetId).toBe(insider!.id);
  });

  it('creates admin, editbugs and the other source groups by name', async () => {
    await importUsers(newCtx(), s);

    const names = (await prisma.group.findMany({ orderBy: { name: 'asc' } })).map((g) => g.name);
    expect(names).toEqual(['admin', 'editbugs', 'groupA', 'groupB', 'insider']);
  });

  it('reuses an existing target group of the same name instead of duplicating it', async () => {
    const existing = await prisma.group.create({ data: { name: 'editbugs' } });

    await importUsers(newCtx(), s);

    expect(await prisma.group.count({ where: { name: 'editbugs' } })).toBe(1);
    expect((await mapRow('group', 2))!.targetId).toBe(existing.id);
  });
});

describe('writeUsersAndGroups: users (task 22)', () => {
  it('creates users with folded emails', async () => {
    await importUsers(newCtx(), s);

    const emails = (await prisma.user.findMany({ orderBy: { email: 'asc' } })).map((u) => u.email);
    expect(emails).toEqual([
      'alice@example.com',
      'bob@example.com',
      'carol@example.com',
      'dave@example.com',
    ]);
  });

  it('merges users whose emails differ only by case into one user', async () => {
    await importUsers(newCtx(), s);

    expect(await prisma.user.count({ where: { email: 'bob@example.com' } })).toBe(1);
  });

  it('maps both source ids of the merged users to the same target user', async () => {
    await importUsers(newCtx(), s);

    const bob = await user('bob@example.com');
    expect((await mapRow('user', 2))!.targetId).toBe(bob!.id);
    expect((await mapRow('user', 5))!.targetId).toBe(bob!.id);
  });

  it('imports a disabled user as inactive and the others as active', async () => {
    await importUsers(newCtx(), s);

    expect((await user('carol@example.com'))!.isActive).toBe(false);
    expect((await user('alice@example.com'))!.isActive).toBe(true);
  });

  it('gives imported users the unusable password hash', async () => {
    await importUsers(newCtx(), s);

    expect((await user('alice@example.com'))!.passwordHash).toBe('!imported');
  });

  it('reuses a target user that already has the folded email, without duplicating or changing it', async () => {
    const existing = await createUser({ email: 'alice@example.com' });

    await importUsers(newCtx(), s);

    expect(await prisma.user.count({ where: { email: 'alice@example.com' } })).toBe(1);
    expect((await mapRow('user', 1))!.targetId).toBe(existing.id);
    expect((await user('alice@example.com'))!.passwordHash).toBe(existing.passwordHash);
  });

  it('reuses an existing target user when the source email differs only by case', async () => {
    const existing = await createUser({ email: 'bob@example.com' });

    await importUsers(newCtx(), s);

    expect(await prisma.user.count({ where: { email: 'bob@example.com' } })).toBe(1);
    expect((await mapRow('user', 5))!.targetId).toBe(existing.id);
  });

  it('reports one written user per distinct folded email', async () => {
    const ctx = newCtx();

    await importUsers(ctx, s);

    expect(ctx.report.build().entities.user!.written).toBe(4);
  });
});

describe('writeUsersAndGroups: memberships (task 22)', () => {
  it('puts the insider-group member in insider', async () => {
    await importUsers(newCtx(), s);

    expect(await groupsOf('bob@example.com')).toContain('insider');
  });

  it('gives the admin member the admin group', async () => {
    await importUsers(newCtx(), s);

    expect(await groupsOf('alice@example.com')).toEqual(['admin']);
  });

  it('flattens nested groups: a groupA member also joins groupB', async () => {
    await importUsers(newCtx(), s);

    expect(await groupsOf('dave@example.com')).toEqual(['editbugs', 'groupA', 'groupB']);
  });

  it('unions the memberships of merged case-duplicate users', async () => {
    await importUsers(newCtx(), s);

    expect(await groupsOf('bob@example.com')).toEqual(['editbugs', 'insider']);
  });

  it('does not turn a bless-only row into a membership', async () => {
    await importUsers(newCtx(), s);

    expect(await groupsOf('carol@example.com')).toEqual([]);
  });

  it('second call writes nothing and does not duplicate users, groups or memberships', async () => {
    await importUsers(newCtx(), s);
    const counts = () =>
      Promise.all([
        prisma.user.count(),
        prisma.group.count(),
        prisma.groupMember.count(),
        prisma.importMap.count(),
      ]);
    const before = await counts();
    const second = newCtx();

    await importUsers(second, s);

    expect(await counts()).toEqual(before);
    expect(second.report.build().entities.user!.written).toBe(0);
    expect(second.report.build().entities.user!.skipped).toBeGreaterThan(0);
  });
});
