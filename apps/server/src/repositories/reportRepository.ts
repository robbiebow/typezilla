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
      return mine
        .map((r) => r.option?.value ?? '')
        .filter(Boolean)
        .sort();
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
): {
  select: Prisma.BugSelect;
  groupValues: (row: Record<string, unknown>) => string | string[] | null;
} {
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
    groupValues = (row) => (row.assigneeEmail as string | null) ?? '';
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
    // `as never` on the args object: the generated BugSelect recursion exceeds
    // tsc's stack depth once the M5 whine/watch relations are in the graph.
    prisma.bug.findMany({ where, select, orderBy: { id: 'asc' }, take: REPORT_ROW_CAP } as never),
    prisma.bug.count({ where }),
  ]);
  const { groups, capped } = groupRows(rows.map(groupValues), total, REPORT_ROW_CAP);
  return { groupBy: input.groupBy, total, capped, groups };
}

// ── Tabular reports (M4) ─────────────────────────────────────────────────────

export type TabularPage = {
  value: string | null;
  rows: string[];
  columns: string[];
  cells: number[][];
  rowTotals: number[];
  columnTotals: number[];
  total: number;
};

export type TabularTable = {
  row: string;
  column: string | null;
  page: string | null;
  total: number;
  capped: boolean;
  pages: TabularPage[];
};

export type TabularInput = {
  row: string;
  column?: string;
  page?: string;
  chart?: BooleanChart;
  savedSearchId?: number;
  quicksearch?: string;
};

type AxisDef = { name: string; def: CustomFieldView | null };

function customAxisExtractor(def: CustomFieldView) {
  return (row: Record<string, unknown>): string[] => {
    const rows = ((row.customValues ?? []) as CustomValueRow[]).filter((r) => r.fieldId === def.id);
    const value = customGroupValue(def, rows);
    const list = Array.isArray(value) ? value.filter((v) => v !== '') : [value];
    return list.length === 0 ? [''] : list;
  };
}

function makeAxisExtractor(
  name: string,
  defs: CustomFieldView[],
): (row: Record<string, unknown>) => string[] {
  const def = defs.find((d) => d.name === name);
  if (def) return customAxisExtractor(def);
  switch (name) {
    case 'product':
      return (row) => [(row.product as { name: string }).name];
    case 'component':
      return (row) => [(row.component as { name: string }).name];
    case 'assignee':
      return (row) => [(row.assigneeEmail as string | null) ?? ''];
    case 'target_milestone':
      return (row) => [(row.targetMilestone as { name: string } | null)?.name ?? ''];
    default: {
      const column = SCALAR_GROUP_COLUMNS[name];
      return (row) => [(row[column] as string | null) ?? ''];
    }
  }
}

function combinedReportSelect(defs: CustomFieldView[], axes: string[]): Prisma.BugSelect {
  const select: Prisma.BugSelect = {};
  const customIds: number[] = [];
  for (const name of axes) {
    const def = defs.find((d) => d.name === name);
    if (def) {
      customIds.push(def.id);
      continue;
    }
    if (name === 'product') select.product = { select: { name: true } };
    else if (name === 'component') select.component = { select: { name: true } };
    else if (name === 'assignee') select.assigneeEmail = true;
    else if (name === 'target_milestone') select.targetMilestone = { select: { name: true } };
    else (select as Record<string, boolean>)[SCALAR_GROUP_COLUMNS[name]] = true;
  }
  if (customIds.length > 0) {
    select.customValues = {
      where: { fieldId: { in: customIds } },
      select: {
        fieldId: true,
        value: true,
        valueText: true,
        valueDate: true,
        option: { select: { value: true } },
      },
    };
  }
  return select;
}

function sortAxes(values: string[], emptyFirst: boolean): string[] {
  return [...values].sort((a, b) => {
    if (emptyFirst) {
      if (a === '') return -1;
      if (b === '') return 1;
      return a < b ? -1 : a > b ? 1 : 0;
    }
    if (a === '') return 1;
    if (b === '') return -1;
    return a < b ? -1 : a > b ? 1 : 0;
  });
}

/**
 * Dimensional table (report.cgi): row/column/page axes over the same
 * visibility-gated `compileBugWhere` query source as `runReport`. A 1D table
 * (no column axis) has a single `Total` column. Empty intersections are zero;
 * totals are computed from the matching visible bugs.
 */
