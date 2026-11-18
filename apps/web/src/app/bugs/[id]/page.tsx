import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import {
  addCcAction,
  addCommentAction,
  addDependencyAction,
  updateBugAction,
  editCommentAction,
  removeCcAction,
  removeDependencyAction,
  toggleObsoleteAction,
} from '../../../lib/actions';
import { apiAuthed, applicableCustomFields, currentUser, errorMessage, type Page } from '../../../lib/api';
import { customFieldDisplay } from '../../../lib/customFields';
import { firstParam, type SearchParams } from '../../../lib/search';
import { CustomFieldInputs } from '../customFieldInputs';
import { VoteControls } from './VoteControls';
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
  assigneeEmail: string | null;
  qaContactEmail: string | null;
  alias: string | null;
  whiteboard: string | null;
  targetMilestoneId: number | null;
  keywords: string[];
  customFields: Record<string, unknown>;
  votesTotal: number;
  myVote: number;
}
interface ProductWithMilestones { id: number; votesPerUser: number; milestones: { id: number; name: string }[] }
interface Comment { id: number; authorEmail: string; text: string; createdAt: string }
interface Attachment { id: number; filename: string; mimeType: string; size: number; authorEmail: string; isObsolete: boolean }
interface Activity {
  id: number;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  actorEmail: string;
  createdAt: string;
}
interface Flag { id: number; flagTypeId: number; status: string; setterEmail: string; requesteeEmail: string | null }

