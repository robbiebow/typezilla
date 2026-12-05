import { mapUser, type ProfileRow } from '../transform/user';
import {
  flattenGroups,
  mapGroup,
  type GroupGroupRow,
  type GroupRow,
  type UserGroupRow,
} from '../transform/groups';
import { loadMap, lookupMap, recordMap, type WriterContext } from './context';

export interface UsersInput {
  profiles: ProfileRow[];
  groups: GroupRow[];
  userGroups: UserGroupRow[];
  groupGroups: GroupGroupRow[];
  insiderGroup: string;
}

const CORE_GROUPS = ['admin', 'editbugs', 'insider'];

export async function writeUsersAndGroups(ctx: WriterContext, input: UsersInput): Promise<void> {
  const { prisma, report } = ctx;
  const warn = report.warn.bind(report);

  for (const name of CORE_GROUPS)
    await prisma.group.upsert({ where: { name }, update: {}, create: { name } });

  for (const row of input.groups) {
    if ((await lookupMap(prisma, 'group', row.id)) !== null) {
      report.skipped('group');
      continue;
    }
    const { name } = mapGroup(row, input.insiderGroup, warn);
    const existing = await prisma.group.findUnique({ where: { name } });
    const group = existing ?? (await prisma.group.create({ data: { name } }));
    await recordMap(prisma, 'group', row.id, group.id);
    if (existing) report.skipped('group');
    else report.written('group');
  }

  for (const profile of input.profiles) {
    if ((await lookupMap(prisma, 'user', profile.userid)) !== null) {
      report.skipped('user');
      continue;
    }
    const u = mapUser(profile);
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    const user =
      existing ??
      (await prisma.user.create({
        data: {
          email: u.email,
          passwordHash: u.passwordHash,
          isActive: u.isActive,
          realName: u.realName,
          disabledText: u.disabledText,
        },
      }));
    await recordMap(prisma, 'user', profile.userid, user.id);
    if (existing) report.skipped('user');
    else report.written('user');
  }

  const users = await loadMap(prisma, 'user');
  const groups = await loadMap(prisma, 'group');
  const data: { userId: number; groupId: number }[] = [];
  const seen = new Set<string>();
  for (const [sourceUser, sourceGroups] of flattenGroups(input.userGroups, input.groupGroups)) {
    const userId = users.get(sourceUser);
    if (userId === undefined) continue;
    for (const g of sourceGroups) {
      const groupId = groups.get(g);
      if (groupId === undefined || seen.has(`${userId}:${groupId}`)) continue;
      seen.add(`${userId}:${groupId}`);
      data.push({ userId, groupId });
    }
  }
  const { count } = await prisma.groupMember.createMany({ data, skipDuplicates: true });
  report.written('membership', count);
  report.skipped('membership', data.length - count);
}
