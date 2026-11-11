import {
  editCommentSchema,
  listCommentsQuerySchema,
  type EditCommentInput,
  type ListCommentsQuery,
} from '@typezilla/shared';
import { canSeeComment } from '@typezilla/shared';
import { prisma } from '../db';
import { sendBugMail } from '../notifications/bugmail';
import { ForbiddenError, NotFoundError, ValidationError } from '../errors';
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

export async function editComment(commentId: number, userId: number, patch: EditCommentInput) {
  const data = editCommentSchema.parse(patch);
  if (data.text === undefined && data.isPrivate === undefined) {
    throw new ValidationError('edit patch must change text or isPrivate');
  }
  const [comment, user] = await Promise.all([
    prisma.bugComment.findUnique({ where: { id: commentId } }),
    prisma.user.findUnique({ where: { id: userId } }),
  ]);
  if (!comment) throw new NotFoundError('comment not found');
  if (!user || user.email !== comment.authorEmail) {
    throw new ForbiddenError('only the author may edit this comment');
  }
  if (data.isPrivate === true) {
    const [groupIds, insiderId] = await Promise.all([getUserGroupIds(userId), getInsiderGroupId()]);
    if (!canSeeComment(groupIds, true, insiderId)) {
      throw new ForbiddenError('only insiders may make a comment private');
    }
  }
  return prisma.bugComment.update({ where: { id: commentId }, data });
}

export async function addComment(
  bugId: number,
  authorEmail: string,
  text: string,
  isPrivate = false,
) {
  const bug = await prisma.bug.findUnique({ where: { id: bugId } });
  if (!bug) throw new NotFoundError('bug not found');
  const comment = await prisma.bugComment.create({
    data: { bugId, authorEmail, text, isPrivate },
  });
  if (!isPrivate) await sendBugMail(bugId, authorEmail, [], 'COMMENT', text).catch((err: unknown) => {
    console.error('[bugmail] failed to send comment notification for bug %d: %s', bugId, err);
  });
  return comment;
}
