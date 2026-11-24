import { notFound } from 'next/navigation';
import { apiAuthed, errorMessage, numericIdOrNotFound } from '../../../lib/api';
import { getLocale } from '../../../lib/i18n';

interface ToolAttachment {
  id: number;
  bugId: number;
  authorEmail: string;
  filename: string;
  description: string;
  mimeType: string;
  size: number;
  isObsolete: boolean;
  isPrivate: boolean;
  isPatch: boolean;
  createdAt: string;
}

interface SiblingPatch {
  id: number;
  filename: string;
  isObsolete: boolean;
  selected: boolean;
}

interface ToolsResponse {
  attachment: ToolAttachment;
  patchText: string | null;
  otherPatches: SiblingPatch[];
}

/**
 * Attachment view (task 51): metadata, the raw patch text for patches, a
 * download link, and the bug's other patches (newest first, the immediately
 * older one marked) so readers can jump between revisions.
 */
export default async function AttachmentPage({ params }: { params: Promise<{ id: string }> }) {
  const id = numericIdOrNotFound((await params).id);
  const locale = await getLocale();
  const res = await apiAuthed<ToolsResponse>(`/rest/attachment/${id}/tools`);
  if (res.status === 404) notFound();
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  const { attachment, patchText, otherPatches } = res.body;

  return (
    <>
      <h1>
        <a href={`/api/attachment/${attachment.id}`}>{attachment.filename}</a>
        {attachment.isObsolete ? ' (obsolete)' : ''}
        {attachment.isPrivate ? ' (private)' : ''}
      </h1>
      {attachment.description ? <p>{attachment.description}</p> : null}
      <dl>
        <dt>Bug</dt>
        <dd>
          <a href={`/bugs/${attachment.bugId}`}>{attachment.bugId}</a>
        </dd>
        <dt>Author</dt>
        <dd>{attachment.authorEmail}</dd>
        <dt>Type</dt>
        <dd>
          {attachment.mimeType} ({attachment.size} bytes)
        </dd>
      </dl>
      {otherPatches.length > 0 && (
        <ul>
          {otherPatches.map((patch) => (
            <li key={patch.id}>
              <a href={`/attachments/${patch.id}`}>{patch.filename}</a>
              {patch.isObsolete ? ' (obsolete)' : ''}
              {patch.selected ? ' — previous revision' : ''}
            </li>
          ))}
        </ul>
      )}
      {patchText !== null && <pre style={{ whiteSpace: 'pre-wrap' }}>{patchText}</pre>}
    </>
  );
}
