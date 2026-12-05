import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { getLocale, getT } from '../../lib/i18n';
import { barWidth } from '../../lib/reportBars';
import { resolveReportMode } from '../../lib/reportMode';
import { firstParam, type SearchParams } from '../../lib/search';
import { TableReportForm } from './TableReportForm';

/**
 * Grouped-count report (default) and the tabular cross-tab (M4):
 * - count mode: `/reports?groupBy=<field>` plus exactly one source — `savedSearchId`,
 *   a `quicksearch` term, or the `/search` chart params (`chart`/`operator`/`value`).
 * - table mode: `/reports?reportType=table&row=<field>[&column=<field>][&page=<field>]`
 *   rendered as an HTML cross-tab, or downloaded via the session-forwarding
 *   `/api/report/table` proxy (CSV/SVG/PNG).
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

interface ReportGroup {
  value: string;
  count: number;
}
interface Report {
  groupBy: string;
  total: number;
  capped: boolean;
  groups: ReportGroup[];
}
interface TimeReportGroup extends ReportGroup {
  estimatedTime: number;
  remainingTime: number;
  actualTime: number;
}
interface TimeReport {
  groupBy: string;
  total: number;
  capped: boolean;
  groups: TimeReportGroup[];
}
interface SavedSearch {
  id: number;
  name: string;
}
interface TabularPage {
  value: string | null;
  rows: string[];
  columns: string[];
  cells: number[][];
  rowTotals: number[];
  columnTotals: number[];
  total: number;
}
interface TabularTable {
  row: string;
  column: string | null;
  page: string | null;
  total: number;
  capped: boolean;
  pages: TabularPage[];
}

export default async function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const reportType = await firstParam(searchParams, 'reportType');
  const mode = resolveReportMode({
    reportType,
    groupBy: await firstParam(searchParams, 'groupBy'),
  });

  const modeSwitch = (
    <nav aria-label={t('reports.reportType')} className="mode-switch">
      <a href="/reports?reportType=count" aria-current={mode === 'count' ? 'page' : undefined}>
        {t('reports.typeCount')}
      </a>
      <a href="/reports?reportType=table" aria-current={mode === 'table' ? 'page' : undefined}>
        {t('reports.typeTable')}
      </a>
    </nav>
  );

  if (mode === 'table') {
    const row = (await firstParam(searchParams, 'row')) ?? 'status';
    const column = await firstParam(searchParams, 'column');
    const page = await firstParam(searchParams, 'page');
    const quicksearch = await firstParam(searchParams, 'quicksearch');
    const savedSearchId = await firstParam(searchParams, 'savedSearchId');
    const chartField = await firstParam(searchParams, 'chart');
    const operator = (await firstParam(searchParams, 'operator')) ?? 'equals';
    const value = (await firstParam(searchParams, 'value')) ?? '';
    const format = (await firstParam(searchParams, 'format')) ?? 'table';
    const plot = (await firstParam(searchParams, 'plot')) ?? 'bar';

    const saved = await apiAuthed<Page<SavedSearch>>('/rest/saved-search');
    const searches = saved.ok ? saved.body.data : [];

    // Exactly one query source, matching the server contract.
    let table: TabularTable | null = null;
    let error: string | null = null;
    const params = new URLSearchParams({ row, format: 'json' });
    if (column) params.set('column', column);
    if (page) params.set('page', page);
    if (savedSearchId) params.set('savedSearchId', savedSearchId);
    else if (chartField) {
      params.set('chart', JSON.stringify([[{ field: chartField, operator, value }]]));
    } else if (quicksearch) params.set('quicksearch', quicksearch);
    if (savedSearchId || chartField || quicksearch) {
      const res = await apiAuthed<TabularTable>(`/rest/report/table?${params.toString()}`);
      if (res.ok) table = res.body as TabularTable;
      else error = errorMessage(res, locale);
    }

    return (
      <>
        <h1>{t('reports.heading')}</h1>
        {modeSwitch}
        <p>
          <a href="/reports/duplicates">{t('duplicates.heading')}</a>
          {' · '}
          <a href="/reports/weekly">{t('weekly.heading')}</a>
          {' · '}
          <a href="/charts">{t('charts.heading')}</a>
        </p>
        <TableReportForm
          defaults={{
            row,
            column: column ?? '',
            page: page ?? '',
            quicksearch: quicksearch ?? '',
            format,
            plot,
            savedSearchId: savedSearchId ?? '',
            chartField: chartField ?? '',
            operator,
            value,
          }}
          labels={{
            rowDimension: t('reports.rowDimension'),
            columnDimension: t('reports.columnDimension'),
            pageDimension: t('reports.pageDimension'),
            quickSearch: t('reports.quickSearch'),
            savedSearch: t('reports.savedSearch'),
            outputFormat: t('reports.outputFormat'),
            plot: t('reports.plot'),
            formatTable: t('reports.formatTable'),
            formatCsv: t('reports.formatCsv'),
            formatSvg: t('reports.formatSvg'),
            formatPng: t('reports.formatPng'),
            none: t('reports.none'),
            run: t('reports.run'),
          }}
          fields={GROUP_BY_FIELDS}
          searches={searches}
        />
        {error ? <p className="error">{error}</p> : null}
        {table
          ? table.pages.map((tabPage) => (
              <section key={tabPage.value ?? 'table'}>
                {table.page !== null ? (
                  <h2>{`${table.page}: ${tabPage.value ?? t('reports.none')}`}</h2>
                ) : null}
                {tabPage.rows.length === 0 ? (
                  <p>{t('reports.noBugs')}</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>{table.column ? `${table.row}/${table.column}` : table.row}</th>
                        {tabPage.columns.map((c) => (
                          <th key={`col-${c}`}>{c === '' ? t('reports.none') : c}</th>
                        ))}
                        {table.column ? <th>{t('reports.total')}</th> : null}
                      </tr>
                    </thead>
                    <tbody>
                      {tabPage.rows.map((rowValue, i) => (
                        <tr key={`row-${rowValue}`}>
                          <th scope="row">{rowValue === '' ? t('reports.none') : rowValue}</th>
                          {tabPage.cells[i].map((cell, j) => (
                            <td key={`cell-${tabPage.columns[j] ?? j}`}>{cell}</td>
                          ))}
                          {table.column ? <td>{tabPage.rowTotals[i]}</td> : null}
                        </tr>
                      ))}
                      <tr>
                        <th scope="row">{t('reports.total')}</th>
                        {tabPage.columnTotals.map((total, j) => (
                          <td key={`total-${tabPage.columns[j] ?? j}`}>{total}</td>
                        ))}
                        {table.column ? <td>{tabPage.total}</td> : null}
                      </tr>
                    </tbody>
                  </table>
                )}
                <p>
                  {t('reports.total')}: {tabPage.total}
                </p>
              </section>
            ))
          : null}
        {table?.capped ? <p>{t('reports.capped')}</p> : null}
      </>
    );
  }

  // ── count mode (grouped-count report) ──
  const groupByName = (await firstParam(searchParams, 'groupBy')) ?? 'status';
  const savedSearchId = await firstParam(searchParams, 'savedSearchId');
  const quicksearch = await firstParam(searchParams, 'quicksearch');
  const chartField = await firstParam(searchParams, 'chart');
  const operator = (await firstParam(searchParams, 'operator')) ?? 'equals';
  const value = (await firstParam(searchParams, 'value')) ?? '';
  const reportMode = (await firstParam(searchParams, 'mode')) === 'time' ? 'time' : 'count';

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
    const endpoint = reportMode === 'time' ? '/rest/report/time' : '/rest/report';
    const res = await apiAuthed<Report | TimeReport>(
      `${endpoint}?groupBy=${encodeURIComponent(groupByName)}&${source}`,
    );
    if (res.ok) {
      if (reportMode === 'time') timeReport = res.body as TimeReport;
      else report = res.body as Report;
    } else error = errorMessage(res, locale);
  }
  const max = report ? Math.max(0, ...report.groups.map((g) => g.count)) : 0;

  return (
    <>
      <h1>{t('reports.heading')}</h1>
      {modeSwitch}
      <p>
        <a href="/reports/duplicates">{t('duplicates.heading')}</a>
        {' · '}
        <a href="/reports/weekly">{t('weekly.heading')}</a>
        {' · '}
        <a href="/charts">{t('charts.heading')}</a>
      </p>
      <form className="stack" method="get">
        <input type="hidden" name="reportType" value="count" />
        <label>
          {t('reports.mode')}{' '}
          <select name="mode" defaultValue={reportMode}>
            <option value="count">{t('reports.modeCount')}</option>
            <option value="time">{t('reports.modeTime')}</option>
          </select>
        </label>
        <label>
          {t('reports.groupBy')}{' '}
          <select name="groupBy" defaultValue={groupByName}>
            {GROUP_BY_FIELDS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('reports.savedSearch')}{' '}
          <select name="savedSearchId" defaultValue={savedSearchId ?? ''}>
            <option value="">{t('reports.none')}</option>
            {searches.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('reports.quickSearch')}{' '}
          <input
            name="quicksearch"
            defaultValue={quicksearch ?? ''}
            placeholder={t('reports.queryHint')}
          />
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
                    <div
                      style={{ width: barWidth(g.count, max), background: '#888', height: '1em' }}
                    />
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
              <tr>
                <th>{t('reports.colValue')}</th>
                <th>{t('reports.colCount')}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {report.groups.map((g) => (
                <tr key={g.value || '(none)'}>
                  <td>{g.value || t('reports.none')}</td>
                  <td>{g.count}</td>
                  <td>
                    <div
                      style={{ width: barWidth(g.count, max), background: '#888', height: '1em' }}
                    />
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
