/**
 * M3 Wave B task 14. Contract for the builder (`packages/shared/src/search/booleanChart.ts`):
 *
 * - The chart condition schema accepts `cf_[a-z0-9_]{1,60}` alongside the built-in fields
 *   (z.union([z.enum(CHART_FIELDS), z.string().regex(/^cf_[a-z0-9_]{1,60}$/)])), so
 *   `booleanChartSchema` parses charts containing custom field names (and only valid ones).
 * - `OPERATORS` gains `lessThan` and `greaterThan` (compiled to Prisma `lt`/`gt`); existing
 *   operators and their tests are unchanged.
 * - `compileChart(chart, opts?: { customFields?: Record<string, FieldDef> })` — optional second
 *   argument, pure. FieldDef is the plain-data shape documented in
 *   packages/shared/test/schemas/buildCustomFieldsSchema.test.ts. A `cf_*` condition compiles to
 *   `{ customValues: { some: { fieldId, ...leaf } } }` where `leaf` is:
 *     TEXT -> `valueText` (contains/equals/startsWith)
 *     SELECT / MULTI_SELECT -> `option: { value }` ("equals" means "has this option")
 *     BOOLEAN -> `value: '1' | '0'`
 *     DATE -> `valueDate` (equals, and with the new operators lessThan/greaterThan, as Date)
 *   `isEmpty` -> `{ customValues: { none: { fieldId } } }`;
 *   `isNotEmpty` -> `{ customValues: { some: { fieldId } } }` (fieldId only).
 * - `lessThan`/`greaterThan` also work on the built-in `deadline`.
 * - An unknown `cf_` name (in the chart but not in `customFields`) throws an Error naming the field;
 *   the repository maps that to ValidationError/400 (covered by the integration tests).
 * - BOOLEAN fields accept chart values `true`/`false` alongside the stored `'1'`/`'0'` strings
 *   (`booleanChartSchema` accepts either); an invalid date value throws an Error naming the field
 *   (mapped to ValidationError/400) instead of reaching Prisma as an Invalid Date (500).
 * - Existing chart behavior must stay unchanged (existing tests are not modified).
 */
import { describe, expect, it } from 'vitest';
import {
  booleanChartSchema,
  compileChart,
  OPERATORS,
  type BooleanChart,
} from '../../src/search/booleanChart';

const field = (
  id: number,
  name: string,
  type: string,
  options: { value: string; isActive: boolean }[] = [],
) => ({ id, name, type, isRequired: false, isActive: true, productIds: [], options }) as never;

const customFields = {
  cf_text: field(11, 'cf_text', 'TEXT'),
  cf_team: field(12, 'cf_team', 'SELECT', [
    { value: 'A', isActive: true },
    { value: 'B', isActive: true },
  ]),
  cf_tags: field(13, 'cf_tags', 'MULTI_SELECT', [
    { value: 'X', isActive: true },
    { value: 'Y', isActive: true },
  ]),
  cf_flag: field(14, 'cf_flag', 'BOOLEAN'),
  cf_due: field(15, 'cf_due', 'DATE'),
};

const one = (field: string, operator: string, value = ''): BooleanChart => [
  [{ field, operator, value } as never],
];
/** Compiles a one-condition chart with the custom field definitions. */
const cf = (field: string, operator: string, value = '') =>
  compileChart(one(field, operator, value), { customFields }).where;
const day = (s: string) => new Date(s);

describe('chart condition schema: cf_* names', () => {
  it('accepts a chart with a cf_ field name', () => {
    const chart = [[{ field: 'cf_team', operator: 'equals', value: 'A' }]];
    expect(booleanChartSchema.safeParse(chart).success).toBe(true);
  });

  it('rejects field names that are not valid cf_ names', () => {
    for (const field of ['CF_upper', 'cf_', 'team', 'cf_a-b', `cf_${'a'.repeat(61)}`]) {
      const chart = [[{ field, operator: 'equals', value: 'A' }]];
      expect(booleanChartSchema.safeParse(chart).success).toBe(false);
    }
  });
});

describe('OPERATORS: lessThan and greaterThan', () => {
  it('includes lessThan and greaterThan', () => {
    expect(OPERATORS).toContain('lessThan');
    expect(OPERATORS).toContain('greaterThan');
  });

  it('accepts lessThan and greaterThan in the condition schema', () => {
    const chart = [[{ field: 'cf_due', operator: 'lessThan', value: '2024-06-15' }]];
    expect(booleanChartSchema.safeParse(chart).success).toBe(true);
  });
});

