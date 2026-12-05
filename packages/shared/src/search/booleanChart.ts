import { z } from 'zod';
import type { FieldDef } from '../schemas/customFields';

export const OPERATORS = [
  'contains',
  'equals',
  'notEquals',
  'startsWith',
  'lessThan',
  'greaterThan',
  'lessThanEq',
  'greaterThanEq',
  'isEmpty',
  'isNotEmpty',
  // Real-regex matching (compiled to a raw SQL filter in the repository; the
  // schema carries them so the advanced form can offer them).
  'regexp',
  'notregexp',
  // History-date and history-actor operators (compiled to raw SQL in the
  // repository); the chart schema carries them so the advanced form can offer them.
  'changedbefore',
  'changedafter',
  'changedfrom',
  'changedto',
  'changedby',
] as const;
export const CHART_FIELDS = [
  'summary',
  'status',
  'priority',
  'severity',
  'assignee',
  'product',
  'component',
  'version',
  'os',
  'platform',
  'resolution',
  'assigned_to',
  'reporter',
  'qa_contact',
  'cc',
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
  'bug_id',
  'creation_ts',
  'delta_ts',
  'flag',
  'requestee',
  'setter',
  'attachmentDescription',
  'attachmentData',
  'attachmentMimeType',
  'blocked',
  'dependson',
  'see_also',
] as const;

/** The numeric time-tracking chart fields (decimal hours, no string matching). */
export const TIME_CHART_FIELDS = ['estimatedTime', 'remainingTime', 'actualTime'] as const;

/** Chart fields that wrap a relation name (not a column) and never a null leaf. */
const RELATION_FIELDS = new Set([
  'version',
  'cc',
  'flag',
  'requestee',
  'setter',
  'attachmentDescription',
  'attachmentData',
  'attachmentMimeType',
  'blocked',
  'dependson',
  'see_also',
]);

/** Time operators that take a value (no string matching, no empty forms). */
const TIME_OPERATORS = [
  'equals',
  'notEquals',
  'lessThan',
  'greaterThan',
  'lessThanEq',
  'greaterThanEq',
] as const;

/** Canonical non-negative decimal hours: no sign, whitespace, exponent or trailing dot. */
const TIME_VALUE = /^\d+(\.\d+)?$/;

/**
 * Execution-only field mapping: chart/quicksearch names → Prisma column names.
 * This is the single source of truth for both the chart compiler (shared) and
 * the quicksearch translator.
 */
export const EXEC_FIELD_MAP: Record<string, string> = {
  creation_ts: 'createdAt',
  delta_ts: 'updatedAt',
  bug_id: 'id',
  platform: 'hardware',
  reporter: 'reporterEmail',
};

/** Chart fields carrying a date (absolute ISO or relative `-7d` style). */
const DATE_CHART_FIELDS = [
  'deadline',
  'creation_ts',
  'delta_ts',
  'createdAt',
  'updatedAt',
] as const;

/** Relative-date forms: optional sign, integer, unit (m/h/d/w). */
const RELATIVE_DATE = /^[+-]?\d{1,6}(m|h|d|w)$/;

/**
 * Validates a date-ish value: an ISO/absolute timestamp that Date.parse accepts
 * or a relative expression. Throws Error naming the field on failure so the
 * repository maps it to a 400 instead of Prisma's 500.
 */
export function validateDateValue(field: string, value: string): void {
  if (RELATIVE_DATE.test(value)) return;
  if (!Number.isNaN(Date.parse(value))) return;
  throw new Error(`invalid date value for ${field}: ${value}`);
}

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

