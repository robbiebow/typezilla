import { apiAuthed, errorMessage } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { ErrorAlert } from '../../ErrorAlert';

/**
 * Personal votes list (M4 user pages): the caller's votes with the voted bug
 * visible and the vote count rendered.
 */

interface PersonalVote {
  bugId: number;
  bugSummary: string;
  status: string;
  count: number;
}

export default async function MyVotesPage() {
  const t = await getT();
  const locale = await getLocale();

  const res = await apiAuthed<{
    data: PersonalVote[];
    total: number;
    limit: number;
    offset: number;
  }>('/rest/user/votes');
  const votes = res.ok ? res.body.data : [];
  const error = res.ok ? undefined : errorMessage(res, locale);

  return (
    <>
      <h1>{t('my.headingVotes')}</h1>
      <ErrorAlert message={error} />
      {votes.length === 0 ? (
        <p>{t('my.noneVotes')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('my.colBug')}</th>
              <th>{t('my.colCount')}</th>
            </tr>
          </thead>
          <tbody>
            {votes.map((vote) => (
              <tr key={vote.bugId}>
                <td>
                  <a href={`/bugs/${vote.bugId}`}>{vote.bugSummary}</a>
                </td>
                <td>{vote.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
