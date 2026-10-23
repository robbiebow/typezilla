import { notFound } from 'next/navigation';
import { addCommentAction } from '../../../lib/actions';
import { apiAuthed, numericIdOrNotFound, errorMessage, type Page } from '../../../lib/api';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface Bug {
  id: number;
  summary: string;
  status: string;
  resolution: string | null;
  severity: string;
  priority: string;
  reporterEmail: string;
  productId: number;
  componentId: number;
  versionId: number;
}
interface Comment { id: number; authorEmail: string; text: string; createdAt: string }
interface Attachment { id: number; filename: string; mimeType: string; size: number; authorEmail: string }
interface Flag { id: number; flagTypeId: number; status: string; setterEmail: string; requesteeEmail: string | null }

export default async function BugPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  numericIdOrNotFound(id);
  const bugRes = await apiAuthed<Bug>(`/rest/bug/${id}`);
  if (bugRes.status === 404) notFound();
  if (!bugRes.ok) return <p className="error">{errorMessage(bugRes)}</p>;
  const bug = bugRes.body;
  const [comments, attachments, flags] = await Promise.all([
    apiAuthed<Page<Comment>>(`/rest/bug/${id}/comment`),
    apiAuthed<Page<Attachment>>(`/rest/bug/${id}/attachment`),
    apiAuthed<Page<Flag>>(`/rest/bug/${id}/flag`),
  ]);
  const error = await firstParam(searchParams, 'error');

  return (
    <>
      <h1>Bug {bug.id}</h1>
      <h2>{bug.summary}</h2>
      <dl>
        <dt>Status</dt><dd>{bug.status}{bug.resolution ? ` ${bug.resolution}` : ''}</dd>
        <dt>Severity</dt><dd>{bug.severity}</dd>
        <dt>Priority</dt><dd>{bug.priority}</dd>
        <dt>Reporter</dt><dd>{bug.reporterEmail}</dd>
      </dl>

      <h3>Comments</h3>
      {comments.body.data?.map((c, i) => (
        <article key={c.id} className="comment">
          <header>Comment {i + 1} by {c.authorEmail} on {new Date(c.createdAt).toISOString()}</header>
          <pre>{c.text}</pre>
        </article>
      ))}

      <h3>Attachments</h3>
      <ul>
        {attachments.body.data?.map((a) => (
          <li key={a.id}>
            <a href={`/api/attachment/${a.id}`}>{a.filename}</a> ({a.mimeType}, {a.size} bytes)
          </li>
        ))}
      </ul>

      <h3>Flags</h3>
      <ul>
        {flags.body.data?.map((f) => (
          <li key={f.id}>
            Flag type {f.flagTypeId}: {f.status} set by {f.setterEmail}
            {f.requesteeEmail ? ` (requestee ${f.requesteeEmail})` : ''}
          </li>
        ))}
      </ul>

      <h3>Add comment</h3>
      <ErrorAlert message={error} />
      <form action={addCommentAction.bind(null, bug.id)} className="stack">
        <label>Comment <textarea name="text" rows={4} required /></label>
        <button type="submit">Add comment</button>
      </form>
    </>
  );
}
