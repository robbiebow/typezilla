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
import { inGroupParam } from './paramEffects';
import { isTimeTrackingMember, toTimeStorage } from './timeTrackingRepository';
import { recordActivity } from './activity';
import { getSystemParameterValue } from './systemParameterRepository';

export async function listComments(
  bugId: number,
  query: ListCommentsQuery = {},
  viewerUserId?: number,
) {
  const { limit, offset } = listCommentsQuerySchema.parse(query);
  let where: { bugId: number; isPrivate?: boolean } = { bugId };
  let canSeeTime = true;
  if (viewerUserId !== undefined) {
    const [groupIds, insiderId] = await Promise.all([
      getUserGroupIds(viewerUserId),
      getInsiderGroupId(),
    ]);
    if (!canSeeComment(groupIds, true, insiderId)) where = { bugId, isPrivate: false };
    canSeeTime = await isTimeTrackingMember(viewerUserId);
  }
  const [comments, total] = await prisma.$transaction([
    prisma.bugComment.findMany({
      where,
      include: { tags: { orderBy: { tag: 'asc' } } },
      orderBy: { id: 'asc' },
      take: limit,
      skip: offset,
    }),
    prisma.bugComment.count({ where }),
  ]);
  const collapsedTags = new Set(
    (await getSystemParameterValue('collapsed_comment_tags'))
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
  );
  return {
    comments: comments.map(({ tags, ...comment }) => {
      // Comment work time is redacted for non-members of `timetrackinggroup`.
      const workTime = (comment as { workTime: unknown }).workTime;
      const visible = canSeeTime
        ? workTime == null
          ? null
          : Number(workTime)
        : null;
      const shaped = { ...comment, workTime: visible };
      if (tags.length === 0) return shaped;
      const names = tags.map((row) => row.tag);
      return {
        ...shaped,
        tags: names,
        collapsed: names.some((tag) => collapsedTags.has(tag)),
      };
    }),
    total,
  };
}

/** The comment's work time as an API value: a number for time-group members, null otherwise. */
async function shapeWorkTime(comment: { workTime: string | null }, userId: number) {
  if (!(await isTimeTrackingMember(userId))) return null;
  return comment.workTime == null ? null : Number(comment.workTime);
}

export async function editComment(commentId: number, userId: number, patch: EditCommentInput) {
  const data = editCommentSchema.parse(patch);
  if (data.text === undefined && data.isPrivate === undefined && data.tags === undefined) {
    throw new ValidationError('edit patch must change text, isPrivate or tags');
  }
  const [comment, user] = await Promise.all([
    prisma.bugComment.findUnique({ where: { id: commentId } }),
    prisma.user.findUnique({ where: { id: userId } }),
  ]);
  if (!comment) throw new NotFoundError('comment not found');
  if ((data.text !== undefined || data.isPrivate !== undefined) && (!user || user.email !== comment.authorEmail)) {
    throw new ForbiddenError('only the author may edit this comment');
  }
  if (data.tags !== undefined && !(await inGroupParam('comment_taggers_group', await getUserGroupIds(userId)))) {
    throw new ForbiddenError('only the configured group may tag comments');
  }
  if (data.isPrivate === true) {
    const [groupIds, insiderId] = await Promise.all([getUserGroupIds(userId), getInsiderGroupId()]);
    if (!canSeeComment(groupIds, true, insiderId)) {
      throw new ForbiddenError('only insiders may make a comment private');
    }
  }
  if (data.tags === undefined) {
    const updated = await prisma.bugComment.update({
      where: { id: commentId },
      data: { text: data.text, isPrivate: data.isPrivate },
    });
    return { ...updated, workTime: await shapeWorkTime(updated, userId) };
  }
  const { tags, ...scalar } = data;
  return prisma.$transaction(async (tx) => {
    const updated = await tx.bugComment.update({ where: { id: commentId }, data: scalar });
    await tx.bugCommentTag.deleteMany({ where: { commentId } });
    if (tags.length > 0) {
      await tx.bugCommentTag.createMany({
        data: [...new Set(tags)].map((tag) => ({ commentId, tag })),
      });
    }
    return {
      ...updated,
      tags: [...new Set(tags)],
      workTime: await shapeWorkTime(updated, userId),
    };
  });
}

export async function addComment(
  bugId: number,
  authorEmail: string,
  text: string,
  isPrivate = false,
  workTime?: number,
  actorUserId?: number,
) {
  const bug = await prisma.bug.findUnique({ where: { id: bugId } });
  if (!bug) throw new NotFoundError('bug not found');
  // Work time is refused (before any write) to callers outside the configured
  // time-tracking group.
  if (workTime !== undefined && !(await isTimeTrackingMember(actorUserId ?? 0))) {
    throw new ForbiddenError('not allowed to log work time');
  }
  const comment = await prisma.$transaction(async (tx) => {
    const created = await tx.bugComment.create({
      data: { bugId, authorEmail, text, isPrivate, ...(workTime !== undefined && { workTime: toTimeStorage(workTime) }) },
    });
    if (workTime !== undefined) {
      // Canonicalize to the stored two-decimal form so history matches the column.
      await recordActivity(tx, bugId, authorEmail, 'workTime', null, toTimeStorage(workTime));
    }
    return created;
  });
  if (!isPrivate) await sendBugMail(bugId, authorEmail, [], 'COMMENT', text).catch((err: unknown) => {
    console.error('[bugmail] failed to send comment notification for bug %d: %s', bugId, err);
  });
  return {
    ...comment,
    workTime: workTime === undefined ? null : workTime,
  };
}
