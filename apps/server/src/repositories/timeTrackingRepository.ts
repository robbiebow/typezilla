/**
 * Bugzilla 5.2 time tracking (task 45). `estimatedTime`/`remainingTime`/
 * `workTime` store the canonical two-decimal string of a decimal(7,2) value,
 * so the exact source representation round-trips ('0.00' stays '0.00').
 * `actualTime` is derived from the summed comment work time. All time data is
 * visible only to members of the group named by the `timetrackinggroup`
 * parameter (strict membership: a blank or unknown group hides it from
 * everyone).
 */
import { groupRows, validateGroupBy, type BooleanChart, type Condition } from '@typezilla/shared';
import { prisma } from '../db';
import { Prisma } from '../generated/prisma/client';
import { ForbiddenError, ValidationError } from '../errors';
import { compileBugWhere } from './bugRepository';
import { REPORT_ROW_CAP, buildReportSelect, type ReportInput } from './reportRepository';
import { loadDefinitions } from './customFieldRepository';
import { inGroupParam, passesGroupParam } from './paramEffects';
import { getUserGroupIds } from './permissionRepository';
import { getSavedSearch } from './savedSearchRepository';

/** Strict membership in the `timetrackinggroup` group (false when blank/unknown). */
export async function isTimeTrackingMember(userId: number): Promise<boolean> {
  return inGroupParam('timetrackinggroup', await getUserGroupIds(userId));
}

/**
 * Activity/change field names carrying time data: the canonical camelCase
 * fields plus the snake_case names an import may keep verbatim.
 */
export const TIME_ACTIVITY_FIELDS: ReadonlySet<string> = new Set([
  'estimatedTime',
  'remainingTime',
  'workTime',
  'estimated_time',
  'remaining_time',
  'work_time',
]);

/** True for an activity/change field that carries time data. */
export function isTimeActivityField(field: string): boolean {
  return TIME_ACTIVITY_FIELDS.has(field);
}

/**
 * Redacts the time rows of an activity/change history for a viewer: members
 * of `timetrackinggroup` keep every row, everyone else keeps only the
 * non-time rows. Private-row filtering is the caller's concern.
 */
export async function redactTimeActivity<T extends { field: string }>(
  rows: T[],
  viewerId: number,
): Promise<T[]> {
  if (await isTimeTrackingMember(viewerId)) return rows;
  return rows.filter((row) => !isTimeActivityField(row.field));
}

/**
 * Canonical storage form of a time value: the two-decimal string
 * (`12.34` → '12.34', `0` → '0.00'); null/undefined pass through so an
 * omitted input stays omitted and an explicit null clears the column.
 */
export function toTimeStorage(value: number | null | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return value.toFixed(2);
}

/** The stored time string as a number (null when unset). */
function timeNumber(value: string | null | undefined): number | null {
  return value == null ? null : Number(value);
}

/** Sums a bug's non-null comment work times; bugs without work are zero. */
export async function sumBugCommentWorkTime(bugId: number): Promise<number> {
  const sums = await sumBugCommentWorkTimes([bugId]);
  return sums.get(bugId) ?? 0;
}

/**
 * Sums comment work time per bug id (bugs absent from the map are zero). The
 * work-time column is a string, so the sum runs in SQL (numeric cast).
 */
export async function sumBugCommentWorkTimes(bugIds: number[]): Promise<Map<number, number>> {
  if (bugIds.length === 0) return new Map();
  const rows = await prisma.$queryRaw<{ bugId: number; total: string }[]>`
    SELECT bugId AS "bugId", COALESCE(SUM(workTime), 0) AS "total"
    FROM BugComment
    WHERE bugId IN (${Prisma.join(bugIds)}) AND workTime IS NOT NULL
    GROUP BY bugId`;
  return new Map(rows.map((row) => [row.bugId, Number(row.total)]));
}

/**
 * Adds `actualTime` (summed comment work) to a bug response, or redacts all
 * three time fields to null for non-members of `timetrackinggroup`.
 */
export async function withTimeTracking<
  T extends { id: number; estimatedTime: number | null; remainingTime: number | null },
>(
  bug: T,
  userId: number,
): Promise<
  T & { estimatedTime: number | null; remainingTime: number | null; actualTime: number | null }
> {
  if (!(await isTimeTrackingMember(userId))) {
    return { ...bug, estimatedTime: null, remainingTime: null, actualTime: null };
  }
  return { ...bug, actualTime: await sumBugCommentWorkTime(bug.id) };
}

/** The numeric comparison operators a time chart predicate may use. */
const PREDICATE_OPERATOR_SQL: Record<string, string> = {
  equals: '=',
  notEquals: '<>',
  lessThan: '<',
  greaterThan: '>',
  lessThanEq: '<=',
  greaterThanEq: '>=',
};

export type TimePredicate = {
  field: string;
  operator: keyof typeof PREDICATE_OPERATOR_SQL;
  value: number;
};

