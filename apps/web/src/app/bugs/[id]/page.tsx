import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import { quoteCommentReply } from '@typezilla/shared';
import {
  addCcAction,
  addCommentAction,
  addDependencyAction,
  updateBugAction,
  removeCcAction,
  removeDependencyAction,
  toggleObsoleteAction,
} from '../../../lib/actions';
import {
  apiAuthed,
  applicableCustomFields,
  currentUser,
  errorMessage,
  type Page,
} from '../../../lib/api';
import { customFieldDisplay } from '../../../lib/customFields';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { Comment } from './Comment';
import { EditForm } from './EditForm';
import { SeeAlso } from './SeeAlso';
import { TimeTrackingWorkInput, isTimeMember } from './TimeTracking';
import { VoteControls } from './VoteControls';
import { ErrorAlert } from '../../ErrorAlert';

interface Bug {
  id: number;
  summary: string;
  status: string;
  resolution: string | null;
  duplicateOfId: number | null;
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
  estimatedTime: number | null;
  remainingTime: number | null;
  actualTime: number | null;
  /** Rendered version for mid-air protection; absent when the version stamp failed. */
  delta_ts?: string;
  updateToken?: string;
}
interface ProductOption {
  id: number;
  name: string;
  votesPerUser: number;
  components: { id: number; name: string }[];
  versions: { id: number; name: string }[];
  milestones: { id: number; name: string }[];
}
interface CommentRow {
  id: number;
  authorEmail: string;
  text: string;
  createdAt: string;
  isMarkdown: boolean;
  tags?: string[];
  collapsed?: boolean;
  canTag?: boolean;
}
interface Attachment {
  id: number;
  filename: string;
  mimeType: string;
  size: number;
  authorEmail: string;
  isObsolete: boolean;
}
interface Activity {
  id: number;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  actorEmail: string;
  createdAt: string;
}
interface Flag {
  id: number;
  flagTypeId: number;
  status: string;
  setterEmail: string;
  requesteeEmail: string | null;
}