const conditionSchema = z
  .object({
    field: z.union([z.enum(CHART_FIELDS), z.string().regex(/^cf_[a-z0-9_]{1,60}$/)]),
    operator: z.enum(OPERATORS),
    // Booleans are accepted alongside their '1'/'0' strings for BOOLEAN custom fields.
    value: z.union([z.string(), z.boolean()]).optional(),
    // Negation wraps the leaf in NOT (e.g. quicksearch's `-status:NEW` / NOT).
    negated: z.boolean().optional(),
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
    if ((DATE_CHART_FIELDS as readonly string[]).includes(field)) {
      const addIssue = (message: string) => ctx.addIssue({ code: 'custom', message });
      if (operator === 'isEmpty' || operator === 'isNotEmpty') return;
      if (typeof value !== 'string' || !value) {
        addIssue(`${field} requires a date value`);
        return;
      }
      try {
        validateDateValue(field, value);
      } catch (err) {
        addIssue(err instanceof Error ? err.message : `invalid date value for ${field}`);
      }
      return;
    }
    if (RELATION_FIELDS.has(field) && (operator === 'isEmpty' || operator === 'isNotEmpty')) {
      ctx.addIssue({
        code: 'custom',
        message: `${field} does not support isEmpty/isNotEmpty operators`,
      });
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
    case 'version':
      return { version: { name: leaf } };
    case 'cc':
      return { ccs: { some: { email: leaf } } };
    case 'flag':
      return { flags: { some: { flagType: { name: leaf } } } };
    case 'requestee':
      return { flags: { some: { requesteeEmail: leaf } } };
    case 'setter':
      return { flags: { some: { setterEmail: leaf } } };
    case 'attachmentDescription':
      return { attachments: { some: { description: leaf } } };
    case 'attachmentData':
      return { attachments: { some: { filename: leaf } } };
    case 'attachmentMimeType':
      return { attachments: { some: { mimeType: leaf } } };
    case 'blocked':
      return { blockedBy: { some: { blocker: { id: leaf } } } };
    case 'dependson':
      return { blocks: { some: { blocks: { id: leaf } } } };
    case 'see_also':
      return { seeAlso: { some: { url: leaf } } };
    default:
      return { [EXEC_FIELD_MAP[field] ?? field]: leaf };
  }
}

/** Converts a chart string to the column's value type for exact comparisons. */
function typed(field: string, value: string): unknown {
  if (field === 'everconfirmed') return value === 'true';
  if ((DATE_CHART_FIELDS as readonly string[]).includes(field)) return resolveDateValue(value);
  if (field === 'votes') return Number(value);
  if (field === 'bug_id') return Number(value);
  if (field === 'flag') return value.replace(/\?+$/, '');
  if (field === 'blocked' || field === 'dependson') {
    const n = Number(value);
    if (!Number.isInteger(n) || n <= 0) throw new Error(`invalid bug id for ${field}: ${value}`);
    return n;
  }
  if ((TIME_CHART_FIELDS as readonly string[]).includes(field)) return Number(value);
  return value;
}

/** Resolves an absolute or relative date-ish value to an absolute Date (UTC). */
export function resolveDateValue(value: string): Date {
  const m = /^([+-]?)(\d{1,6})(m|h|d|w)$/.exec(value);
  if (m) {
    const unitMs = { m: 60_000, h: 3_600_000, d: 86_400_000, w: 604_800_000 }[
      m[3] as 'm' | 'h' | 'd' | 'w'
    ];
    const offset = Number(m[2]) * unitMs;
    const sign = m[1] === '-' ? -1 : 1;
    return new Date(Date.now() + sign * offset);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error(`invalid date value: ${value}`);
  return date;
}

function compileCondition(
  { field, operator, value = '', negated }: Condition,
  customFields?: Record<string, FieldDef>,
): Record<string, unknown> {
  const leaf = compileConditionLeaf({ field, operator, value }, customFields);
  return negated ? { NOT: leaf } : leaf;
}

function compileConditionLeaf(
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
    case 'lessThanEq':
      return wrap(field, { lte: typed(field, v) });
    case 'greaterThanEq':
      return wrap(field, { gte: typed(field, v) });
    case 'isEmpty':
      return wrap(field, null);
    case 'isNotEmpty':
      return { NOT: wrap(field, null) };
    case 'regexp':
    case 'notregexp':
    case 'changedbefore':
    case 'changedafter':
    case 'changedfrom':
    case 'changedto':
    case 'changedby':
      // Raw-SQL-only operators: the repository extracts these leaves before
      // calling compileChart; anything reaching here is a contract violation.
      throw new Error(`unsupported chart operator: ${operator}`);
    default:
      throw new Error(`unsupported chart operator: ${operator}`);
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
    typeof value === 'boolean'
      ? def.type === 'BOOLEAN'
        ? value
          ? '1'
          : '0'
        : String(value)
      : value;
  if (def.type === 'DATE' && operator !== 'isEmpty' && operator !== 'isNotEmpty') {
    if (typeof v !== 'string' || Number.isNaN(new Date(v).getTime()))
      throw new Error(`invalid date value for ${name} in chart: ${String(value)}`);
  }
  const some = (leaf: Record<string, unknown>) => ({
    customValues: { some: { fieldId: def.id, ...leaf } },
  });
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
    case 'lessThanEq':
    case 'greaterThanEq':
      return some(customRangeLeaf(def, operator, v));
    default:
      throw new Error(`unsupported chart operator: ${operator}`);
  }
}

/** Range/prefix operators map to `lt`/`gt`/`contains`/`startsWith` on the type's column. */
function customRangeLeaf(
  def: FieldDef,
  operator: Operator,
  value: string,
): Record<string, unknown> {
  const wrapValue = (v: unknown) =>
    operator === 'lessThan'
      ? { lt: v }
      : operator === 'greaterThan'
        ? { gt: v }
        : operator === 'lessThanEq'
          ? { lte: v }
          : operator === 'greaterThanEq'
            ? { gte: v }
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
    where: {
      AND: chart.map((group) => ({
        OR: group.map((c) => compileCondition(c, opts?.customFields)),
      })),
    },
  };
}