describe('compileChart: cf_* per type', () => {
  it('TEXT equals compiles to valueText on customValues', () => {
    expect(cf('cf_text', 'equals', 'needle')).toEqual({
      AND: [{ OR: [{ customValues: { some: { fieldId: 11, valueText: 'needle' } } }] }],
    });
  });

  it('TEXT contains compiles to valueText contains', () => {
    expect(cf('cf_text', 'contains', 'need')).toEqual({
      AND: [{ OR: [{ customValues: { some: { fieldId: 11, valueText: { contains: 'need' } } } }] }],
    });
  });

  it('TEXT startsWith compiles to valueText startsWith', () => {
    expect(cf('cf_text', 'startsWith', 'nee')).toEqual({
      AND: [
        { OR: [{ customValues: { some: { fieldId: 11, valueText: { startsWith: 'nee' } } } }] },
      ],
    });
  });

  it('SELECT equals compiles to option value (has this option)', () => {
    expect(cf('cf_team', 'equals', 'B')).toEqual({
      AND: [{ OR: [{ customValues: { some: { fieldId: 12, option: { value: 'B' } } } }] }],
    });
  });

  it('MULTI_SELECT equals compiles to option value (has this option)', () => {
    expect(cf('cf_tags', 'equals', 'X')).toEqual({
      AND: [{ OR: [{ customValues: { some: { fieldId: 13, option: { value: 'X' } } } }] }],
    });
  });

  it('SELECT notEquals compiles to NOT has-this-option', () => {
    expect(cf('cf_team', 'notEquals', 'B')).toEqual({
      AND: [{ OR: [{ NOT: { customValues: { some: { fieldId: 12, option: { value: 'B' } } } } }] }],
    });
  });

  it('BOOLEAN equals compiles to value "1" or "0"', () => {
    expect(cf('cf_flag', 'equals', '1')).toEqual({
      AND: [{ OR: [{ customValues: { some: { fieldId: 14, value: '1' } } }] }],
    });
    expect(cf('cf_flag', 'equals', '0')).toEqual({
      AND: [{ OR: [{ customValues: { some: { fieldId: 14, value: '0' } } }] }],
    });
  });

  it('DATE equals compiles to valueDate as a Date', () => {
    expect(cf('cf_due', 'equals', '2024-06-15')).toEqual({
      AND: [{ OR: [{ customValues: { some: { fieldId: 15, valueDate: day('2024-06-15') } } }] }],
    });
  });

  it('DATE lessThan compiles to valueDate lt', () => {
    expect(cf('cf_due', 'lessThan', '2024-06-15')).toEqual({
      AND: [
        { OR: [{ customValues: { some: { fieldId: 15, valueDate: { lt: day('2024-06-15') } } } }] },
      ],
    });
  });

  it('DATE greaterThan compiles to valueDate gt', () => {
    expect(cf('cf_due', 'greaterThan', '2024-06-15')).toEqual({
      AND: [
        { OR: [{ customValues: { some: { fieldId: 15, valueDate: { gt: day('2024-06-15') } } } }] },
      ],
    });
  });

  it('isEmpty compiles to customValues none for the field', () => {
    expect(cf('cf_team', 'isEmpty')).toEqual({
      AND: [{ OR: [{ customValues: { none: { fieldId: 12 } } }] }],
    });
  });

  it('isNotEmpty compiles to customValues some with fieldId only', () => {
    expect(cf('cf_team', 'isNotEmpty')).toEqual({
      AND: [{ OR: [{ customValues: { some: { fieldId: 12 } } }] }],
    });
  });

  it('throws for a cf_ name that is not in the definitions', () => {
    expect(() => cf('cf_missing', 'equals', 'x')).toThrow(/cf_missing/);
  });

  it('compiles a cf_* and a built-in condition in the same chart', () => {
    const chart: BooleanChart = [
      [
        { field: 'summary', operator: 'contains', value: 'x' } as never,
        { field: 'cf_team', operator: 'equals', value: 'B' } as never,
      ],
    ];
    expect(compileChart(chart, { customFields }).where).toEqual({
      AND: [
        {
          OR: [
            { summary: { contains: 'x' } },
            { customValues: { some: { fieldId: 12, option: { value: 'B' } } } },
          ],
        },
      ],
    });
  });
});

describe('compileChart: lessThan/greaterThan on the built-in deadline', () => {
  it('deadline lessThan compiles to lt', () => {
    expect(compileChart(one('deadline', 'lessThan', '2024-06-15')).where).toEqual({
      AND: [{ OR: [{ deadline: { lt: day('2024-06-15') } }] }],
    });
  });

  it('deadline greaterThan compiles to gt', () => {
    expect(compileChart(one('deadline', 'greaterThan', '2024-06-15')).where).toEqual({
      AND: [{ OR: [{ deadline: { gt: day('2024-06-15') } }] }],
    });
  });
});

describe('compileChart: BOOLEAN values and invalid dates', () => {
  it('compiles boolean true and false like "1" and "0" for BOOLEAN fields', () => {
    expect(cf('cf_flag', 'equals', true as never)).toEqual(cf('cf_flag', 'equals', '1'));
    expect(cf('cf_flag', 'equals', false as never)).toEqual(cf('cf_flag', 'equals', '0'));
    expect(cf('cf_flag', 'notEquals', true as never)).toEqual(cf('cf_flag', 'notEquals', '1'));
  });

  it('accepts boolean values in the condition schema', () => {
    const chart = [[{ field: 'cf_flag', operator: 'equals', value: true }]];
    expect(booleanChartSchema.safeParse(chart).success).toBe(true);
  });

  it('throws an error naming the field for an invalid date value', () => {
    expect(() => cf('cf_due', 'equals', 'not-a-date')).toThrow(/cf_due/);
    expect(() => cf('cf_due', 'lessThan', '2024-13-40')).toThrow(/cf_due/);
    expect(() => cf('cf_due', 'greaterThan', 'yesterday')).toThrow(/cf_due/);
  });

  it('still compiles valid dates', () => {
    expect(cf('cf_due', 'equals', '2024-06-15')).toEqual({
      AND: [{ OR: [{ customValues: { some: { fieldId: 15, valueDate: day('2024-06-15') } } }] }],
    });
  });
});
