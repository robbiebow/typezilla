import { apiAuthed, errorMessage } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

/**
 * Personal bug list (M4 user pages): bugs where the caller is the reporter,
 * assignee, QA contact or CC'd. The API is visibility-gated and stably
 * id-ordered; the page renders one link per bug.
 */

interface PersonalBug {
  id: number;
  summary: string;
  status: string;
  priority: string;
  reporterEmail: string;
  assigneeEmail: string | null;
  qaContactEmail: string | null;
}

const ROLES = ['reporter', 'assignee', 'qa', 'cc'] as const;

const roleLabelKeys: Record<(typeof ROLES)[number], string> = {
  reporter: 'my.roleReporter',
  assignee: 'my.roleAssignee',
  qa: 'my.roleQa',
  cc: 'my.roleCc',
};

export default async function MyBugsPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const roleParam = await firstParam(searchParams, 'role');
  const role = (ROLES as readonly string[]).includes(roleParam ?? '') ? roleParam! : 'reporter';

  const res = await apiAuthed<{
    data: PersonalBug[];
    total: number;
    limit: number;
    offset: number;
  }>(`/rest/user/bugs?role=${role}`);
  const bugs = res.ok ? res.body.data : [];
  const error = res.ok ? undefined : errorMessage(res, locale);

  return (
    <>
      <h1>{t('my.headingBugs')}</h1>
      <ErrorAlert message={error} />
      <form className="stack" method="get">
        <label>
          {t('my.role')}{' '}
          <select name="role" defaultValue={role}>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {t(roleLabelKeys[r])}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">{t('my.filterApply')}</button>
      </form>

      {bugs.length === 0 ? (
        <p>{t('my.noneBugs')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('my.colBug')}</th>
              <th>{t('my.colStatus')}</th>
            </tr>
          </thead>
          <tbody>
            {bugs.map((bug) => (
              <tr key={bug.id}>
                <td>
                  <a href={`/bugs/${bug.id}`}>{bug.summary}</a>
                </td>
                <td>{bug.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
