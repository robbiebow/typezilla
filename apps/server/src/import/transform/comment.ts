import { foldEmail } from './email';

export interface CommentRow {
  comment_id: number;
  bug_id: number;
  who: number;
  bug_when: Date;
  thetext: string;
  isprivate: number;
  type: number;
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
  };
}
