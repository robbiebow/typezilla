import { describe, expect, it } from 'vitest';
import {
  booleanChartSchema,
  CHART_FIELDS,
  compileChart,
  type BooleanChart,
} from '@typezilla/shared';

const TIME_FIELDS = ['estimatedTime', 'remainingTime', 'actualTime'] as const;

function one(field: string, operator: string, value: string): BooleanChart {
  return [[{ field, operator, value } as never]];
}

describe('time fields in boolean charts', () => {
  it.each(TIME_FIELDS)('exposes %s as a chart field', (field) => {
    expect(CHART_FIELDS).toContain(field);
    expect(booleanChartSchema.safeParse(one(field, 'equals', '0')).success).toBe(true);
  });

  it.each(TIME_FIELDS)('compiles %s decimal comparisons with numeric values', (field) => {
    expect(compileChart(one(field, 'greaterThan', '12.34')).where).toEqual({
      AND: [{ OR: [{ [field]: { gt: 12.34 } }] }],
    });
  });

  it.each(TIME_FIELDS)('preserves numeric zero when compiling %s', (field) => {
    expect(compileChart(one(field, 'equals', '0')).where).toEqual({
      AND: [{ OR: [{ [field]: 0 }] }],
    });
  });
});

describe('time chart numeric validation', () => {
  it.each(TIME_FIELDS)('rejects string-matching operators for %s', (field) => {
    expect(CHART_FIELDS).toContain(field);
    expect(booleanChartSchema.safeParse(one(field, 'contains', '1.5')).success).toBe(false);
    expect(booleanChartSchema.safeParse(one(field, 'startsWith', '1.5')).success).toBe(false);
  });

  it.each(TIME_FIELDS)('rejects malformed numeric input for %s', (field) => {
    expect(CHART_FIELDS).toContain(field);
    for (const value of ['', 'abc', '1.2.3', 'Infinity', 'NaN']) {
      expect(booleanChartSchema.safeParse(one(field, 'equals', value)).success).toBe(false);
    }
  });
});
