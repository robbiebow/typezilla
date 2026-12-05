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

  it('rejects a non-numeric value for the votes field, but accepts a numeric one', () => {
    const nonnumeric = [[{ field: 'votes', operator: 'equals', value: 'abc' }]];
    expect(booleanChartSchema.safeParse(nonnumeric).success).toBe(false);
    const numeric = [[{ field: 'votes', operator: 'equals', value: '5' }]];
    expect(booleanChartSchema.safeParse(numeric).success).toBe(true);
  });

  // M5 review follow-up: each invalid votes condition yields exactly ONE issue
  // with a specific message, so first-issue extraction downstream is deterministic.
  it.each([
    [
      'an invalid votes operator',
      { field: 'votes', operator: 'contains', value: '1' },
      'votes supports only numeric and empty operators',
    ],
    [
      'a malformed numeric value',
      { field: 'votes', operator: 'equals', value: 'abc' },
      'votes requires a canonical integer value',
    ],
    [
      'an out-of-range numeric value',
      { field: 'votes', operator: 'greaterThan', value: '2147483648' },
      'votes value must fit in a signed 32-bit integer',
    ],
  ] as [string, Record<string, unknown>, string][])(
    'rejects %s on votes with exactly one issue carrying its specific message',
    (_label, condition, message) => {
      const result = booleanChartSchema.safeParse([[condition]]);

      expect(result.success).toBe(false);
      if (result.success) return;
      expect(result.error.issues).toHaveLength(1);
      expect(result.error.issues[0]!.message).toBe(message);
    },
  );

  it('rejects string-only operators on votes', () => {
    for (const operator of ['contains', 'startsWith']) {
      const chart = [[{ field: 'votes', operator, value: '5' }]];
      expect(booleanChartSchema.safeParse(chart).success).toBe(false);
    }
  });

  it('rejects boolean values for votes', () => {
    for (const value of [true, false]) {
      const chart = [[{ field: 'votes', operator: 'equals', value }]];
      expect(booleanChartSchema.safeParse(chart).success).toBe(false);
    }
  });

  it('rejects Infinity, NaN, and whitespace-only values for votes', () => {
    for (const value of ['Infinity', '-Infinity', 'NaN', ' ', '\t']) {
      const chart = [[{ field: 'votes', operator: 'equals', value }]];
      expect(booleanChartSchema.safeParse(chart).success).toBe(false);
    }
  });

  it('accepts zero and negative-integer strings for votes', () => {
    for (const value of ['0', '-3', '42']) {
      const chart = [[{ field: 'votes', operator: 'equals', value }]];
      expect(booleanChartSchema.safeParse(chart).success).toBe(true);
    }
  });

  it('accepts vote values at the signed 32-bit integer boundaries', () => {
    for (const value of ['-2147483648', '2147483647']) {
      const chart = [[{ field: 'votes', operator: 'equals', value }]];
      expect(booleanChartSchema.safeParse(chart).success).toBe(true);
    }
  });

  it('rejects vote values outside the signed 32-bit integer range', () => {
    for (const value of ['-2147483649', '2147483648']) {
      const chart = [[{ field: 'votes', operator: 'equals', value }]];
      expect(booleanChartSchema.safeParse(chart).success).toBe(false);
    }
  });

  it('rejects arbitrarily long vote values that convert to Infinity', () => {
    const chart = [[{ field: 'votes', operator: 'equals', value: '9'.repeat(10000) }]];
    expect(booleanChartSchema.safeParse(chart).success).toBe(false);
  });

  it.each(['equals', 'notEquals', 'lessThan', 'greaterThan'])(
    'votes %s accepts a nonempty canonical integer string',
    (operator) => {
      for (const value of ['0', '7', '-3']) {
        const chart = [[{ field: 'votes', operator, value }]];
        expect(booleanChartSchema.safeParse(chart).success).toBe(true);
      }
    },
  );

  it.each(['equals', 'notEquals', 'lessThan', 'greaterThan'])(
    'votes %s rejects a missing or empty value',
    (operator) => {
      const missing = [[{ field: 'votes', operator }]];
      expect(booleanChartSchema.safeParse(missing).success).toBe(false);
      const empty = [[{ field: 'votes', operator, value: '' }]];
      expect(booleanChartSchema.safeParse(empty).success).toBe(false);
    },
  );

  it.each(['equals', 'notEquals', 'lessThan', 'greaterThan'])(
    'votes %s rejects non-canonical number strings',
    (operator) => {
      for (const value of ['0x10', '1e3', '1.5', ' 1', '1 ', '\t1']) {
        const chart = [[{ field: 'votes', operator, value }]];
        expect(booleanChartSchema.safeParse(chart).success).toBe(false);
      }
    },
  );

  it('allows isEmpty and isNotEmpty on votes with an omitted value', () => {
    for (const operator of ['isEmpty', 'isNotEmpty']) {
      const chart = [[{ field: 'votes', operator }]];
      expect(booleanChartSchema.safeParse(chart).success).toBe(true);
    }
  });

  it('keeps votes empty operators value-agnostic', () => {
    for (const operator of ['isEmpty', 'isNotEmpty']) {
      for (const value of ['not-a-number', '2147483648', true]) {
        const chart = [[{ field: 'votes', operator, value }]];
        expect(booleanChartSchema.safeParse(chart).success).toBe(true);
      }
    }
  });
});

const one = (field: string, operator: string, value = ''): BooleanChart => [
  [{ field, operator, value } as never],
];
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

  it('votes greaterThan maps to a numeric filter on votesTotal', () => {
    expect(single('votes', 'greaterThan', '5')).toEqual({
      AND: [{ OR: [{ votesTotal: { gt: 5 } }] }],
    });
  });

  it('votes equals maps to an exact numeric filter on votesTotal', () => {
    expect(single('votes', 'equals', '3')).toEqual({ AND: [{ OR: [{ votesTotal: 3 }] }] });
  });

  it('votes lessThan maps to a numeric filter on votesTotal', () => {
    expect(single('votes', 'lessThan', '2')).toEqual({
      AND: [{ OR: [{ votesTotal: { lt: 2 } }] }],
    });
  });

  it('votes isEmpty matches bugs with zero votes', () => {
    expect(single('votes', 'isEmpty')).toEqual({ AND: [{ OR: [{ votesTotal: 0 }] }] });
  });

  it('votes isNotEmpty matches bugs with any votes', () => {
    expect(single('votes', 'isNotEmpty')).toEqual({ AND: [{ OR: [{ NOT: { votesTotal: 0 } }] }] });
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
