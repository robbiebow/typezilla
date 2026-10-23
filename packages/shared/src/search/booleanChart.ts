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
    default:
      return { [field]: leaf };
  }
}

function compileCondition({ field, operator, value = '' }: Condition): Record<string, unknown> {
  switch (operator) {
    case 'contains':
      return wrap(field, { contains: value });
    case 'startsWith':
      return wrap(field, { startsWith: value });
    case 'equals':
      return wrap(field, value);
    case 'notEquals':
      return { NOT: wrap(field, value) };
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
