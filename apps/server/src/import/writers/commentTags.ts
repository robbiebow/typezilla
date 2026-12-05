import { loadMap, type WriterContext } from './context';

/** longdescs_tags rows mapped by transform/comment.ts mapCommentTags (source comment ids). */
export interface CommentTagInput {
  rows: { commentId: number; tag: string }[];
}

/**
 * Writes BugCommentTag rows for mapped longdescs_tags rows. Comment ids are
 * resolved through the 'comment' ImportMap (comments keep their source ids);
 * unmapped comments are skipped with ORPHAN_ROW. Writes with skipDuplicates so
 * a re-run adds nothing.
 */
export async function writeCommentTags(ctx: WriterContext, input: CommentTagInput): Promise<void> {
  const { prisma, report } = ctx;
  if (input.rows.length === 0) return;
  const map = await loadMap(prisma, 'comment');
  const data: { commentId: number; tag: string }[] = [];
  for (const r of input.rows) {
    const commentId = map.get(r.commentId);
    if (commentId === undefined) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'commentTag',
        sourceId: r.commentId,
        message: `comment tag row references a comment that was not imported`,
      });
      report.skipped('commentTag');
      continue;
    }
    data.push({ commentId, tag: r.tag });
  }
  if (data.length === 0) return;
  const { count } = await prisma.bugCommentTag.createMany({ data, skipDuplicates: true });
  if (count > 0) report.written('commentTag', count);
  else report.skipped('commentTag', data.length);
}
