import { apiAuthed, errorMessage } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

/**
 * M4 weekly standard report (`reports.cgi`): derives the weekly summary from
 * old collectstats snapshots (immutable at read time). Rendered from
 * GET /rest/report/weekly.
 */

interface WeeklyRow {
  weekEnding: string;
  open: number;
  resolved: number;
  total: number;
}
interface WeeklyReport {
  productId: number;
  data: WeeklyRow[];
  total: number;
}

export default async function WeeklyReportPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const weeks = (await firstParam(searchParams, 'weeks')) ?? '8';
  const end = await firstParam(searchParams, 'end');
  const productId = (await firstParam(searchParams, 'productId')) ?? '0';

  const params = new URLSearchParams({ weeks, productId });
  if (end) params.set('end', end);

  const res = await apiAuthed<WeeklyReport>(`/rest/report/weekly?${params.toString()}`);
  const report = res.ok ? res.body : null;
  const error = res.ok ? undefined : errorMessage(res, locale);

  return (
    <>
      <h1>{t('weekly.heading')}</h1>
      <p>
        <a href="/reports">{t('weekly.back')}</a>
      </p>
      <ErrorAlert message={error} />
      {report === null ? null : report.data.length === 0 ? (
        <p>{t('weekly.none')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('weekly.weekEnding')}</th>
              <th>{t('weekly.open')}</th>
              <th>{t('weekly.resolved')}</th>
              <th>{t('weekly.total')}</th>
            </tr>
          </thead>
          <tbody>
            {report.data.map((row) => (
              <tr key={row.weekEnding}>
                <td>{row.weekEnding}</td>
                <td>{row.open}</td>
                <td>{row.resolved}</td>
                <td>{row.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
