import { z } from 'zod';
import type { FieldDef } from '../schemas/customFields';

export const OPERATORS = [
  'contains',
  'equals',
  'notEquals',
  'startsWith',
  'lessThan',
  'greaterThan',
  'isEmpty',
  'isNotEmpty',
] as const;
export const CHART_FIELDS = [
  'summary',
  'status',
  'priority',
  'severity',
  'assignee',
  'product',
  'component',
  'resolution',
  'assigned_to',
  'qa_contact',
  'alias',
  'whiteboard',
  'target_milestone',
  'keywords',
  'everconfirmed',
  'deadline',
  'votes',
  'estimatedTime',
  'remainingTime',
  'actualTime',
] as const;

/** The numeric time-tracking chart fields (decimal hours, no string matching). */
export const TIME_CHART_FIELDS = ['estimatedTime', 'remainingTime', 'actualTime'] as const;

/** Time operators that take a value (no string matching, no empty forms). */
const TIME_OPERATORS = [
  'equals',
  'notEquals',
  'lessThan',
  'greaterThan',
] as const;

/** Canonical non-negative decimal hours: no sign, whitespace, exponent or trailing dot. */
const TIME_VALUE = /^\d+(\.\d+)?$/;

/** Operators meaningful for the numeric votes count (no string matching). */
const VOTES_OPERATORS = [
  'equals',
  'notEquals',
  'lessThan',
  'greaterThan',
  'isEmpty',
  'isNotEmpty',
] as const;

/** Votes operators that take no value ("no votes" is the zero count). */
const VOTES_EMPTY_OPERATORS = ['isEmpty', 'isNotEmpty'] as const;

export type Operator = (typeof OPERATORS)[number];
export type ChartField = (typeof CHART_FIELDS)[number];
/** Structural stand-in for Prisma.BugWhereInput (shared has no Prisma dependency). */
export type BugWhere = Record<string, unknown>;

const conditionSchema = z.object({
  field: z.union([z.enum(CHART_FIELDS), z.string().regex(/^cf_[a-z0-9_]{1,60}$/)]),
  operator: z.enum(OPERATORS),
  // Booleans are accepted alongside their '1'/'0' strings for BOOLEAN custom fields.
  value: z.union([z.string(), z.boolean()]).optional(),
})
  // One issue per invalid votes condition, in check order (operator, then value
  // shape, then range), so first-issue extraction downstream is deterministic.
  .superRefine(({ field, operator, value }, ctx) => {
    if ((TIME_CHART_FIELDS as readonly string[]).includes(field)) {
      const addIssue = (message: string) => ctx.addIssue({ code: 'custom', message });
      if (!(TIME_OPERATORS as readonly string[]).includes(operator)) {
        addIssue(`${field} supports only numeric comparison operators`);
        return;
      }
      if (typeof value !== 'string' || !TIME_VALUE.test(value)) {
        addIssue(`${field} requires a non-negative decimal hours value`);
      }
      return;
    }
    if (field !== 'votes') return;
    const addIssue = (message: string) => ctx.addIssue({ code: 'custom', message });
    if (!(VOTES_OPERATORS as readonly string[]).includes(operator)) {
      addIssue('votes supports only numeric and empty operators');
      return;
    }
    if ((VOTES_EMPTY_OPERATORS as readonly string[]).includes(operator)) return;
    // Numeric comparisons take a canonical optional-negative integer string:
    // no whitespace, hex, exponent, or decimal forms. Empty operators omit the value.
    if (typeof value !== 'string' || !/^-?\d+$/.test(value)) {
      addIssue('votes requires a canonical integer value');
      return;
    }
    const numericValue = Number(value);
    if (numericValue < -2147483648 || numericValue > 2147483647) {
      addIssue('votes value must fit in a signed 32-bit integer');
    }
  });
export const booleanChartSchema = z.array(z.array(conditionSchema).min(1));

export type Condition = z.infer<typeof conditionSchema>;
export type BooleanChartGroup = Condition[];
export type BooleanChart = BooleanChartGroup[];

/** Wraps a leaf in the relation path for a chart field. */
function wrap(field: string, leaf: unknown): Record<string, unknown> {
  switch (field) {
    case 'product':
      return { product: { name: leaf } };
    case 'component':
      return { component: { name: leaf } };
    case 'assignee':
      return { component: { defaultAssignee: leaf } };
    case 'assigned_to':
      return { assigneeEmail: leaf };
    case 'qa_contact':
      return { qaContactEmail: leaf };
    case 'target_milestone':
      // a missing milestone is a null foreign key, not a null name
      if (leaf === null) return { targetMilestoneId: null };
      return { targetMilestone: { name: leaf } };
    case 'keywords':
      // "no keywords" has no name leaf: use the relation filter instead
      if (leaf === null) return { keywords: { none: {} } };
      return { keywords: { some: { keyword: { name: leaf } } } };
    case 'votes':
      // the count is never null: "no votes" is zero, on the denormalized total
      return { votesTotal: leaf === null ? 0 : leaf };
    default:
      return { [field]: leaf };
  }
}

