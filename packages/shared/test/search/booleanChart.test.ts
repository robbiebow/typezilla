import { describe, expect, it } from 'vitest';
import { booleanChartSchema, compileChart, type BooleanChart } from '../../src/search/booleanChart';

describe('booleanChartSchema', () => {
  it('accepts a valid chart', () => {
    const chart = [[{ field: 'summary', operator: 'contains', value: 'x' }]];
    expect(booleanChartSchema.safeParse(chart).success).toBe(true);
  });

  it('rejects an unknown operator', () => {
    const chart = [[{ field: 'summary', operator: 'regex', value: 'x' }]];
    expect(booleanChartSchema.safeParse(chart).success).toBe(false);
  });

  it('rejects an unknown field', () => {
    const chart = [[{ field: 'reporterEmail', operator: 'equals', value: 'x' }]];
    expect(booleanChartSchema.safeParse(chart).success).toBe(false);
  });

  it('rejects an empty group', () => {
    expect(booleanChartSchema.safeParse([[]]).success).toBe(false);
  });
});

const one = (field: string, operator: string, value = ''): BooleanChart =>
  [[{ field, operator, value } as never]];
/** Unwraps the single condition from a one-group, one-condition chart. */
const single = (field: string, operator: string, value = '') =>
  compileChart(one(field, operator, value)).where;

describe('compileChart operators', () => {
  it('contains', () => {
    expect(compileChart(one('summary', 'contains', 'x')).where).toEqual({
      AND: [{ OR: [{ summary: { contains: 'x' } }] }],
    });
  });
  it('equals', () => {
    expect(single('status', 'equals', 'NEW')).toEqual({ AND: [{ OR: [{ status: 'NEW' }] }] });
  });
  it('notEquals', () => {
    expect(single('status', 'notEquals', 'NEW')).toEqual({
      AND: [{ OR: [{ NOT: { status: 'NEW' } }] }],
    });
  });
  it('startsWith', () => {
    expect(single('summary', 'startsWith', 'x')).toEqual({
      AND: [{ OR: [{ summary: { startsWith: 'x' } }] }],
    });
  });
  it('isEmpty', () => {
    expect(single('resolution', 'isEmpty')).toEqual({ AND: [{ OR: [{ resolution: null }] }] });
  });
  it('isNotEmpty', () => {
    expect(single('resolution', 'isNotEmpty')).toEqual({
      AND: [{ OR: [{ NOT: { resolution: null } }] }],
    });
  });
});

describe('compileChart relations and combinators', () => {
  it('maps product equals to the product name relation', () => {
    expect(single('product', 'equals', 'Foo')).toEqual({
      AND: [{ OR: [{ product: { name: 'Foo' } }] }],
    });
  });

  it('maps component equals to the component name relation', () => {
    expect(single('component', 'equals', 'Bar')).toEqual({
      AND: [{ OR: [{ component: { name: 'Bar' } }] }],
    });
  });

  it('maps assignee equals to the component default assignee', () => {
    expect(single('assignee', 'equals', 'a@x')).toEqual({
      AND: [{ OR: [{ component: { defaultAssignee: 'a@x' } }] }],
    });
  });

  it('ORs the conditions within a group', () => {
    const chart: BooleanChart = [
      [
        { field: 'status', operator: 'equals', value: 'NEW' },
        { field: 'status', operator: 'equals', value: 'ASSIGNED' },
      ],
    ];
    expect(compileChart(chart).where).toEqual({
      AND: [{ OR: [{ status: 'NEW' }, { status: 'ASSIGNED' }] }],
    });
  });

  it('ANDs the groups of a chart in order', () => {
    const chart: BooleanChart = [
      [{ field: 'status', operator: 'equals', value: 'NEW' }],
      [{ field: 'priority', operator: 'equals', value: 'P1' }],
    ];
    expect(compileChart(chart).where).toEqual({
      AND: [{ OR: [{ status: 'NEW' }] }, { OR: [{ priority: 'P1' }] }],
    });
  });

  it('compiles an empty chart to an empty where', () => {
    expect(compileChart([])).toEqual({ where: {} });
  });
});
