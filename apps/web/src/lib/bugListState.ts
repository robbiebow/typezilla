/**
 * Pure helpers for the /bugs list URL state (quick search, status filter and
 * column sorting). Kept out of the page component so the state composition is
 * unit-testable without a server.
 */

/** Canonical open/closed status buckets (shared with the specific search page). */
export const OPEN_STATUSES = ['UNCONFIRMED', 'CONFIRMED', 'IN_PROGRESS', 'REOPENED'] as const;
export const CLOSED_STATUSES = ['RESOLVED', 'VERIFIED', 'CLOSED'] as const;

export type StatusFilter = 'open' | 'closed' | 'all';

export interface ChartCondition {
  field: string;
  operator: string;
  value: string;
}

/** Chart clause matching any of the given statuses (one group of OR conditions). */
export function statusChart(statuses: readonly string[]): ChartCondition[][] {
  return [statuses.map((status) => ({ field: 'status', operator: 'equals', value: status }))];
}

export const OPEN_CHART = statusChart(OPEN_STATUSES);
export const CLOSED_CHART = statusChart(CLOSED_STATUSES);

function chartEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Which status filter a URL chart belongs to (or `all` when it carries none). */
export function statusFilterOf(chart: string | undefined): StatusFilter {
  if (!chart) return 'all';
  try {
    const parsed = JSON.parse(chart);
    if (Array.isArray(parsed)) {
      if (chartEqual(parsed, OPEN_CHART)) return 'open';
      if (chartEqual(parsed, CLOSED_CHART)) return 'closed';
    }
  } catch {
    // Not JSON — treat as an unknown chart.
  }
  return 'all';
}

export interface ListState {
  /** Current quicksearch text ('' when a chart filter drives the list). */
  q?: string;
  /** Raw chart JSON from the URL (when a chart filter drives the list). */
  chart?: string;
  /** Comma-separated selected columns (or undefined for the page default). */
  columns?: string;
  /** Page size. */
  limit?: number;
  /** Active multi-column sort as a comma-separated `sort` param. */
  sort?: string;
  /** Active multi-column sort direction param. */
  dir?: string;
  /** Active single-column sort (the header links replace the whole sort). */
  activeColumn?: string;
  activeDirection?: 'asc' | 'desc';
}

function baseParams(state: ListState): URLSearchParams {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.columns) p.set('columns', state.columns);
  if (state.limit !== undefined) p.set('limit', String(state.limit));
  if (state.sort) p.set('sort', state.sort);
  if (state.dir) p.set('dir', state.dir);
  return p;
}

/** Link for one of the Open/Closed/All status options. */
export function statusLinkHref(filter: StatusFilter, state: ListState): string {
  const base = { ...state, q: filter === 'all' ? state.q : undefined, chart: undefined };
  const p = baseParams(base);
  if (filter !== 'all') {
    p.set('chart', JSON.stringify(filter === 'open' ? OPEN_CHART : CLOSED_CHART));
  } else {
    p.delete('chart');
  }
  return `/bugs?${p}`;
}

/**
 * Header sort link: sorts by `column`, toggling direction when the column is
 * already active, and removing the offset so the sorted list starts at page 1.
 * Votes starts descending (M5); other columns start ascending.
 */
export function sortHeaderHref(column: string, state: ListState): string {
  const base = { ...state, chart: undefined };
  const p = baseParams(base);
  // Keep the chart filter and quicksearch alternative, never both.
  if (state.chart) {
    p.set('chart', state.chart);
    p.delete('q');
  }
  p.set('sort', column);
  // Detect the column's own direction in a multi-column sort (not just the primary).
  const sortKeys = (state.sort ?? '').split(',').filter((c) => c !== '');
  const sortDirs = (state.dir ?? '').split(',');
  const columnIndex = sortKeys.indexOf(column);
  const currentDirection = columnIndex === -1 ? undefined : sortDirs[columnIndex];
  const direction =
    columnIndex === -1
      ? column === 'votes'
        ? 'desc'
        : 'asc'
      : currentDirection === 'desc'
        ? 'asc'
        : 'desc';
  p.set('dir', direction);
  p.delete('offset');
  return `/bugs?${p}`;
}