export default async function BugPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const { id: idOrAlias } = await params;
  const bugRes = await apiAuthed<Bug>(`/rest/bug/${encodeURIComponent(idOrAlias)}`);
  if (bugRes.status === 404) notFound();
  if (!bugRes.ok) return <p className="error">{errorMessage(bugRes)}</p>;
  const bug = bugRes.body;
  const id = bug.id;
  const [comments, attachments, flags, depsRes, ccRes, historyRes, productsRes, customFieldDefs] = await Promise.all([
    apiAuthed<Page<Comment>>(`/rest/bug/${id}/comment`),
    apiAuthed<Page<Attachment>>(`/rest/bug/${id}/attachment`),
    apiAuthed<Page<Flag>>(`/rest/bug/${id}/flag`),
    apiAuthed<{ blocks: number[]; dependsOn: number[] }>(`/rest/bug/${id}/dependency`),
    apiAuthed<{ data: string[] }>(`/rest/bug/${id}/cc`),
    apiAuthed<Page<Activity>>(`/rest/bug/${id}/history`),
    apiAuthed<Page<ProductWithMilestones>>('/rest/product'),
    applicableCustomFields(bug.productId),
  ]);
  const customFieldLabels = Object.fromEntries(customFieldDefs.map((f) => [f.name, f.label]));
  const setCustomFields = Object.entries(bug.customFields ?? {}).filter(
    ([, v]) => v !== null && v !== undefined && !(Array.isArray(v) && v.length === 0),
  );
  const product = productsRes.body.data?.find((p) => p.id === bug.productId);
  const milestones = product?.milestones ?? [];
  const milestone = milestones.find((m) => m.id === bug.targetMilestoneId);
  const blocks = depsRes.body.blocks ?? [];
  const dependsOn = depsRes.body.dependsOn ?? [];
  const ccList = ccRes.body.data ?? [];
  const history = historyRes.body.data ?? [];
  const myVote = bug.myVote ?? 0;
  const error = await firstParam(searchParams, 'error');
  const me = await currentUser();

  return (
    <>
      <h1>Bug {bug.id}</h1>
      <h2>{bug.summary}</h2>
      <dl>
        <dt>Status</dt><dd>{bug.status}{bug.resolution ? ` ${bug.resolution}` : ''}</dd>
        <dt>Votes</dt><dd>{bug.votesTotal}</dd>
        <dt>Severity</dt><dd>{bug.severity}</dd>
        <dt>Priority</dt><dd>{bug.priority}</dd>
        <dt>Reporter</dt><dd>{bug.reporterEmail}</dd>
        {bug.alias && <><dt>Alias</dt><dd>{bug.alias}</dd></>}
        {bug.keywords.length > 0 && <><dt>Keywords</dt><dd>{bug.keywords.join(', ')}</dd></>}
        {setCustomFields.map(([name, value]) => (
          <Fragment key={name}>
            <dt>{customFieldLabels[name] ?? name}</dt>
            <dd>{customFieldDisplay(value)}</dd>
          </Fragment>
        ))}
        {bug.assigneeEmail && <><dt>Assignee</dt><dd>{bug.assigneeEmail}</dd></>}
        {bug.qaContactEmail && <><dt>QA contact</dt><dd>{bug.qaContactEmail}</dd></>}
        {bug.whiteboard && <><dt>Whiteboard</dt><dd>{bug.whiteboard}</dd></>}
        {milestone && <><dt>Target milestone</dt><dd>{milestone.name}</dd></>}
      </dl>

      <h3>Vote</h3>
      <VoteControls
        bugId={bug.id}
        productId={bug.productId}
        myVote={myVote}
        initialVotesPerUser={product ? product.votesPerUser : null}
      />

      <h3>Edit bug</h3>
      <ErrorAlert message={error} />
      <form action={updateBugAction.bind(null, bug.id, bug.productId)} className="stack">
        <label>Assignee <input name="assigneeEmail" type="email" defaultValue={bug.assigneeEmail ?? ''} /></label>
        <label>QA contact <input name="qaContactEmail" type="email" defaultValue={bug.qaContactEmail ?? ''} /></label>
        <label>Whiteboard <input name="whiteboard" defaultValue={bug.whiteboard ?? ''} /></label>
        <label>
          Target milestone
          <select name="targetMilestoneId" defaultValue={bug.targetMilestoneId ?? ''}>
            <option value="">(none)</option>
            {milestones.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        <CustomFieldInputs fields={customFieldDefs} values={bug.customFields} />
        <button type="submit">Save changes</button>
      </form>

      <h3>Comments</h3>
      {comments.body.data?.map((c, i) => (
        <article key={c.id} className="comment">
          <header>Comment {i + 1} by {c.authorEmail} on {new Date(c.createdAt).toISOString()}</header>
          <pre>{c.text}</pre>
          {me?.email === c.authorEmail && (
            <form className="stack" action={editCommentAction.bind(null, bug.id, c.id)}>
              <label>Edit <textarea name="text" defaultValue={c.text} /></label>
              <button type="submit">Save</button>
            </form>
          )}
        </article>
      ))}

      <h3>Attachments</h3>
      <ul>
        {attachments.body.data?.map((a) => (
          <li key={a.id}>
            <a href={`/api/attachment/${a.id}`}>{a.filename}</a> ({a.mimeType}, {a.size} bytes)
            <form style={{ display: 'inline' }} action={toggleObsoleteAction.bind(null, bug.id, a.id, !a.isObsolete)}>
              <button type="submit">{a.isObsolete ? 'Restore' : 'Obsolete'}</button>
            </form>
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
      <form action={addCommentAction.bind(null, bug.id)} className="stack">
        <label>Comment <textarea name="text" rows={4} required /></label>
        <button type="submit">Add comment</button>
      </form>

      <h2>Dependencies</h2>
      <dl>
        <dt>Blocks</dt><dd>{blocks.join(', ') || 'none'}</dd>
        <dt>Depends on</dt><dd>{dependsOn.join(', ') || 'none'}</dd>
      </dl>
      <h3>Add dependency (this bug depends on)</h3>
      <form className="stack" action={addDependencyAction.bind(null, bug.id)}>
        <label>Blocker bug ID <input name="blockerId" type="number" min="1" required /></label>
        <button type="submit">Add</button>
      </form>
      {dependsOn.length > 0 && (
        <ul>
          {dependsOn.map((dep) => (
            <li key={dep}>
              Bug {dep}
              <form style={{ display: 'inline' }} action={removeDependencyAction.bind(null, bug.id, dep)}>
                <button type="submit">Remove</button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <h2>CC</h2>
      {ccList.length > 0 ? (
        <ul>
          {ccList.map((e) => (
            <li key={e}>
              {e}
              <form style={{ display: 'inline' }} action={removeCcAction.bind(null, bug.id, e)}>
                <button type="submit">Remove</button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p>No-one CC&apos;d</p>
      )}
      <form className="stack" action={addCcAction.bind(null, bug.id)}>
        <label>Add CC <input name="email" type="email" /></label>
        <button type="submit">Add</button>
      </form>

      <h2>History</h2>
      {historyRes.body.total === 0 ? (
        <p>No history</p>
      ) : (
        <table>
          <thead><tr><th>Field</th><th>From</th><th>To</th><th>By</th><th>When</th></tr></thead>
          <tbody>
            {history.map((e) => (
              <tr key={e.id}>
                <td>{e.field}</td>
                <td>{e.oldValue ?? ''}</td>
                <td>{e.newValue ?? ''}</td>
                <td>{e.actorEmail}</td>
                <td>{new Date(e.createdAt).toISOString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
