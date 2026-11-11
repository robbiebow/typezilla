/**
 * Grouped-count reports (M4 Wave B): pure helpers so the server repository and the
 * web page agree on grouping rules.
 */
import type { FieldDef } from '../schemas/customFields';

/** The nine built-in groupable bug fields. */
export const GROUP_BY_FIELDS = [
  'status',
  'resolution',
  'severity',
  'priority',
  'product',
  'component',
  'assignee',
  'qa_contact',
  'target_milestone',
] as const;

/** Custom-field types whose cardinality makes a grouped count meaningful. */
const GROUPABLE_CUSTOM_TYPES = ['SELECT', 'MULTI_SELECT', 'BOOLEAN'];

export type ReportGroup = { value: string; count: number };

/**
 * Counts rows per group value. A multi-select row counts once per chosen option;
 * null/undefined/'' (and an empty option list) map to `value: ""` ("(none)" on the
 * web, always rendered last). Other groups sort count desc, then value asc.
 * `capped` is true when `total` exceeds `cap`.
 */
export function groupRows(
  values: (string | string[] | null | undefined)[],
  total: number,
  cap: number,
): { groups: ReportGroup[]; capped: boolean } {
  const counts = new Map<string, number>();
  const bump = (value: string) => counts.set(value, (counts.get(value) ?? 0) + 1);
  for (const row of values) {
    if (Array.isArray(row)) {
      const options = [...new Set(row.filter((o) => o !== '' && o !== null && o !== undefined))];
      if (options.length === 0) bump('');
      else for (const option of options) bump(option);
    } else {
      bump(row ?? '');
    }
  }
  const groups = [...counts.entries()].map(([value, count]) => ({ value, count }));
  groups.sort((a, b) => {
    if (a.value === '') return 1;
    if (b.value === '') return -1;
    return b.count - a.count || (a.value < b.value ? -1 : a.value > b.value ? 1 : 0);
  });
  return { groups, capped: total > cap };
}

/**
 * Throws (message naming the field) unless `groupBy` is one of GROUP_BY_FIELDS or a
 * `cf_*` field of type SELECT, MULTI_SELECT or BOOLEAN.
 */
export function validateGroupBy(groupBy: string, customFields: FieldDef[]): void {
  if ((GROUP_BY_FIELDS as readonly string[]).includes(groupBy)) return;
  const def = customFields.find((f) => f.name === groupBy);
  if (def && GROUPABLE_CUSTOM_TYPES.includes(def.type)) return;
  throw new Error(`not a groupable field: ${groupBy}`);
}
