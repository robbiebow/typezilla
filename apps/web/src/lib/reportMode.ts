export type ReportMode = 'count' | 'table';

/**
 * Resolves the /reports page mode. Default (and for legacy `?groupBy=` links) is
 * the grouped-count report; the cross-tab requires an explicit `?reportType=table`.
 */
export function resolveReportMode(params: {
  reportType?: string | null;
  groupBy?: string | null;
}): ReportMode {
  return params.reportType === 'table' ? 'table' : 'count';
}
