/**
 * Contract (M4 Wave A task 4): `exportCsvHref(query)` in `apps/web/src/lib/exportCsv.ts`
 * builds the href for the "Export CSV" links on `/search` and `/saved-searches/[id]/run`
 * (rendered as `<a href={exportCsvHref(...)}>Export CSV</a>`). The links point at the
 * web proxy `/api/bug.csv` (not the API origin — a plain link cannot forward the sid
 * cookie cross-origin), carrying the current search's query params.
 *
 * Page-level render testing is impractical here (server components using next/headers;
 * the M3 web-test convention tests pure helpers), so the href builder is the tested unit.
 */
import { describe, expect, it } from 'vitest';
import { exportCsvHref } from '../src/lib/exportCsv';

describe('exportCsvHref', () => {
  it('builds the /search export link from the chart params', () => {
    const chart = JSON.stringify([[{ field: 'status', operator: 'equals', value: 'NEW' }]]);
    expect(exportCsvHref({ chart })).toBe(`/api/bug.csv?chart=${encodeURIComponent(chart)}`);
  });

  it('builds the saved-search run export link from savedSearchId', () => {
    expect(exportCsvHref({ savedSearchId: 7 })).toBe('/api/bug.csv?savedSearchId=7');
  });

  it('forwards extra params such as columns and limit', () => {
    expect(exportCsvHref({ savedSearchId: 3, columns: 'id,summary', limit: 100 })).toBe(
      '/api/bug.csv?savedSearchId=3&columns=id%2Csummary&limit=100',
    );
  });

  it('omits undefined params', () => {
    expect(exportCsvHref({ chart: undefined, columns: 'id' })).toBe('/api/bug.csv?columns=id');
  });

  it('omits the query string entirely when no params are set', () => {
    expect(exportCsvHref({})).toBe('/api/bug.csv');
  });
});