/** The stored (or derived) column expression a time predicate is evaluated against. */
const PREDICATE_EXPRESSION: Record<string, string> = {
  estimatedTime: 'CAST(b.estimatedTime AS DECIMAL(7, 2))',
  remainingTime: 'CAST(b.remainingTime AS DECIMAL(7, 2))',
  // Derived sum; bugs with no work read as zero.
  actualTime: 'COALESCE(w.s, 0)',
};

/**
 * Each OR group's time predicates, in chart order (an empty array for a group
 * without time conditions). Only numeric-comparison conditions qualify.
 */
export function timePredicateGroupsFromChart(chart: BooleanChart | undefined): TimePredicate[][] {
  return (chart ?? []).map((group) =>
    (group as Condition[])
      .filter((c) => c.field in PREDICATE_EXPRESSION)
      .filter((c) => (c.operator as string) in PREDICATE_OPERATOR_SQL)
      .map((c) => ({
        field: c.field,
        operator: c.operator as keyof typeof PREDICATE_OPERATOR_SQL,
        value: Number(c.value),
      })),
  );
}

/**
 * Bug ids whose stored (or derived) time satisfies at least one predicate:
 * the time conditions of one OR group. The time columns are strings (and
 * `actualTime` is a derived sum, not a column), so the predicates are
 * evaluated in SQL with an explicit numeric cast.
 */
export async function timeMatchingIds(predicates: TimePredicate[]): Promise<number[]> {
  // Expressions/operators come from fixed maps and values are validated
  // non-negative decimals, so the clause is safe to inline as raw SQL.
  const whereSql = Prisma.raw(
    predicates
      .map(
        (p) => `${PREDICATE_EXPRESSION[p.field]} ${PREDICATE_OPERATOR_SQL[p.operator]} ${p.value}`,
      )
      .join(' OR '),
  );
  const rows = await prisma.$queryRaw<{ id: number }[]>`
    SELECT b.id AS id
    FROM Bug b
    LEFT JOIN (
      SELECT bugId, COALESCE(SUM(workTime), 0) AS s
      FROM BugComment
      WHERE workTime IS NOT NULL
      GROUP BY bugId
    ) w ON w.bugId = b.id
    WHERE ${whereSql}`;
  return rows.map((row) => row.id);
}

export type TimeReportGroup = {
  value: string;
  count: number;
  estimatedTime: number;
  remainingTime: number;
  actualTime: number;
};

export type TimeReport = {
  groupBy: string;
  total: number;
  capped: boolean;
  groups: TimeReportGroup[];
};

type TimeRow = { id: number; estimatedTime: string | null; remainingTime: string | null } & Record<
  string,
  unknown
>;

/** The group values one row contributes, mirroring `groupRows`' expansion. */
function expandedGroupValues(row: string | string[] | null | undefined): string[] {
  if (Array.isArray(row)) {
    const options = [...new Set(row.filter((o) => o !== '' && o !== null && o !== undefined))];
    return options.length === 0 ? [''] : options;
  }
  return [row ?? ''];
}

/**
 * Time-summary report: grouped counts plus the three summed time columns, in
 * the existing report order. Gated on both the report group (`chartgroup`)
 * and strict `timetrackinggroup` membership.
 */
export async function runTimeReport(userId: number, input: ReportInput): Promise<TimeReport> {
  const [canReport, canSeeTime] = await Promise.all([
    passesGroupParam('chartgroup', await getUserGroupIds(userId)),
    isTimeTrackingMember(userId),
  ]);
  if (!canReport || !canSeeTime) throw new ForbiddenError('not allowed to run time reports');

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

  const { select: groupSelect, groupValues } = buildReportSelect(defs, input.groupBy);
  const select = {
    id: true,
    estimatedTime: true,
    remainingTime: true,
    ...groupSelect,
  } as Prisma.BugSelect;

  const [rows, total] = await prisma.$transaction([
    prisma.bug.findMany<Prisma.BugFindManyArgs>({
      where,
      select,
      orderBy: { id: 'asc' },
      take: REPORT_ROW_CAP,
    }),
    prisma.bug.count({ where }),
  ]);

  const sums = await sumBugCommentWorkTimes(rows.map((row) => row.id));
  const byValue = new Map<string, Omit<TimeReportGroup, 'value'>>();
  const values: (string | string[] | null)[] = [];
  for (const row of rows as TimeRow[]) {
    const value = groupValues(row as Record<string, unknown>);
    values.push(value);
    for (const key of expandedGroupValues(value)) {
      const groupSums = byValue.get(key) ?? {
        count: 0,
        estimatedTime: 0,
        remainingTime: 0,
        actualTime: 0,
      };
      groupSums.count += 1;
      groupSums.estimatedTime += timeNumber(row.estimatedTime) ?? 0;
      groupSums.remainingTime += timeNumber(row.remainingTime) ?? 0;
      groupSums.actualTime += sums.get(row.id) ?? 0;
      byValue.set(key, groupSums);
    }
  }
  const { groups, capped } = groupRows(values, total, REPORT_ROW_CAP);
  return {
    groupBy: input.groupBy,
    total,
    capped,
    groups: groups.map((group) => ({
      ...group,
      ...(byValue.get(group.value) ?? { estimatedTime: 0, remainingTime: 0, actualTime: 0 }),
    })),
  };
}
