import { z } from 'zod';

export const OPERATORS = [
  'contains',
  'equals',
  'notEquals',
  'startsWith',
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
/** Structural stand-in for Prisma.BugWhereInput (shared has no Prisma dependency). */
export type BugWhere = Record<string, unknown>;

const conditionSchema = z.object({
  field: z.enum(CHART_FIELDS),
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

function compileCondition({ field, operator, value = '' }: Condition): Record<string, unknown> {
  switch (operator) {
    case 'contains':
      return wrap(field, { contains: value });
    case 'startsWith':
      return wrap(field, { startsWith: value });
    case 'equals':
      return wrap(field, typed(field, value));
    case 'notEquals':
      return { NOT: wrap(field, typed(field, value)) };
    case 'isEmpty':
      return wrap(field, null);
    case 'isNotEmpty':
      return { NOT: wrap(field, null) };
  }
}

/** Translates a chart (AND of OR-groups) into a Prisma-shaped where clause. */
export function compileChart(chart: BooleanChart): { where: BugWhere } {
  if (chart.length === 0) return { where: {} };
  return { where: { AND: chart.map((group) => ({ OR: group.map(compileCondition) })) } };
}
