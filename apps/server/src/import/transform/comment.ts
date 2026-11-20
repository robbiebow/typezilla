import { foldEmail } from './email';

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
  return {
    id: row.comment_id,
    bugId: row.bug_id,
    authorEmail: email === null ? null : foldEmail(email),
    text: row.thetext,
    isPrivate: row.isprivate === 1,
    createdAt: row.bug_when,
    attachId: attachIdFromExtraData(row.type, row.extra_data),
  };
}
