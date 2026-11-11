/**
 * M4 Wave B tasks 5-6. Contract for the builder (`packages/shared/src/search/report.ts`,
 * re-exported from `src/search/index.ts` alongside quicksearch/booleanChart/csv):
 *
 * - `GROUP_BY_FIELDS`: the nine built-in groupable fields — `status`, `resolution`,
 *   `severity`, `priority`, `product`, `component`, `assignee`, `qa_contact`,
 *   `target_milestone`.
 * - `validateGroupBy(groupBy: string, customFields: FieldDef[]): void` — pure; accepts
 *   the nine built-ins and any `cf_*` of type SELECT, MULTI_SELECT or BOOLEAN present in
 *   `customFields` (FieldDef is the M3 plain-data shape: {id, name, type, isRequired,
 *   isActive, productIds, options}). Rejects anything else — built-in non-groupable
 *   fields (e.g. `summary`), `cf_*` of the wrong type (TEXT/DATE) and unknown names —
 *   by throwing a plain `Error` whose message names the offending field (the route maps
 *   that to the 400 envelope).
 * - `groupRows(values: (string | string[] | null | undefined)[], total: number, cap: number):
 *   { groups: { value: string; count: number }[]; capped: boolean }` — pure; counts
 *   per value, sorts count desc then value asc, maps null/undefined/'' (and an empty
 *   multi-select array) to `value: ""` (rendered "(none)" on the web), counts a
 *   multi-select row once per chosen option (Bugzilla-style), and sets `capped: true`
 *   when `total` exceeds `cap` (the repository passes the full row count while reading
 *   at most `cap` rows).
 */
import { describe, expect, it } from 'vitest';
import {
  GROUP_BY_FIELDS,
  groupRows,
  validateGroupBy,
} from '../../src/search/report';
import type { FieldDef } from '../../src/schemas/customFields';

const field = (
  id: number,
  name: string,
  type: FieldDef['type'],
  options: { value: string; isActive: boolean }[] = [],
): FieldDef => ({
  id,
  name,
  type,
  isRequired: false,
  isActive: true,
  productIds: [],
  options,
});

const defs: FieldDef[] = [
  field(11, 'cf_text', 'TEXT'),
  field(12, 'cf_team', 'SELECT', [
    { value: 'A', isActive: true },
    { value: 'B', isActive: true },
  ]),
  field(13, 'cf_tags', 'MULTI_SELECT', [
    { value: 'X', isActive: true },
    { value: 'Y', isActive: true },
  ]),
  field(14, 'cf_flag', 'BOOLEAN'),
  field(15, 'cf_due', 'DATE'),
];

describe('groupRows', () => {
  it('counts one group per distinct value', () => {
    const result = groupRows(['NEW', 'NEW', 'RESOLVED'], 3, 10_000);
    expect(result.groups).toEqual([
      { value: 'NEW', count: 2 },
      { value: 'RESOLVED', count: 1 },
    ]);
  });

  it('sorts groups by count desc, then value asc on ties', () => {
    const result = groupRows(['B', 'A', 'A', 'B', 'A', 'C'], 6, 10_000);
    expect(result.groups.map((g) => g.value)).toEqual(['A', 'B', 'C']);
    expect(result.groups.map((g) => g.count)).toEqual([3, 2, 1]);
  });

  it('breaks count ties by value ascending', () => {
    const result = groupRows(['zz', 'aa'], 2, 10_000);
    expect(result.groups).toEqual([
      { value: 'aa', count: 1 },
      { value: 'zz', count: 1 },
    ]);
  });

  it('counts a multi-select row once per chosen option', () => {
    const result = groupRows([['X', 'Y'], ['X'], 'Z'], 3, 10_000);
    expect(result.groups).toEqual([
      { value: 'X', count: 2 },
      { value: 'Y', count: 1 },
      { value: 'Z', count: 1 },
    ]);
  });

  it('maps null, undefined, empty string and an empty option list to value ""', () => {
    const result = groupRows([null, undefined, '', [], 'NEW'], 5, 10_000);
    expect(result.groups).toEqual([
      { value: 'NEW', count: 1 },
      { value: '', count: 4 },
    ]);
  });

  it('sets capped true when total exceeds the cap', () => {
    const result = groupRows(['NEW'], 10_001, 10_000);
    expect(result.capped).toBe(true);
  });

  it('sets capped false when total equals the cap exactly', () => {
    const result = groupRows(['NEW'], 10_000, 10_000);
    expect(result.capped).toBe(false);
  });
});

describe('validateGroupBy', () => {
  it.each([...GROUP_BY_FIELDS])('accepts the built-in %s', (groupBy) => {
    expect(() => validateGroupBy(groupBy, defs)).not.toThrow();
  });

  it('accepts cf_* fields of type SELECT, MULTI_SELECT and BOOLEAN', () => {
    for (const groupBy of ['cf_team', 'cf_tags', 'cf_flag']) {
      expect(() => validateGroupBy(groupBy, defs)).not.toThrow();
    }
  });

  it('rejects the built-in summary with an error naming the field', () => {
    expect(() => validateGroupBy('summary', defs)).toThrow(/summary/);
  });

  it('rejects cf_* of the wrong type (TEXT, DATE) with an error naming the field', () => {
    expect(() => validateGroupBy('cf_text', defs)).toThrow(/cf_text/);
    expect(() => validateGroupBy('cf_due', defs)).toThrow(/cf_due/);
  });

  it('rejects an unknown field name with an error naming the field', () => {
    expect(() => validateGroupBy('nope', defs)).toThrow(/nope/);
    expect(() => validateGroupBy('cf_missing', defs)).toThrow(/cf_missing/);
  });
});
