import { foldEmail } from './email';
import type { Warn } from './workflow';

export interface CommentRow {
  comment_id: number;
  bug_id: number;
  who: number;
  bug_when: Date;
  thetext: string;
  isprivate: number;
  type: number;
  /** Bugzilla `longdescs.extra_data`; attachment ids are numeric strings on types 5/6. */
  extra_data?: string | null;
  /** Bugzilla 5.2 time tracking, decimal(7,2); the MySQL driver yields the string verbatim. */
  work_time?: string | null;
}

/**
 * Extracts an attachment id only from Bugzilla's attachment-created (5) and
 * attachment-updated (6) comments. Duplicate-comment types 1/2 also carry a
 * numeric extra_data value (a bug id), so parsing without checking type would
 * create a false attachment relation.
 */
function attachIdFromExtraData(type: number, extraData: string | null | undefined): number | null {
  if ((type !== 5 && type !== 6) || !extraData || !/^[1-9]\d*$/.test(extraData)) return null;
  return Number(extraData);
}

export function mapComment(row: CommentRow, lookups: { userEmail(id: number): string | null }) {
  const email = lookups.userEmail(row.who);
  const workTime = mapCommentWorkTime(row).workTime;
  return {
    id: row.comment_id,
    bugId: row.bug_id,
    authorEmail: email === null ? null : foldEmail(email),
    text: row.thetext,
    isPrivate: row.isprivate === 1,
    createdAt: row.bug_when,
    attachId: attachIdFromExtraData(row.type, row.extra_data),
    ...(workTime !== undefined ? { workTime } : {}),
  };
}

/**
 * Bugzilla 5.2 time tracking (longdescs.work_time): the decimal string passes
 * through unchanged (never through a float), null stays null, '0.00' remains a
 * value, and an absent source column stays undefined so the target field is
 * not fabricated.
 */
export function mapCommentWorkTime(row: { work_time?: string | null }): {
  workTime?: string | null;
} {
  return { workTime: row.work_time };
}

/** A longdescs_tags row, kept verbatim and in source order. */
export interface CommentTagRow {
  comment_id: number;
  tag: string;
}

/**
 * Maps longdescs_tags rows to BugCommentTag inputs. Tags are kept verbatim
 * (no trimming) and in source order; an empty tag is dropped with
 * COMMENT_TAG_EMPTY.
 */
export function mapCommentTags(
  rows: CommentTagRow[],
  warn?: Warn,
): { commentId: number; tag: string }[] {
  const out: { commentId: number; tag: string }[] = [];
  for (const r of rows) {
    if (r.tag === '') {
      warn?.({
        code: 'COMMENT_TAG_EMPTY',
        entity: 'commentTag',
        sourceId: r.comment_id,
        message: `empty tag on comment ${r.comment_id}; not imported`,
      });
      continue;
    }
    out.push({ commentId: r.comment_id, tag: r.tag });
  }
  return out;
}
