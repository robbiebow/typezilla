import { describe, expect, it } from 'vitest';
import { parseQuickSearch } from '../../src/search/quicksearch';

describe('quicksearch date and relative-time values', () => {
  it.each([
    ['creation_ts>=2025-01-02', 'creation_ts', 'greaterthaneq', '2025-01-02'],
    ['delta_ts<2025-02-03T04:05:06Z', 'delta_ts', 'lessthan', '2025-02-03T04:05:06Z'],
    ['deadline<=2025-12-31', 'deadline', 'lessthaneq', '2025-12-31'],
  ])('preserves the ISO date boundary in %s', (query, field, operator, value) => {
    expect(parseQuickSearch(query)).toEqual([{ field, operator, value }]);
  });

  it.each(['-7d', '-12h', '-30m', '+2w'])(
    'preserves relative-time value %s for repository evaluation',
    (value) => {
      expect(parseQuickSearch(`delta_ts>=${value}`)).toEqual([
        { field: 'delta_ts', operator: 'greaterthaneq', value },
      ]);
    },
  );

  it('does not split a quoted date-time containing spaces', () => {
    expect(parseQuickSearch('creation_ts>="2025-01-02 03:04:05"')).toEqual([
      { field: 'creation_ts', operator: 'greaterthaneq', value: '2025-01-02 03:04:05' },
    ]);
  });
});
