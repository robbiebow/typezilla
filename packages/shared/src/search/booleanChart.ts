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
] as const;

export type Operator = (typeof OPERATORS)[number];
export type ChartField = (typeof CHART_FIELDS)[number];
/** A custom-field chart name: `cf_` plus 1-60 lowercase letters, digits or underscores. */
export type CustomFieldChartName = `cf_${string}`;
/** Structural stand-in for Prisma.BugWhereInput (shared has no Prisma dependency). */
export type BugWhere = Record<string, unknown>;

const conditionSchema = z.object({
  field: z.union([z.enum(CHART_FIELDS), z.string().regex(/^cf_[a-z0-9_]{1,60}$/)]),
  operator: z.enum(OPERATORS),
  value: z.string().optional(),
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
    default:
      return { [field]: leaf };
  }
}

/** Converts a chart string to the column's value type for exact comparisons. */
function typed(field: string, value: string): unknown {
  if (field === 'everconfirmed') return value === 'true';
  if (field === 'deadline') return new Date(value);
  return value;
}

function compileCondition(
  { field, operator, value = '' }: Condition,
  customFields?: Record<string, FieldDef>,
): Record<string, unknown> {
  if (field.startsWith('cf_')) {
    return compileCustomCondition(field, operator, value, customFields);
  }
  switch (operator) {
    case 'contains':
      return wrap(field, { contains: value });
    case 'startsWith':
      return wrap(field, { startsWith: value });
    case 'equals':
      return wrap(field, typed(field, value));
    case 'notEquals':
      return { NOT: wrap(field, typed(field, value)) };
    case 'lessThan':
      return wrap(field, { lt: typed(field, value) });
    case 'greaterThan':
      return wrap(field, { gt: typed(field, value) });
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
      return { valueText: value };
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
  value: string,
  customFields?: Record<string, FieldDef>,
): Record<string, unknown> {
  const def = customFields?.[name];
  if (!def) throw new Error(`unknown custom field in chart: ${name}`);
  const some = (leaf: Record<string, unknown>) => ({ customValues: { some: { fieldId: def.id, ...leaf } } });
  switch (operator) {
    case 'isEmpty':
      return { customValues: { none: { fieldId: def.id } } };
    case 'isNotEmpty':
      return some({});
    case 'equals':
      return some(customEqualsLeaf(def, value));
    case 'notEquals':
      return { NOT: some(customEqualsLeaf(def, value)) };
    case 'contains':
    case 'startsWith':
    case 'lessThan':
    case 'greaterThan':
      return some(customRangeLeaf(def, operator, value));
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
      return { valueText: wrapValue(value) };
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
