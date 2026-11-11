import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { barWidth } from '../../lib/reportBars';
import { firstParam, type SearchParams } from '../../lib/search';

/**
 * Grouped-count report driven by query params (`M4 Wave B`):
 * `/reports?groupBy=<field>` plus exactly one source — `savedSearchId`, a
 * `quicksearch` term, or the `/search` chart params (`chart`/`operator`/`value`).
 * Table + CSS horizontal bars (inline widths via `barWidth`); no chart library.
 */

/** The nine built-in groupable fields (kept in sync with GROUP_BY_FIELDS). */
const GROUP_BY_FIELDS = [
  'status',
  'resolution',
  'severity',
  'priority',
  'product',
  'component',
  'assignee',
  'qa_contact',
  'target_milestone',
];

interface ReportGroup { value: string; count: number }
interface Report { groupBy: string; total: number; capped: boolean; groups: ReportGroup[] }
interface SavedSearch { id: number; name: string }

export default async function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const groupBy = (await firstParam(searchParams, 'groupBy')) ?? 'status';
  const savedSearchId = await firstParam(searchParams, 'savedSearchId');
  const quicksearch = await firstParam(searchParams, 'quicksearch');
  const chartField = await firstParam(searchParams, 'chart');
  const operator = (await firstParam(searchParams, 'operator')) ?? 'equals';
  const value = (await firstParam(searchParams, 'value')) ?? '';

  const saved = await apiAuthed<Page<SavedSearch>>('/rest/saved-search');
  const searches = saved.ok ? saved.body.data : [];

  const chart = chartField ? JSON.stringify([[{ field: chartField, operator, value }]]) : undefined;
  const source = savedSearchId
    ? `savedSearchId=${encodeURIComponent(savedSearchId)}`
    : chart
      ? `chart=${encodeURIComponent(chart)}`
      : quicksearch
        ? `quicksearch=${encodeURIComponent(quicksearch)}`
        : '';

  let report: Report | null = null;
  let error: string | null = null;
  if (source) {
    const res = await apiAuthed<Report>(`/rest/report?groupBy=${encodeURIComponent(groupBy)}&${source}`);
    if (res.ok) report = res.body;
    else error = errorMessage(res);
  }
  const max = report ? Math.max(0, ...report.groups.map((g) => g.count)) : 0;

  return (
    <>
      <h1>Reports</h1>
      <form className="stack" method="get">
        <label>
          Group by{' '}
          <select name="groupBy" defaultValue={groupBy}>
            {GROUP_BY_FIELDS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </label>
        <label>
          Saved search{' '}
          <select name="savedSearchId" defaultValue={savedSearchId ?? ''}>
            <option value="">(none)</option>
            {searches.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
        <label>
          Quick search{' '}
          <input name="quicksearch" defaultValue={quicksearch ?? ''} placeholder="search term" />
        </label>
        {chartField ? (
          <>
            <input type="hidden" name="chart" value={chartField} />
            <input type="hidden" name="operator" value={operator} />
            <input type="hidden" name="value" value={value} />
          </>
        ) : null}
        <button type="submit">Run report</button>
      </form>
      {error ? <p className="error">{error}</p> : null}
      {report ? (
        report.groups.length === 0 ? (
          <p>No bugs found.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Value</th><th>Count</th><th /></tr>
            </thead>
            <tbody>
              {report.groups.map((g) => (
                <tr key={g.value || '(none)'}>
                  <td>{g.value || '(none)'}</td>
                  <td>{g.count}</td>
                  <td>
                    <div style={{ width: barWidth(g.count, max), background: '#888', height: '1em' }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      ) : null}
      {report?.capped ? <p>Showing the first 10,000 matching bugs.</p> : null}
    </>
  );
}
