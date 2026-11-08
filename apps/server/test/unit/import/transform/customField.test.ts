/**
 * M3 Wave C1 (task 20): import transforms for Bugzilla custom fields.
 *
 * Contract:
 *   mapFieldType(bzType: number, ctx, warn): 'TEXT' | 'SELECT' | 'MULTI_SELECT' | 'DATE'
 *     Bugzilla field type constants: 1 FREETEXT, 4 TEXTAREA, 6 BUG_ID -> TEXT;
 *     2 SINGLE_SELECT -> SELECT; 3 MULTI_SELECT -> MULTI_SELECT; 5 DATETIME, 10 DATE -> DATE;
 *     anything else (0, 7 BUG_URLS, 8 KEYWORDS, 11 NUMERIC, ...) -> TEXT with CF_TYPE_DOWNGRADED.
 *   inferType(column: string, samples: unknown[]): same union, never SELECT:
 *     every sample parses as a date -> DATE; all samples are 0/1 -> BOOLEAN-note: inferType may
 *     return 'BOOLEAN' too, so the union is TEXT|SELECT|MULTI_SELECT|DATE|BOOLEAN.
 *   mergeOptions(valueTable: {id,value}[], bugValues: string[], ctx, warn): {value, sourceOptionId?}[]
 *     options = value table plus distinct bug values missing from it (CF_OPTION_ADDED per added value).
 */
import { describe, expect, it } from 'vitest';
import { collectWarnings } from './helpers';

const load = () => import(/* @vite-ignore */ '../../../../src/import/transform/customField');

describe('mapFieldType', () => {
  it.each([1, 4, 6])('freetext-family type %i maps to TEXT', async (type) => {
    const { mapFieldType } = await load();
    expect(mapFieldType(type, { entity: 'customfield', sourceId: type }, () => {})).toBe('TEXT');
  });

  it('maps SINGLE_SELECT to SELECT', async () => {
    const { mapFieldType } = await load();
    expect(mapFieldType(2, { entity: 'customfield', sourceId: 2 }, () => {})).toBe('SELECT');
  });

  it('maps MULTI_SELECT to MULTI_SELECT', async () => {
    const { mapFieldType } = await load();
    expect(mapFieldType(3, { entity: 'customfield', sourceId: 3 }, () => {})).toBe('MULTI_SELECT');
  });

  it.each([5, 10])('date-family type %i maps to DATE', async (type) => {
    const { mapFieldType } = await load();
    expect(mapFieldType(type, { entity: 'customfield', sourceId: type }, () => {})).toBe('DATE');
  });

  it.each([0, 7, 8, 11, 99])('unsupported type %i downgrades to TEXT with a warning', async (type) => {
    const { mapFieldType } = await load();
    const { warnings, warn } = collectWarnings();
    expect(mapFieldType(type, { entity: 'customfield', sourceId: type }, warn)).toBe('TEXT');
    expect(warnings.map((w) => w.code)).toContain('CF_TYPE_DOWNGRADED');
  });
});

describe('inferType', () => {
  it('infers DATE when every sample parses as a date', async () => {
    const { inferType } = await load();
    expect(inferType('cf_when', ['2020-01-02', '2021-06-30'])).toBe('DATE');
  });

  it('infers BOOLEAN when all samples are 0/1', async () => {
    const { inferType } = await load();
    expect(inferType('cf_flag', [0, 1, 1])).toBe('BOOLEAN');
  });

  it('infers TEXT for mixed samples', async () => {
    const { inferType } = await load();
    expect(inferType('cf_note', ['hello', '2020-01-02', 5])).toBe('TEXT');
  });

  it('infers TEXT from empty samples', async () => {
    const { inferType } = await load();
    expect(inferType('cf_empty', [])).toBe('TEXT');
  });

  it('never infers SELECT', async () => {
    const { inferType } = await load();
    expect(inferType('cf_a', ['A', 'B', 'C'])).not.toBe('SELECT');
  });
});

describe('mergeOptions', () => {
  it('returns the value table', async () => {
    const { mergeOptions } = await load();
    const { warn } = collectWarnings();
    const options = mergeOptions([{ id: 1, value: 'A' }, { id: 2, value: 'B' }], [], { entity: 'customfield', sourceId: 1 }, warn);
    expect(options.map((o: { value: string }) => o.value)).toEqual(['A', 'B']);
  });

  it('adds distinct bug values missing from the table with CF_OPTION_ADDED', async () => {
    const { mergeOptions } = await load();
    const { warnings, warn } = collectWarnings();
    const options = mergeOptions([{ id: 1, value: 'A' }], ['A', 'C'], { entity: 'customfield', sourceId: 2 }, warn);
    expect(options.map((o: { value: string }) => o.value).sort()).toEqual(['A', 'C']);
    expect(warnings.filter((w) => w.code === 'CF_OPTION_ADDED').length).toBe(1);
  });

  it('does not warn when all bug values are in the table', async () => {
    const { mergeOptions } = await load();
    const { warnings, warn } = collectWarnings();
    mergeOptions([{ id: 1, value: 'A' }], ['A'], { entity: 'customfield', sourceId: 3 }, warn);
    expect(warnings).toEqual([]);
  });
});
