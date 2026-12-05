import { apiAuthed, errorMessage } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

/**
 * Personal flag requests (M4 user pages): the requests the caller made
 * (requester) or that are assigned to them (requestee), same visibility gate
 * as the request queue.
 */

interface PersonalRequest {
  id: number;
  type: string;
  status: string;
  bugId: number;
  bugSummary: string;
  requester: string;
  requestee: string | null;
}

const ROLES = ['requester', 'requestee'] as const;

const roleLabelKeys: Record<(typeof ROLES)[number], string> = {
  requester: 'my.roleRequester',
  requestee: 'my.roleRequestee',
};

export default async function MyRequestsPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const roleParam = await firstParam(searchParams, 'role');
  const role = (ROLES as readonly string[]).includes(roleParam ?? '') ? roleParam! : 'requester';

  const res = await apiAuthed<{
    data: PersonalRequest[];
    total: number;
    limit: number;
    offset: number;
  }>(`/rest/user/requests?role=${role}`);
  const requests = res.ok ? res.body.data : [];
  const error = res.ok ? undefined : errorMessage(res, locale);

  return (
    <>
      <h1>{t('my.headingRequests')}</h1>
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

      {requests.length === 0 ? (
        <p>{t('my.noneRequests')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('my.colBug')}</th>
              <th>{t('my.colType')}</th>
              <th>{t('my.colStatus')}</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td>
                  <a href={`/bugs/${request.bugId}`}>{request.bugSummary}</a>
                </td>
                <td>{request.type}</td>
                <td>{request.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
