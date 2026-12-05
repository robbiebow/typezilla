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
import { getInsiderGroupId, getUserGroupIds, isInsider } from './permissionRepository';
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
  let canTag = false;
  if (viewerUserId !== undefined) {
    const [groupIds, insiderId] = await Promise.all([
      getUserGroupIds(viewerUserId),
      getInsiderGroupId(),
    ]);
    if (!canSeeComment(groupIds, true, insiderId)) where = { bugId, isPrivate: false };
    canSeeTime = await isTimeTrackingMember(viewerUserId);
    canTag = await inGroupParam('comment_taggers_group', groupIds);
  }
  // The tag read state (tags/collapsed/canTag) only exists while a tagger group
  // is configured; otherwise the fields are omitted entirely.
  const taggingEnabled = (await getSystemParameterValue('comment_taggers_group')) !== '';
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
  // Collapse tags match case-insensitively, mirroring Bugzilla's folded comparison.
  const collapsedTags = new Set(
    (await getSystemParameterValue('collapsed_comment_tags'))
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean),
  );
  return {
    comments: comments.map(({ tags, ...comment }) => {
      // Comment work time is redacted for non-members of `timetrackinggroup`.
      const workTime = (comment as { workTime: unknown }).workTime;
      const visible = canSeeTime ? (workTime == null ? null : Number(workTime)) : null;
      const shaped = { ...comment, workTime: visible };
      if (!taggingEnabled) return shaped;
      const names = tags.map((row) => row.tag);
      return {
        ...shaped,
        tags: names,
        collapsed: names.some((tag) => collapsedTags.has(tag.toLowerCase())),
        canTag,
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

export async function editComment(
  commentId: number,
  userId: number,
  patch: EditCommentInput,
  bugId?: number,
) {
  const data = editCommentSchema.parse(patch);
  if (
    data.text === undefined &&
    data.isPrivate === undefined &&
    data.isMarkdown === undefined &&
    data.tags === undefined
  ) {
    throw new ValidationError('edit patch must change text, isPrivate, isMarkdown or tags');
  }
  const [comment, user, groupIds, insiderId] = await Promise.all([
    prisma.bugComment.findUnique({ where: { id: commentId } }),
    prisma.user.findUnique({ where: { id: userId } }),
    getUserGroupIds(userId),
    getInsiderGroupId(),
  ]);
  // Route callers pass the requested bug so cross-bug edits and non-insider
  // access to private comments fail closed as "not found" (no existence leak).
  if (!comment || (bugId !== undefined && comment.bugId !== bugId)) {
    throw new NotFoundError('comment not found');
  }
  if (comment.isPrivate && !canSeeComment(groupIds, true, insiderId)) {
    throw new NotFoundError('comment not found');
  }
  const isAuthor = user !== null && user.email === comment.authorEmail;
  if (
    (data.text !== undefined || data.isPrivate !== undefined || data.isMarkdown !== undefined) &&
    !isAuthor
  ) {
    throw new ForbiddenError('only the author may edit this comment');
  }
  if (data.tags !== undefined && !(await inGroupParam('comment_taggers_group', groupIds))) {
    throw new ForbiddenError('only the configured group may tag comments');
  }
  if (data.isPrivate === true && !canSeeComment(groupIds, true, insiderId)) {
    throw new ForbiddenError('only insiders may make a comment private');
  }
  if (data.tags === undefined) {
    const updated = await prisma.bugComment.update({
      where: { id: commentId },
      data: { text: data.text, isPrivate: data.isPrivate, isMarkdown: data.isMarkdown },
    });
    return { ...updated, workTime: await shapeWorkTime(updated, userId) };
  }
  const { tags, ...scalar } = data;
  const nextTags = [...new Set(tags)];
  return prisma.$transaction(async (tx) => {
    // One history row per actual addition/removal (no-op retags write none);
    // tag history on a private comment stays insider-only.
    const updated = await replaceTagsInTx(tx, comment, nextTags, user!.email, scalar);
    return {
      ...updated,
      tags: nextTags,
      workTime: await shapeWorkTime(updated, userId),
    };
  });
}

/**
 * Replaces the comment's tag rows with `nextTags` inside the caller's
 * transaction and records one activity row per actual addition/removal.
 * Returns the updated comment row.
 */
async function replaceTagsInTx(
  tx: Pick<typeof prisma, 'bugComment' | 'bugCommentTag' | 'bugActivity'>,
  comment: { id: number; bugId: number; isPrivate: boolean },
  nextTags: string[],
  actorEmail: string,
  data: { text?: string; isPrivate?: boolean; isMarkdown?: boolean } = {},
) {
  const currentRows = await tx.bugCommentTag.findMany({
    where: { commentId: comment.id },
    select: { tag: true },
  });
  const currentTags = new Set(currentRows.map((row) => row.tag));
  const added = nextTags.filter((tag) => !currentTags.has(tag));
  const removed = [...currentTags].filter((tag) => !nextTags.includes(tag));
  const updated = await tx.bugComment.update({ where: { id: comment.id }, data });
  await tx.bugCommentTag.deleteMany({ where: { commentId: comment.id } });
  if (nextTags.length > 0) {
    await tx.bugCommentTag.createMany({
      data: nextTags.map((tag) => ({ commentId: comment.id, tag })),
    });
  }
  for (const tag of added) {
    await recordActivity(
      tx,
      comment.bugId,
      actorEmail,
      'comment_tag',
      null,
      tag,
      undefined,
      comment.isPrivate,
    );
  }
  for (const tag of removed) {
    await recordActivity(
      tx,
      comment.bugId,
      actorEmail,
      'comment_tag',
      tag,
      null,
      undefined,
      comment.isPrivate,
    );
  }
  return updated;
}

/**
 * Adds and removes tags on a comment (Bugzilla `Bug.update_comment_tags`):
 * the caller must be in the configured `comment_taggers_group`. The read-
 * compute-write runs in one transaction, locking the comment row first so
 * concurrent updates on the same comment serialize instead of losing writes
 * (or deadlocking on the tag rows). `bugId` scopes the edit to the comment's
 * own bug: a missing comment or a cross-bug reference fails closed as "not
 * found" (no existence leak), as does a private comment for non-insiders.
 */
export async function updateCommentTags(
  commentId: number,
  userId: number,
  add: string[],
  remove: string[],
  bugId?: number,
): Promise<string[]> {
  const [user, groupIds, insiderId] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { email: true } }),
    getUserGroupIds(userId),
    getInsiderGroupId(),
  ]);
  if (!(await inGroupParam('comment_taggers_group', groupIds)))
    throw new ForbiddenError('only the configured group may tag comments');
  return prisma.$transaction(async (tx) => {
    // Lock the comment row before reading its tags: the tag read below is the
    // committed state, so the add/remove computation cannot lose a write from
    // a concurrent tag update.
    await tx.$queryRaw`SELECT id FROM BugComment WHERE id = ${commentId} FOR UPDATE`;
    const comment = await tx.bugComment.findUnique({
      where: { id: commentId },
      include: { tags: { select: { tag: true } } },
    });
    if (!comment || (bugId !== undefined && comment.bugId !== bugId)) {
      throw new NotFoundError('comment not found');
    }
    if (comment.isPrivate && !canSeeComment(groupIds, true, insiderId)) {
      throw new NotFoundError('comment not found');
    }
    const current = new Set(comment.tags.map((row) => row.tag));
    const removeSet = new Set(remove);
    const next = [...new Set([...current, ...add])].filter((tag) => !removeSet.has(tag));
    // Same per-comment tag rules as editComment (max 32 tags, 64 chars each).
    editCommentSchema.parse({ tags: next });
    await replaceTagsInTx(tx, comment, next, user!.email);
    return next;
  });
}