export default async function BugPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const t = await getT();
  const locale = await getLocale();
  const { id: idOrAlias } = await params;
  const bugRes = await apiAuthed<Bug>(`/rest/bug/${encodeURIComponent(idOrAlias)}`);
  if (bugRes.status === 404) notFound();
  if (!bugRes.ok) return <p className="error">{errorMessage(bugRes, locale)}</p>;
  const bug = bugRes.body;
  const id = bug.id;
  const [
    comments,
    attachments,
    flags,
    depsRes,
    ccRes,
    historyRes,
    productsRes,
    customFieldDefs,
    seeAlsoRes,
  ] = await Promise.all([
    apiAuthed<Page<CommentRow>>(`/rest/bug/${id}/comment`),
    apiAuthed<Page<Attachment>>(`/rest/bug/${id}/attachment`),
    apiAuthed<Page<Flag>>(`/rest/bug/${id}/flag`),
    apiAuthed<{ blocks: number[]; dependsOn: number[] }>(`/rest/bug/${id}/dependency`),
    apiAuthed<{ data: string[] }>(`/rest/bug/${id}/cc`),
    apiAuthed<Page<Activity>>(`/rest/bug/${id}/history`),
    apiAuthed<Page<ProductOption>>('/rest/product'),
    applicableCustomFields(bug.productId),
    apiAuthed<{ see_also: string[]; enabled: boolean }>(`/rest/bug/${id}/see_also`),
  ]);
  const products = productsRes.body.data ?? [];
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
  // A submitted edit that collided with a concurrent change lands here with
  // the submitted delta, so the page can warn that the edit was not applied.
  const midair = await firstParam(searchParams, 'midair');
  const me = await currentUser();
  // A `?reply=N` link prefills the composer with a Bugzilla-style quoted reply.
  const replyParam = Number(await firstParam(searchParams, 'reply'));
  const replyComment =
    Number.isInteger(replyParam) && replyParam >= 1
      ? comments.body.data?.[replyParam - 1]
      : undefined;
  const replyDefault = replyComment
    ? quoteCommentReply(replyComment.authorEmail, replyParam, replyComment.text)
    : '';

  return (
    <>
      <h1>{t('bug.heading', { id: bug.id })}</h1>
      <h2>{bug.summary}</h2>
      <div className="bug-metadata">
        <section className="meta-group" aria-label={t('bug.meta.status')}>
          <h2 className="meta-group-title">{t('bug.meta.status')}</h2>
          <dl>
            <dt>{t('bug.status')}</dt>
            <dd>
              {bug.status}
              {bug.resolution ? ` ${bug.resolution}` : ''}
            </dd>
          </dl>
        </section>
        <section className="meta-group" aria-label={t('bug.meta.people')}>
          <h2 className="meta-group-title">{t('bug.meta.people')}</h2>
          <dl>
            <dt>{t('bug.reporter')}</dt>
            <dd>{bug.reporterEmail}</dd>
            {bug.assigneeEmail && (
              <>
                <dt>{t('bug.assignee')}</dt>
                <dd>{bug.assigneeEmail}</dd>
              </>
            )}
            {bug.qaContactEmail && (
              <>
                <dt>{t('bug.qaContact')}</dt>
                <dd>{bug.qaContactEmail}</dd>
              </>
            )}
          </dl>
        </section>
        <section className="meta-group" aria-label={t('bug.meta.tracking')}>
          <h2 className="meta-group-title">{t('bug.meta.tracking')}</h2>
          <dl>
            <dt>{t('bug.votes')}</dt>
            <dd>{bug.votesTotal}</dd>
            {milestone && (
              <>
                <dt>{t('bug.targetMilestone')}</dt>
                <dd>{milestone.name}</dd>
              </>
            )}
          </dl>
        </section>
        <section className="meta-group" aria-label={t('bug.meta.attributes')}>
          <h2 className="meta-group-title">{t('bug.meta.attributes')}</h2>
          <dl>
            <dt>{t('bug.severity')}</dt>
            <dd>{bug.severity}</dd>
            <dt>{t('bug.priority')}</dt>
            <dd>{bug.priority}</dd>
            {bug.alias && (
              <>
                <dt>{t('bug.alias')}</dt>
                <dd>{bug.alias}</dd>
              </>
            )}
            {bug.keywords.length > 0 && (
              <>
                <dt>{t('bug.keywords')}</dt>
                <dd>{bug.keywords.join(', ')}</dd>
              </>
            )}
            {setCustomFields.map(([name, value]) => (
              <Fragment key={name}>
                <dt>{customFieldLabels[name] ?? name}</dt>
                <dd>{customFieldDisplay(value)}</dd>
              </Fragment>
            ))}
            {bug.whiteboard && (
              <>
                <dt>{t('bug.whiteboard')}</dt>
                <dd>{bug.whiteboard}</dd>
              </>
            )}
          </dl>
        </section>
      </div>

      <h3>{t('bug.voteHeading')}</h3>
      <VoteControls
        bugId={bug.id}
        productId={bug.productId}
        myVote={myVote}
        initialVotesPerUser={product ? product.votesPerUser : null}
        locale={locale}
      />

      <h3>{t('bug.editHeading')}</h3>
      <ErrorAlert message={error} />
      {midair && <p className="error">{t('bug.midairWarning')}</p>}
      <EditForm
        bug={{ ...bug, deltaTs: bug.delta_ts, updateToken: bug.updateToken }}
        products={products}
        initialFields={customFieldDefs}
        action={updateBugAction.bind(null, {
          id: bug.id,
          productId: bug.productId,
          componentId: bug.componentId,
          versionId: bug.versionId,
          status: bug.status,
          resolution: bug.resolution,
          duplicateOfId: bug.duplicateOfId,
          deltaTs: bug.delta_ts,
          updateToken: bug.updateToken,
        })}
        locale={locale}
        timeMember={isTimeMember(bug)}
      />

      <h3>{t('bug.commentsHeading')}</h3>
      {comments.body.data?.map((c, i) => (
        <Comment
          key={c.id}
          bugId={bug.id}
          index={i}
          canEdit={me?.email === c.authorEmail}
          comment={c}
          t={t}
        />
      ))}

      <h3>{t('bug.attachmentsHeading')}</h3>
      <ul>
        {attachments.body.data?.map((a) => (
          <li key={a.id}>
            <a href={`/api/attachment/${a.id}`}>{a.filename}</a> ({a.mimeType},{' '}
            {t('bug.attachmentSize', { size: a.size })})
            <form
              style={{ display: 'inline' }}
              action={toggleObsoleteAction.bind(null, bug.id, a.id, !a.isObsolete)}
            >
              <button type="submit">
                {a.isObsolete ? t('bug.restore') : t('bug.markObsolete')}
              </button>
            </form>
          </li>
        ))}
      </ul>

      <h3>{t('bug.flagsHeading')}</h3>
      <ul>
        {flags.body.data?.map((f) => (
          <li key={f.id}>
            {t('bug.flag', { flagTypeId: f.flagTypeId, status: f.status, setter: f.setterEmail })}
            {f.requesteeEmail ? ` ${t('bug.flagRequestee', { email: f.requesteeEmail })}` : ''}
          </li>
        ))}
      </ul>

      <h3>{t('bug.addComment')}</h3>
      <form action={addCommentAction.bind(null, bug.id)} className="stack">
        <label>
          {t('bug.commentLabel')}{' '}
          <textarea name="text" rows={4} required defaultValue={replyDefault} />
        </label>
        {isTimeMember(bug) && <TimeTrackingWorkInput t={t} />}
        <button type="submit">{t('bug.addComment')}</button>
      </form>

      <h2>{t('bug.dependenciesHeading')}</h2>
      <a href={`/bugs/${id}/tree`}>{t('bug.dependencyTree')}</a>
      <dl>
        <dt>{t('bug.blocks')}</dt>
        <dd>{blocks.join(', ') || t('bug.none')}</dd>
        <dt>{t('bug.dependsOn')}</dt>
        <dd>{dependsOn.join(', ') || t('bug.none')}</dd>
      </dl>
      <h3>{t('bug.addDependencyHeading')}</h3>
      <form className="stack" action={addDependencyAction.bind(null, bug.id)}>
        <label>
          {t('bug.blockerId')} <input name="blockerId" type="number" min="1" required />
        </label>
        <button type="submit">{t('bug.add')}</button>
      </form>
      {dependsOn.length > 0 && (
        <ul>
          {dependsOn.map((dep) => (
            <li key={dep}>
              {t('bug.depItem', { id: dep })}
              <form
                style={{ display: 'inline' }}
                action={removeDependencyAction.bind(null, bug.id, dep)}
              >
                <button type="submit">{t('bug.remove')}</button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <h2>{t('bug.ccHeading')}</h2>
      {ccList.length > 0 ? (
        <ul>
          {ccList.map((e) => (
            <li key={e}>
              {e}
              <form style={{ display: 'inline' }} action={removeCcAction.bind(null, bug.id, e)}>
                <button type="submit">{t('bug.remove')}</button>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <p>{t('bug.noOneCc')}</p>
      )}
      <form className="stack" action={addCcAction.bind(null, bug.id)}>
        <label>
          {t('bug.addCc')} <input name="email" type="email" />
        </label>
        <button type="submit">{t('bug.add')}</button>
      </form>

      <h2>{t('bug.seeAlsoHeading')}</h2>
      <SeeAlso
        bugId={bug.id}
        links={seeAlsoRes.body?.see_also ?? []}
        enabled={seeAlsoRes.body?.enabled ?? true}
        locale={locale}
      />

      <h2>{t('bug.historyHeading')}</h2>
      {historyRes.body.total === 0 ? (
        <p>{t('bug.noHistory')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('bug.colField')}</th>
              <th>{t('bug.colFrom')}</th>
              <th>{t('bug.colTo')}</th>
              <th>{t('bug.colBy')}</th>
              <th>{t('bug.colWhen')}</th>
            </tr>
          </thead>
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