export async function runTabularReport(userId: number, input: TabularInput): Promise<TabularTable> {
  if (!(await passesGroupParam('chartgroup', await getUserGroupIds(userId))))
    throw new ForbiddenError('not allowed to run reports');

  const axes = [input.row, input.column, input.page].filter((a): a is string => a !== undefined);
  if (axes.length === 0) throw new ValidationError('row is required');
  if (new Set(axes).size !== axes.length) throw new ValidationError('dimensions must be distinct');

  const sources = [
    input.chart !== undefined,
    input.savedSearchId !== undefined,
    input.quicksearch !== undefined,
  ].filter(Boolean).length;
  if (sources !== 1)
    throw new ValidationError('report requires exactly one of chart, savedSearchId or quicksearch');

  const defs = await loadDefinitions();
  for (const name of axes) {
    try {
      validateGroupBy(name, defs);
    } catch (err) {
      throw new ValidationError(err instanceof Error ? err.message : 'not a groupable field');
    }
  }

  const chart =
    input.savedSearchId !== undefined
      ? ((await getSavedSearch(input.savedSearchId, userId)).chart as BooleanChart)
      : input.chart;
  const where = await compileBugWhere(userId, { quickSearch: input.quicksearch, chart });

  const select = combinedReportSelect(defs, axes);
  const rowExtractor = makeAxisExtractor(input.row, defs);
  const columnExtractor = input.column !== undefined ? makeAxisExtractor(input.column, defs) : null;
  const pageExtractor = input.page !== undefined ? makeAxisExtractor(input.page, defs) : null;

  const [rows, total] = await prisma.$transaction([
    prisma.bug.findMany({ where, select, orderBy: { id: 'asc' }, take: REPORT_ROW_CAP } as never),
    prisma.bug.count({ where }),
  ]);

  // nested maps: page → row → col → count
  const cellCounts = new Map<string, Map<string, Map<string, number>>>();
  const pageBugs = new Map<string, number>();
  for (const bug of rows) {
    const dict = bug as Record<string, unknown>;
    const pageValues = pageExtractor ? pageExtractor(dict) : [''];
    for (const pageValue of pageValues) {
      pageBugs.set(pageValue, (pageBugs.get(pageValue) ?? 0) + 1);
      if (!cellCounts.has(pageValue)) cellCounts.set(pageValue, new Map());
      const pageCells = cellCounts.get(pageValue)!;
      const rowValues = rowExtractor(dict);
      const colValues = columnExtractor ? columnExtractor(dict) : ['Total'];
      for (const rv of rowValues) {
        if (!pageCells.has(rv)) pageCells.set(rv, new Map());
        const rowCells = pageCells.get(rv)!;
        for (const cv of colValues) {
          rowCells.set(cv, (rowCells.get(cv) ?? 0) + 1);
        }
      }
    }
  }

  const pageValues = pageExtractor ? sortAxes([...pageBugs.keys()], false) : [''];
  const pages: TabularPage[] = pageValues.map((pageValue) => {
    const rowsSet = cellCounts.get(pageValue) ?? new Map<string, Map<string, number>>();
    const rowValues = sortAxes([...rowsSet.keys()], false);
    const colValues = columnExtractor
      ? sortAxes([...new Set([...rowsSet.values()].flatMap((m) => [...m.keys()]))], true)
      : ['Total'];
    const cells: number[][] = [];
    const rowTotals: number[] = [];
    for (const rv of rowValues) {
      const cellRow: number[] = [];
      let rowTotal = 0;
      for (const cv of colValues) {
        const count = rowsSet.get(rv)?.get(cv) ?? 0;
        cellRow.push(count);
        rowTotal += count;
      }
      cells.push(cellRow);
      rowTotals.push(rowTotal);
    }
    const columnTotals: number[] = colValues.map((_, j) =>
      cells.reduce((sum, row) => sum + row[j], 0),
    );
    const pageTotal = pageBugs.get(pageValue) ?? 0;
    return {
      value: pageExtractor ? pageValue : null,
      rows: rowValues,
      columns: colValues,
      cells,
      rowTotals,
      columnTotals,
      total: pageTotal,
    };
  });

  return {
    row: input.row,
    column: input.column ?? null,
    page: input.page ?? null,
    total,
    capped: total > rows.length,
    pages,
  };
}
