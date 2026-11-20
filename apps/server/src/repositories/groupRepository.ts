import { addMemberSchema, createGroupSchema } from '@typezilla/shared';
import { prisma } from '../db';
import { ConflictError, NotFoundError } from '../errors';
import { requireAdmin } from '../routes/adminGuard';
import { prismaCode } from './prismaErrors';

export async function createGroup(input: unknown): Promise<{ id: number; name: string }> {
  const { name } = createGroupSchema.parse(input);
  try {
    return await prisma.group.create({ data: { name } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('group name already exists');
    throw err;
  }
}

export async function addMember(groupId: number, userId: number): Promise<void> {
  addMemberSchema.parse({ userId });
  if (!(await prisma.group.findUnique({ where: { id: groupId } }))) {
    throw new NotFoundError('group not found');
  }
  if (!(await prisma.user.findUnique({ where: { id: userId } }))) {
    throw new NotFoundError('user not found');
  }
  try {
    await prisma.groupMember.create({ data: { groupId, userId } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('user is already a member');
    throw err;
  }
}

export async function removeMember(groupId: number, userId: number): Promise<void> {
  try {
    await prisma.groupMember.delete({ where: { userId_groupId: { userId, groupId } } });
  } catch (err) {
    if (prismaCode(err) === 'P2025') throw new NotFoundError('membership not found');
    throw err;
  }
}

/**
 * Replaces a bug's group set with the named groups (by name). Unknown names
 * are a 404 and write nothing; the caller records the history. Runs inside the
 * caller's transaction so membership, activity and the bug update commit together.
 */
export async function setBugGroups(
  tx: Pick<typeof prisma, 'bugGroup' | 'group'>,
  bugId: number,
  names: string[],
): Promise<{ before: string[]; after: string[] }> {
  const wanted = [...new Set(names)];
  const before = (
    await tx.bugGroup.findMany({
      where: { bugId },
      include: { group: { select: { name: true } } },
    })
  )
    .map((bg) => bg.group.name)
    .sort();
  const groups = wanted.length
    ? await tx.group.findMany({ where: { name: { in: wanted } }, select: { id: true, name: true } })
    : [];
  const found = new Set(groups.map((g) => g.name));
  const missing = wanted.find((name) => !found.has(name));
  if (missing !== undefined) throw new NotFoundError(`group not found: ${missing}`);
  await tx.bugGroup.deleteMany({ where: { bugId } });
  if (groups.length) {
    await tx.bugGroup.createMany({
      data: groups.map((g) => ({ bugId, groupId: g.id })),
    });
  }
  return { before, after: groups.map((g) => g.name).sort() };
}

/** Admin-only: sets the group's require-MFA policy (members must enroll before login completes). */
export async function setGroupMfaRequirement(
  actorId: number,
  groupId: number,
  requireMfa: boolean,
): Promise<{ id: number; requireMfa: boolean }> {
  await requireAdmin(actorId);
  const group = await prisma.group.findUnique({ where: { id: groupId }, select: { id: true } });
  if (!group) throw new NotFoundError('group not found');
  return prisma.group.update({
    where: { id: groupId },
    data: { requireMfa },
    select: { id: true, requireMfa: true },
  });
}
