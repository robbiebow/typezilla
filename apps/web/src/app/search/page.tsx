import Link from 'next/link';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { exportCsvHref } from '../../lib/exportCsv';
import { getLocale, getT } from '../../lib/i18n';
import { firstParam, type SearchParams } from '../../lib/search';

interface BugRow { id: number; summary: string }

/**
 * Boolean-chart search driven by query params:
 * `/search?chart=<field>&operator=<op>&value=<v>` — one AND-ed chart condition.
 * `chart` takes built-in field names and `cf_*` custom-field names alike.
 */
export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const chartField = await firstParam(searchParams, 'chart');
  const operator = (await firstParam(searchParams, 'operator')) ?? 'equals';
  const value = (await firstParam(searchParams, 'value')) ?? '';
  if (!chartField) return <p className="error">{t('search.missingChartField')}</p>;

  const chart = JSON.stringify([[{ field: chartField, operator, value }]]);
  const res = await apiAuthed<Page<BugRow>>(`/rest/bug?columns=id,summary&chart=${encodeURIComponent(chart)}`);
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  const { data: bugs, total } = res.body;
  return (
    <>
      <h1>{t('search.heading')}</h1>
      <p>
        {chartField} {operator} {value}
      </p>
      <p>
        <a href={exportCsvHref({ chart })}>{t('search.exportCsv')}</a>
      </p>
      {total === 0 ? (
        <p>{t('search.noBugs')}</p>
      ) : (
        <table>
          <thead>
            <tr><th>{t('search.colId')}</th><th>{t('search.colSummary')}</th></tr>
          </thead>
          <tbody>
            {bugs.map((bug) => (
              <tr key={bug.id}>
                <td><Link href={`/bugs/${bug.id}`}>{bug.id}</Link></td>
                <td>{bug.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
