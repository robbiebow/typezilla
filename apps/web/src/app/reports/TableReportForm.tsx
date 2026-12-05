'use client';

import { useState } from 'react';

export type TableReportFormDefaults = {
  row: string;
  column: string;
  page: string;
  quicksearch: string;
  format: string;
  plot: string;
  savedSearchId: string;
  chartField: string;
  operator: string;
  value: string;
};

export type TableReportFormLabels = {
  rowDimension: string;
  columnDimension: string;
  pageDimension: string;
  quickSearch: string;
  savedSearch: string;
  outputFormat: string;
  plot: string;
  formatTable: string;
  formatCsv: string;
  formatSvg: string;
  formatPng: string;
  none: string;
  run: string;
};

export type TableReportFormSearch = { id: number; name: string };

/**
 * GET form for the tabular report page (`report.cgi`). Default submits to
 * `/reports` (render); CSV/SVG/PNG submit to `/api/report/table` (download via
 * the session-forwarding proxy). CSV/SVG/PNG are the only downloadable formats —
 * raw JSON never leaves the page through the proxy.
 */
export function TableReportForm({
  defaults,
  labels,
  fields,
  searches,
}: {
  defaults: TableReportFormDefaults;
  labels: TableReportFormLabels;
  fields: string[];
  searches: TableReportFormSearch[];
}) {
  const [format, setFormat] = useState(defaults.format);
  const download = format !== 'table';
  return (
    <form method="get" action={download ? '/api/report/table' : '/reports'} className="stack">
      <input type="hidden" name="reportType" value="table" />
      <label>
        {labels.rowDimension}{' '}
        <select name="row" defaultValue={defaults.row}>
          {fields.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </label>
      <label>
        {labels.columnDimension}{' '}
        <select name="column" defaultValue={defaults.column}>
          <option value="">{labels.none}</option>
          {fields.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </label>
      <label>
        {labels.pageDimension}{' '}
        <select name="page" defaultValue={defaults.page}>
          <option value="">{labels.none}</option>
          {fields.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </label>
      <label>
        {labels.quickSearch}{' '}
        <input
          name="quicksearch"
          defaultValue={defaults.quicksearch}
          placeholder={labels.quickSearch}
        />
      </label>
      <label>
        {labels.savedSearch}{' '}
        <select name="savedSearchId" defaultValue={defaults.savedSearchId}>
          <option value="">{labels.none}</option>
          {searches.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      {defaults.chartField ? (
        <>
          <input type="hidden" name="chart" value={defaults.chartField} />
          <input type="hidden" name="operator" value={defaults.operator} />
          <input type="hidden" name="value" value={defaults.value} />
        </>
      ) : null}
      <label>
        {labels.outputFormat}{' '}
        <select
          name="format"
          defaultValue={defaults.format}
          onChange={(e) => setFormat(e.target.value)}
        >
          <option value="table">{labels.formatTable}</option>
          <option value="csv">{labels.formatCsv}</option>
          <option value="svg">{labels.formatSvg}</option>
          <option value="png">{labels.formatPng}</option>
        </select>
      </label>
      {format === 'svg' || format === 'png' ? (
        <label>
          {labels.plot}{' '}
          <select name="plot" defaultValue={defaults.plot}>
            <option value="bar">bar</option>
            <option value="line">line</option>
            <option value="pie">pie</option>
          </select>
        </label>
      ) : null}
      <button type="submit">{labels.run}</button>
    </form>
  );
}
