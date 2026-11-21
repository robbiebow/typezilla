import type { BooleanChart, Condition } from '@typezilla/shared';
import { ValidationError } from '../errors';
import { paramFlag } from './paramEffects';
import { getSystemParameterValue } from './systemParameterRepository';

/** Bugzilla query-string keys the `defaultquery` parameter may constrain, mapped to chart fields. */
const DEFAULT_QUERY_FIELDS: Record<string, string> = {
  bug_status: 'status',
  status: 'status',
  resolution: 'resolution',
  priority: 'priority',
  bug_severity: 'severity',
  severity: 'severity',
  product: 'product',
  component: 'component',
};

/** Compiles the equality terms of a Bugzilla-style default query (`resolution=---`) into a chart. */
export function parseDefaultQuery(query: string): BooleanChart {
  const chart: BooleanChart = [];
  for (const [key, value] of new URLSearchParams(query)) {
    const field = DEFAULT_QUERY_FIELDS[key];
    if (!field) continue;
    const condition: Condition =
      value === '---' ? { field, operator: 'isEmpty' } : { field, operator: 'equals', value };
    chart.push([condition]);
  }
  return chart;
}

/**
 * Query-panel rules for a search without criteria: refused when
 * `search_allow_no_criteria` is off, otherwise narrowed by `defaultquery`.
 *
 * Applied inside `listBugs` so EVERY bug-list surface inherits it (/rest/bug,
 * /rest/v1/bug, /rest/bug.csv, saved searches). Only call it directly in code
 * paths that build a list without going through `listBugs`.
 */
export async function applySearchDefaults<T extends { quickSearch?: string; chart?: BooleanChart }>(
  query: T,
): Promise<T> {
  const hasCriteria = !!query.quickSearch?.trim() || (query.chart?.length ?? 0) > 0;
  if (hasCriteria) return query;
  if (!(await paramFlag('search_allow_no_criteria')))
    throw new ValidationError('search requires at least one criterion');
  const chart = parseDefaultQuery(await getSystemParameterValue('defaultquery'));
  return chart.length > 0 ? { ...query, chart } : query;
}