/** Maximum number of tags a single search returns. */
export const SEARCH_COMMENT_TAGS_LIMIT_CAP = 100;

/**
 * Searches comment tags by substring (Bugzilla `Bug.search_comment_tags`):
 * the caller must be in the configured `comment_taggers_group`. LIKE wildcards
 * in the query match literally (they are escaped), and the result is capped
 * at {@link SEARCH_COMMENT_TAGS_LIMIT_CAP}. Returns the distinct matching tag
 * names.
 */
export async function searchCommentTags(
  query: string,
  userId: number,
  limit: number,
): Promise<string[]> {
  const groupIds = await getUserGroupIds(userId);
  if (!(await inGroupParam('comment_taggers_group', groupIds)))
    throw new ForbiddenError('only the configured group may tag comments');
  const pattern = `%${query.replace(/[\\%_!]/g, (ch) => `!${ch}`)}%`;
  const rows = await prisma.$queryRaw<
    { tag: string }[]
  >`SELECT DISTINCT tag FROM BugCommentTag WHERE tag LIKE ${pattern} ESCAPE '!' ORDER BY tag LIMIT ${Math.min(
    Math.max(limit, 0),
    SEARCH_COMMENT_TAGS_LIMIT_CAP,
  )}`;
  return rows.map((row) => row.tag);
}

export async function addComment(
  bugId: number,
  authorEmail: string,
  text: string,
  isPrivate = false,
  workTime?: number,
  actorUserId?: number,
  isMarkdown = false,
) {
  const bug = await prisma.bug.findUnique({ where: { id: bugId } });
  if (!bug) throw new NotFoundError('bug not found');
  // Work time is refused (before any write) to callers outside the configured
  // time-tracking group.
  if (workTime !== undefined && !(await isTimeTrackingMember(actorUserId ?? 0))) {
    throw new ForbiddenError('not allowed to log work time');
  }
  // Bugzilla 5.2 ignores the private flag for users who cannot see private
  // comments: the private action is never granted, so the comment is stored
  // public (and stays visible to its author). Unknown callers fail closed.
  const effectivePrivate = isPrivate && actorUserId !== undefined && (await isInsider(actorUserId));
  const comment = await prisma.$transaction(async (tx) => {
    const created = await tx.bugComment.create({
      data: {
        bugId,
        authorEmail,
        text,
        isPrivate: effectivePrivate,
        isMarkdown,
        ...(workTime !== undefined && { workTime: toTimeStorage(workTime) }),
      },
    });
    if (workTime !== undefined) {
      // Canonicalize to the stored two-decimal form so history matches the column.
      await recordActivity(tx, bugId, authorEmail, 'workTime', null, toTimeStorage(workTime));
    }
    return created;
  });
  if (!effectivePrivate)
    await sendBugMail(bugId, authorEmail, [], 'COMMENT', text).catch((err: unknown) => {
      console.error('[bugmail] failed to send comment notification for bug %d: %s', bugId, err);
    });
  return {
    ...comment,
    workTime: workTime === undefined ? null : workTime,
  };
}
