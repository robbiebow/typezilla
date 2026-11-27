import { htmlEscape } from './escape';

export type TimeSummaryBug = {
  id: number;
  summary: string;
  estimatedTime: number | null;
  remainingTime: number | null;
  actualTime: number;
};

function formatTime(value: number | null): string {
  return (value ?? 0).toFixed(2);
}

/**
 * Bugzilla's `buglist.cgi?timesummary=1` as HTML: per-bug estimated, remaining
 * and actual time plus the totals over exactly the bugs passed in (the caller
 * must filter and visibility-gate them first). All text is escaped. Pass
 * `truncatedTotal` (the pre-cap match count) when the list was capped, so the
 * totals are labelled as covering only the shown bugs, never the full set.
 */
export function buglistTimeSummaryHtml(bugs: TimeSummaryBug[], truncatedTotal?: number): string {
  const rows = bugs
    .map(
      (bug) =>
        `<tr><td>Bug ${bug.id}</td><td>${htmlEscape(bug.summary)}</td><td>${formatTime(bug.estimatedTime)}</td><td>${formatTime(bug.remainingTime)}</td><td>${formatTime(bug.actualTime)}</td></tr>`,
    )
    .join('\n');
  const totals = bugs.reduce(
    (acc, bug) => ({
      estimated: acc.estimated + (bug.estimatedTime ?? 0),
      remaining: acc.remaining + (bug.remainingTime ?? 0),
      actual: acc.actual + (bug.actualTime ?? 0),
    }),
    { estimated: 0, remaining: 0, actual: 0 },
  );
  return [
    '<!doctype html>',
    '<html>',
    '<head><meta charset="utf-8"><title>Time Summary</title></head>',
    '<body>',
    '<h1>Time Summary</h1>',
    truncationNote(bugs.length, truncatedTotal),
    '<table>',
    '<thead><tr><th>Bug</th><th>Summary</th><th>Estimated Time</th><th>Remaining Time</th><th>Actual Time</th></tr></thead>',
    `<tbody>\n${rows}\n</tbody>`,
    `<tfoot><tr><td colspan="2">Total</td><td>${formatTime(totals.estimated)}</td><td>${formatTime(totals.remaining)}</td><td>${formatTime(totals.actual)}</td></tr></tfoot>`,
    '</table>',
    '</body>',
    '</html>',
  ].join('\n');
}

/** Explicit indicator for a cap-truncated list; empty for a complete set. */
function truncationNote(shown: number, truncatedTotal: number | undefined): string {
  if (truncatedTotal === undefined || truncatedTotal <= shown) return '';
  return `<p class="truncated">Showing the first ${shown} of ${truncatedTotal} matching bugs (truncated at the max_search_results cap); totals cover only the shown bugs.</p>`;
}