/** Converts a chart string to the column's value type for exact comparisons. */
function typed(field: string, value: string): unknown {
  if (field === 'everconfirmed') return value === 'true';
  if (field === 'deadline') return new Date(value);
  if (field === 'votes') return Number(value);
  if ((TIME_CHART_FIELDS as readonly string[]).includes(field)) return Number(value);
  return value;
}

function compileCondition(
  { field, operator, value = '' }: Condition,
  customFields?: Record<string, FieldDef>,
): Record<string, unknown> {
  if (field.startsWith('cf_')) {
    return compileCustomCondition(field, operator, value, customFields);
  }
  const v = typeof value === 'boolean' ? String(value) : value;
  switch (operator) {
    case 'contains':
      return wrap(field, { contains: v });
    case 'startsWith':
      return wrap(field, { startsWith: v });
    case 'equals':
      return wrap(field, typed(field, v));
    case 'notEquals':
      return { NOT: wrap(field, typed(field, v)) };
    case 'lessThan':
      return wrap(field, { lt: typed(field, v) });
    case 'greaterThan':
      return wrap(field, { gt: typed(field, v) });
    case 'isEmpty':
      return wrap(field, null);
    case 'isNotEmpty':
      return { NOT: wrap(field, null) };
  }
}

/** The typed value part of a `cf_*` leaf for equals-style comparisons. */
function customEqualsLeaf(def: FieldDef, value: string): Record<string, unknown> {
  switch (def.type) {
    case 'TEXT':
    case 'LARGE_TEXT':
    case 'BUG_URLS':
      return { valueText: value };
    case 'BUG_ID':
      return { valueInt: Number(value) };
    case 'DATE':
      return { valueDate: new Date(value) };
    case 'BOOLEAN':
      return { value };
    case 'SELECT':
    case 'MULTI_SELECT':
      return { option: { value } };
  }
}

/** Compiles a `cf_*` condition to a Prisma relation filter over BugCustomValue. */
function compileCustomCondition(
  name: string,
  operator: Operator,
  value: string | boolean,
  customFields?: Record<string, FieldDef>,
): Record<string, unknown> {
  const def = customFields?.[name];
  if (!def) throw new Error(`unknown custom field in chart: ${name}`);
  // Booleans normalise to the stored '1'/'0' for BOOLEAN fields; an invalid date is
  // rejected here (the repository maps it to ValidationError/400) instead of reaching
  // Prisma as an Invalid Date and failing with a 500.
  const v =
    typeof value === 'boolean' ? (def.type === 'BOOLEAN' ? (value ? '1' : '0') : String(value)) : value;
  if (def.type === 'DATE' && operator !== 'isEmpty' && operator !== 'isNotEmpty') {
    if (typeof v !== 'string' || Number.isNaN(new Date(v).getTime()))
      throw new Error(`invalid date value for ${name} in chart: ${String(value)}`);
  }
  const some = (leaf: Record<string, unknown>) => ({ customValues: { some: { fieldId: def.id, ...leaf } } });
  switch (operator) {
    case 'isEmpty':
      return { customValues: { none: { fieldId: def.id } } };
    case 'isNotEmpty':
      return some({});
    case 'equals':
      return some(customEqualsLeaf(def, v));
    case 'notEquals':
      return { NOT: some(customEqualsLeaf(def, v)) };
    case 'contains':
    case 'startsWith':
    case 'lessThan':
    case 'greaterThan':
      return some(customRangeLeaf(def, operator, v));
  }
}

/** Range/prefix operators map to `lt`/`gt`/`contains`/`startsWith` on the type's column. */
function customRangeLeaf(def: FieldDef, operator: Operator, value: string): Record<string, unknown> {
  const wrapValue = (v: unknown) =>
    operator === 'lessThan'
      ? { lt: v }
      : operator === 'greaterThan'
        ? { gt: v }
        : operator === 'contains'
          ? { contains: v }
          : { startsWith: v };
  switch (def.type) {
    case 'TEXT':
    case 'LARGE_TEXT':
    case 'BUG_URLS':
      return { valueText: wrapValue(value) };
    case 'BUG_ID':
      return { valueInt: wrapValue(Number(value)) };
    case 'DATE':
      return { valueDate: wrapValue(new Date(value)) };
    case 'BOOLEAN':
      return { value: wrapValue(value) };
    case 'SELECT':
    case 'MULTI_SELECT':
      return { option: { value: wrapValue(value) } };
  }
}

/** Translates a chart (AND of OR-groups) into a Prisma-shaped where clause. */
export function compileChart(
  chart: BooleanChart,
  opts?: { customFields?: Record<string, FieldDef> },
): { where: BugWhere } {
  if (chart.length === 0) return { where: {} };
  return {
    where: { AND: chart.map((group) => ({ OR: group.map((c) => compileCondition(c, opts?.customFields)) })) },
  };
}
