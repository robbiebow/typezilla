import { listCommentsQuerySchema, type ListCommentsQuery } from '@bugzilla/shared';
import { prisma } from '../db';

export async function listComments(bugId: number, query: ListCommentsQuery = {}) {
  const { limit, offset } = listCommentsQuerySchema.parse(query);
  const [comments, total] = await prisma.$transaction([
    prisma.bugComment.findMany({
      where: { bugId },
      orderBy: { id: 'asc' },
      take: limit,
      skip: offset,
    }),
    prisma.bugComment.count({ where: { bugId } }),
  ]);
  return { comments, total };
}
