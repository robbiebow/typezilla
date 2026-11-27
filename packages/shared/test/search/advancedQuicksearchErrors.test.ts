import { describe, expect, it } from 'vitest';
import { parseQuickSearch } from '../../src/search/quicksearch';

describe('quicksearch malformed-input errors', () => {
  it.each(['summary:"unterminated', "summary:'unterminated"])(
    'rejects unbalanced quotes in %s',
    (query) => {
      expect(() => parseQuickSearch(query)).toThrow(/unbalanced quotes/i);
    },
  );

  it.each(['AND summary:crash', 'OR summary:crash'])(
    'rejects a leading boolean operator in %s',
    (query) => {
      expect(() => parseQuickSearch(query)).toThrow(/invalid query/i);
    },
  );

  it.each(['summary:crash AND', 'summary:crash OR', 'summary:crash NOT'])(
    'rejects a trailing boolean operator in %s',
    (query) => {
      expect(() => parseQuickSearch(query)).toThrow(/invalid query/i);
    },
  );

  it.each(['summary:a AND OR status:NEW', 'summary:a OR AND status:NEW'])(
    'rejects adjacent mixed operators in %s',
    (query) => {
      expect(() => parseQuickSearch(query)).toThrow(/invalid query/i);
    },
  );

  it.each(['NOT AND summary:crash', 'NOT OR summary:crash'])(
    'rejects NOT before a boolean separator in %s',
    (query) => {
      expect(() => parseQuickSearch(query)).toThrow(/invalid query/i);
    },
  );

  it('rejects an ambiguous abbreviated field and names the ambiguity', () => {
    expect(() => parseQuickSearch('attach:needle')).toThrow(/ambiguous field.*attach/i);
  });

  it('rejects a comparison with a missing value', () => {
    expect(() => parseQuickSearch('priority>=')).toThrow(/missing value/i);
  });
});
