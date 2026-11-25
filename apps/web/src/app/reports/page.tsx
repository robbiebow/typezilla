import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { getLocale, getT } from '../../lib/i18n';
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
interface TimeReportGroup extends ReportGroup { estimatedTime: number; remainingTime: number; actualTime: number }
interface TimeReport { groupBy: string; total: number; capped: boolean; groups: TimeReportGroup[] }
interface SavedSearch { id: number; name: string }

export default async function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const mode = (await firstParam(searchParams, 'mode')) === 'time' ? 'time' : 'count';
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
  let timeReport: TimeReport | null = null;
  let error: string | null = null;
  if (source) {
    const endpoint = mode === 'time' ? '/rest/report/time' : '/rest/report';
    const res = await apiAuthed<Report | TimeReport>(`${endpoint}?groupBy=${encodeURIComponent(groupBy)}&${source}`);
    if (res.ok) {
      if (mode === 'time') timeReport = res.body as TimeReport;
      else report = res.body as Report;
    } else error = errorMessage(res, locale);
  }
  const max = report ? Math.max(0, ...report.groups.map((g) => g.count)) : 0;

  return (
    <>
      <h1>{t('reports.heading')}</h1>
      <p>
        <a href="/reports/duplicates">{t('duplicates.heading')}</a>
      </p>
      <form className="stack" method="get">
        <label>
          {t('reports.mode')}{' '}
          <select name="mode" defaultValue={mode}>
            <option value="count">{t('reports.modeCount')}</option>
            <option value="time">{t('reports.modeTime')}</option>
          </select>
        </label>
        <label>
          {t('reports.groupBy')}{' '}
          <select name="groupBy" defaultValue={groupBy}>
            {GROUP_BY_FIELDS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </label>
        <label>
          {t('reports.savedSearch')}{' '}
          <select name="savedSearchId" defaultValue={savedSearchId ?? ''}>
            <option value="">{t('reports.none')}</option>
            {searches.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
        <label>
          {t('reports.quickSearch')}{' '}
          <input name="quicksearch" defaultValue={quicksearch ?? ''} placeholder={t('reports.queryHint')} />
        </label>
        {chartField ? (
          <>
            <input type="hidden" name="chart" value={chartField} />
            <input type="hidden" name="operator" value={operator} />
            <input type="hidden" name="value" value={value} />
          </>
        ) : null}
        <button type="submit">{t('reports.run')}</button>
      </form>
      {error ? <p className="error">{error}</p> : null}
      {timeReport ? (
        timeReport.groups.length === 0 ? (
          <p>{t('reports.noBugs')}</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{t('reports.colValue')}</th>
                <th>{t('reports.colCount')}</th>
                <th>{t('reports.estimatedTime')}</th>
                <th>{t('reports.remainingTime')}</th>
                <th>{t('reports.actualTime')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {timeReport.groups.map((g) => (
                <tr key={g.value || '(none)'}>
                  <td>{g.value || t('reports.none')}</td>
                  <td>{g.count}</td>
                  <td>{g.estimatedTime}</td>
                  <td>{g.remainingTime}</td>
                  <td>{g.actualTime}</td>
                  <td>
                    <div style={{ width: barWidth(g.count, max), background: '#888', height: '1em' }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      ) : null}
      {timeReport?.capped ? <p>{t('reports.capped')}</p> : null}
      {report ? (
        report.groups.length === 0 ? (
          <p>{t('reports.noBugs')}</p>
        ) : (
          <table>
            <thead>
              <tr><th>{t('reports.colValue')}</th><th>{t('reports.colCount')}</th><th /></tr>
            </thead>
            <tbody>
              {report.groups.map((g) => (
                <tr key={g.value || '(none)'}>
                  <td>{g.value || t('reports.none')}</td>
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
      {report?.capped ? <p>{t('reports.capped')}</p> : null}
    </>
  );
}
