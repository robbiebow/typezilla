/** Query params for a CSV export of a bug list (mirrors GET /rest/bug.csv). */
export interface CsvExportQuery {
  quicksearch?: string;
  chart?: string;
  columns?: string;
  limit?: number;
  offset?: number;
  savedSearchId?: number;
}

/**
 * Href for the "Export CSV" links on /search and the saved-search run page.
 * Points at the `/api/bug.csv` proxy (not the API origin: a plain link cannot
 * forward the `sid` cookie cross-origin), carrying the current search's params.
 */
export function exportCsvHref(query: CsvExportQuery): string {
  const params = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`);
  return params.length > 0 ? `/api/bug.csv?${params.join('&')}` : '/api/bug.csv';
}
