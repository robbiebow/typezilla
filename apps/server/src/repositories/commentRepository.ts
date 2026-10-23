import { listCommentsQuerySchema, type ListCommentsQuery } from '@bugzilla/shared';
import { canSeeComment } from '@bugzilla/shared';
import { prisma } from '../db';
import { getInsiderGroupId, getUserGroupIds } from './permissionRepository';

export async function listComments(
  bugId: number,
  query: ListCommentsQuery = {},
  viewerUserId?: number,
) {
  const { limit, offset } = listCommentsQuerySchema.parse(query);
  let where: { bugId: number; isPrivate?: boolean } = { bugId };
  if (viewerUserId !== undefined) {
    const [groupIds, insiderId] = await Promise.all([
      getUserGroupIds(viewerUserId),
      getInsiderGroupId(),
    ]);
    if (!canSeeComment(groupIds, true, insiderId)) where = { bugId, isPrivate: false };
  }
  const [comments, total] = await prisma.$transaction([
    prisma.bugComment.findMany({
      where,
      orderBy: { id: 'asc' },
      take: limit,
      skip: offset,
    }),
    prisma.bugComment.count({ where }),
  ]);
  return { comments, total };
}
