import { foldEmail } from './email';

export interface AttachmentRow {
  attach_id: number;
  bug_id: number;
  description: string;
  mimetype: string;
  filename: string;
  submitter_id: number;
  creation_ts: Date;
  isobsolete: number;
  isprivate: number;
  ispatch?: number;
}

export function mapAttachment(
  row: AttachmentRow,
  lookups: { userEmail(id: number): string | null },
) {
  const email = lookups.userEmail(row.submitter_id);
  return {
    id: row.attach_id,
    bugId: row.bug_id,
    filename: row.filename,
    mimeType: row.mimetype,
    authorEmail: email === null ? null : foldEmail(email),
    isObsolete: row.isobsolete === 1,
    isPrivate: row.isprivate === 1,
    isPatch: row.ispatch === 1,
    description: row.description,
    createdAt: row.creation_ts,
  };
}
