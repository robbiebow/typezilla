import { notFound } from 'next/navigation';
import { apiAuthed, errorMessage, numericIdOrNotFound } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';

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
  const t = await getT();
  const res = await apiAuthed<ToolsResponse>(`/rest/attachment/${id}/tools`);
  if (res.status === 404) notFound();
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  const { attachment, patchText, otherPatches } = res.body;

  return (
    <>
      <h1>
        <a href={`/api/attachment/${attachment.id}`}>{attachment.filename}</a>
        {attachment.isObsolete ? t('attachment.obsolete') : ''}
        {attachment.isPrivate ? t('attachment.private') : ''}
      </h1>
      {attachment.description ? <p>{attachment.description}</p> : null}
      <dl>
        <dt>{t('attachment.bug')}</dt>
        <dd>
          <a href={`/bugs/${attachment.bugId}`}>{attachment.bugId}</a>
        </dd>
        <dt>{t('attachment.author')}</dt>
        <dd>{attachment.authorEmail}</dd>
        <dt>{t('attachment.type')}</dt>
        <dd>
          {attachment.mimeType} ({t('attachment.sizeBytes', { size: attachment.size })})
        </dd>
      </dl>
      {otherPatches.length > 0 && (
        <ul>
          {otherPatches.map((patch) => (
            <li key={patch.id}>
              <a href={`/attachments/${patch.id}`}>{patch.filename}</a>
              {patch.isObsolete ? t('attachment.obsolete') : ''}
              {patch.selected ? t('attachment.previousRevision') : ''}
            </li>
          ))}
        </ul>
      )}
      {patchText !== null && <pre style={{ whiteSpace: 'pre-wrap' }}>{patchText}</pre>}
    </>
  );
}
