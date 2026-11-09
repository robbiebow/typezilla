import Link from 'next/link';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { exportCsvHref } from '../../lib/exportCsv';
import { firstParam, type SearchParams } from '../../lib/search';

interface BugRow { id: number; summary: string }

/**
 * Boolean-chart search driven by query params:
 * `/search?chart=<field>&operator=<op>&value=<v>` — one AND-ed chart condition.
 * `chart` takes built-in field names and `cf_*` custom-field names alike.
 */
export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const chartField = await firstParam(searchParams, 'chart');
  const operator = (await firstParam(searchParams, 'operator')) ?? 'equals';
  const value = (await firstParam(searchParams, 'value')) ?? '';
  if (!chartField) return <p className="error">Missing chart field</p>;

  const chart = JSON.stringify([[{ field: chartField, operator, value }]]);
  const res = await apiAuthed<Page<BugRow>>(`/rest/bug?columns=id,summary&chart=${encodeURIComponent(chart)}`);
  if (!res.ok) return <p className="error">{errorMessage(res)}</p>;
  const { data: bugs, total } = res.body;
  return (
    <>
      <h1>Search</h1>
      <p>
        {chartField} {operator} {value}
      </p>
      <p>
        <a href={exportCsvHref({ chart })}>Export CSV</a>
      </p>
      {total === 0 ? (
        <p>No bugs found.</p>
      ) : (
        <table>
          <thead>
            <tr><th>ID</th><th>Summary</th></tr>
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
