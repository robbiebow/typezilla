import { prisma } from '../db';
import { ConflictError, NotFoundError } from '../errors';
import { prismaCode } from './prismaErrors';

const SELECT = { id: true, email: true, isActive: true, realName: true, lastSeenAt: true } as const;

const present = (u: {
  id: number;
  email: string;
  isActive: boolean;
  realName: string | null;
  lastSeenAt: Date | null;
}) => ({
  id: u.id,
  email: u.email,
  isActive: u.isActive,
  realname: u.realName ?? '',
  lastSeenAt: u.lastSeenAt,
});

export async function searchUsers(search?: string) {
  const rows = await prisma.user.findMany({
    where: search ? { email: { contains: search } } : undefined,
    select: SELECT,
    orderBy: { id: 'asc' },
  });
  return rows.map(present);
}

export async function updateUser(
  id: number,
  input: { email?: string; isActive?: boolean; realname?: string },
) {
  if (!(await prisma.user.findUnique({ where: { id }, select: { id: true } }))) {
    throw new NotFoundError('user not found');
  }
  try {
    const row = await prisma.user.update({
      where: { id },
      data: { email: input.email, isActive: input.isActive, realName: input.realname },
      select: SELECT,
    });
    return present(row);
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('email already in use');
    throw err;
  }
}

/** Deletes a user unless a bug still references them; clears sessions, keys and memberships. */
export async function deleteUser(id: number): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id }, select: { email: true } });
  if (!user) throw new NotFoundError('user not found');
  const referenced = await prisma.bug.count({
    where: {
      OR: [
        { reporterEmail: user.email },
        { assigneeEmail: user.email },
        { qaContactEmail: user.email },
      ],
    },
  });
  if (referenced > 0) throw new ConflictError('user is still referenced by bugs');
  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId: id } }),
    prisma.apiKey.deleteMany({ where: { userId: id } }),
    prisma.groupMember.deleteMany({ where: { userId: id } }),
    prisma.user.delete({ where: { id } }),
  ]);
}
