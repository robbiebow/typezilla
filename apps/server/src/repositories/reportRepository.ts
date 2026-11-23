/**
 * Grouped-count reports (M4 Wave B). `runReport` reuses `listBugs`' where-compilation
 * (`compileBugWhere` — chart via compileChart with custom-field definitions, quicksearch
 * via parseQuickSearch) and the M3 `cf_*` select path, but reads only the group key
 * values, capped at REPORT_ROW_CAP rows; counts come from `groupRows`.
 */
import { groupRows, validateGroupBy, type BooleanChart } from '@typezilla/shared';
import type { Prisma } from '../generated/prisma/client';
import { prisma } from '../db';
import { ForbiddenError, ValidationError } from '../errors';
import { compileBugWhere } from './bugRepository';
import { loadDefinitions, type CustomFieldView } from './customFieldRepository';
import { passesGroupParam } from './paramEffects';
import { getUserGroupIds } from './permissionRepository';
import { getSavedSearch } from './savedSearchRepository';

/** Row cap for report grouping (same rationale as CSV_ROW_CAP: counts run in JS). */
export const REPORT_ROW_CAP = 10_000;

export type ReportInput = {
  groupBy: string;
  chart?: BooleanChart;
  savedSearchId?: number;
  quicksearch?: string;
};

export type Report = {
  groupBy: string;
  total: number;
  capped: boolean;
  groups: { value: string; count: number }[];
};

/** Built-in group fields mapped to their scalar bug columns. */
const SCALAR_GROUP_COLUMNS: Record<string, string> = {
  status: 'status',
  resolution: 'resolution',
  severity: 'severity',
  priority: 'priority',
  qa_contact: 'qaContactEmail',
};

type CustomValueRow = {
  fieldId: number;
  value: string | null;
  option: { value: string } | null;
};

/** Shapes one bug's stored values for a custom group key (unset → ""). */
function customGroupValue(def: CustomFieldView, rows: CustomValueRow[]): string | string[] {
  const mine = rows.filter((r) => r.fieldId === def.id);
  switch (def.type) {
    case 'MULTI_SELECT':
      return mine.map((r) => r.option?.value ?? '').filter(Boolean).sort();
    case 'BOOLEAN':
      return mine[0] ? (mine[0].value === '1' ? 'true' : 'false') : '';
    default:
      return mine[0]?.option?.value ?? '';
  }
}

/**
 * The `select` and per-row group-value reader for a report grouping, keyed by
 * the groupBy field name. Shared by `runReport` and the time-summary report
 * (`runTimeReport`).
 */
export function buildReportSelect(
  defs: CustomFieldView[],
  groupBy: string,
): { select: Prisma.BugSelect; groupValues: (row: Record<string, unknown>) => string | string[] | null } {
  const select: Prisma.BugSelect = {};
  let groupValues: (row: Record<string, unknown>) => string | string[] | null;
  const def = defs.find((d) => d.name === groupBy);
  if (def) {
    select.customValues = {
      where: { fieldId: def.id },
      select: {
        fieldId: true,
        value: true,
        valueText: true,
        valueDate: true,
        option: { select: { value: true } },
      },
    };
    groupValues = (row) => customGroupValue(def, (row.customValues ?? []) as CustomValueRow[]);
  } else if (groupBy === 'product') {
    select.product = { select: { name: true } };
    groupValues = (row) => (row.product as { name: string }).name;
  } else if (groupBy === 'component') {
    select.component = { select: { name: true } };
    groupValues = (row) => (row.component as { name: string }).name;
  } else if (groupBy === 'assignee') {
    select.assigneeEmail = true;
    groupValues = (row) => ((row.assigneeEmail as string | null) ?? '');
  } else if (groupBy === 'target_milestone') {
    select.targetMilestone = { select: { name: true } };
    groupValues = (row) => (row.targetMilestone as { name: string } | null)?.name ?? '';
  } else {
    const column = SCALAR_GROUP_COLUMNS[groupBy];
    (select as Record<string, boolean>)[column] = true;
    groupValues = (row) => (row[column] ?? '') as string | null;
  }
  return { select, groupValues };
}

export async function runReport(userId: number, input: ReportInput): Promise<Report> {
  if (!(await passesGroupParam('chartgroup', await getUserGroupIds(userId))))
    throw new ForbiddenError('not allowed to run reports');
  const sources = [
    input.chart !== undefined,
    input.savedSearchId !== undefined,
    input.quicksearch !== undefined,
  ].filter(Boolean).length;
  if (sources !== 1)
    throw new ValidationError('report requires exactly one of chart, savedSearchId or quicksearch');

  const defs = await loadDefinitions();
  try {
    validateGroupBy(input.groupBy, defs);
  } catch (err) {
    throw new ValidationError(err instanceof Error ? err.message : 'not a groupable field');
  }

  const chart =
    input.savedSearchId !== undefined
      ? ((await getSavedSearch(input.savedSearchId, userId)).chart as BooleanChart)
      : input.chart;
  const where = await compileBugWhere(userId, { quickSearch: input.quicksearch, chart });

  const { select, groupValues } = buildReportSelect(defs, input.groupBy);

  const [rows, total] = await prisma.$transaction([
    prisma.bug.findMany({ where, select, orderBy: { id: 'asc' }, take: REPORT_ROW_CAP }),
    prisma.bug.count({ where }),
  ]);
  const { groups, capped } = groupRows(rows.map(groupValues), total, REPORT_ROW_CAP);
  return { groupBy: input.groupBy, total, capped, groups };
}
