import { addMemberSchema, createGroupSchema } from '@typezilla/shared';
import { prisma } from '../db';
import { ConflictError, NotFoundError } from '../errors';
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
