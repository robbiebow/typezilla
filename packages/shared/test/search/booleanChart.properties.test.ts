import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { compileChart, type BooleanChart } from '../../src/search/booleanChart';

const field = fc.constantFrom(
  'summary', 'status', 'priority', 'severity', 'assignee', 'product', 'component', 'resolution',
);
const operator = fc.constantFrom('contains', 'equals', 'notEquals', 'startsWith', 'isEmpty', 'isNotEmpty');
const condition = fc.record({ field, operator, value: fc.string() });
const chart = fc.array(fc.array(condition, { minLength: 1, maxLength: 4 }), { maxLength: 4 });

describe('compileChart properties', () => {
  it('always returns an object with a where key', () => {
    fc.assert(fc.property(chart, (c) => 'where' in compileChart(c as BooleanChart)));
  });

  it('produces a JSON-serializable where', () => {
    fc.assert(
      fc.property(chart, (c) => {
        const { where } = compileChart(c as BooleanChart);
        return JSON.stringify(where) !== undefined;
      }),
    );
  });

  it('has one AND entry per group for a non-empty chart', () => {
    fc.assert(
      fc.property(chart.filter((c) => c.length > 0), (c) => {
        const { where } = compileChart(c as BooleanChart) as { where: { AND: unknown[] } };
        expect(where.AND).toHaveLength(c.length);
      }),
    );
  });
});
