import { describe, expect, it } from 'vitest';
import { parseQuickSearch } from '../../src/search/quicksearch';

describe('parseQuickSearch', () => {
  it('parses summary:foo', () => {
    expect(parseQuickSearch('summary:foo')).toEqual([{ field: 'summary', value: 'foo' }]);
  });

  it.each(['assignee', 'product', 'component', 'status', 'severity', 'priority'])(
    'parses %s:value to its own field',
    (field) => {
      expect(parseQuickSearch(`${field}:abc`)).toEqual([{ field, value: 'abc' }]);
    },
  );

  it('keeps an email value intact (splits on first colon only)', () => {
    expect(parseQuickSearch('assignee:bar@x.com')).toEqual([
      { field: 'assignee', value: 'bar@x.com' },
    ]);
  });

  it('treats a bare word as a summary clause', () => {
    expect(parseQuickSearch('crash')).toEqual([{ field: 'summary', value: 'crash' }]);
  });

  it('returns clauses in order for mixed input', () => {
    expect(parseQuickSearch('crash status:NEW')).toEqual([
      { field: 'summary', value: 'crash' },
      { field: 'status', value: 'NEW' },
    ]);
  });

  it('returns [] for empty input', () => {
    expect(parseQuickSearch('')).toEqual([]);
  });

  it('returns [] for whitespace-only input', () => {
    expect(parseQuickSearch('   ')).toEqual([]);
  });

  it('turns an unknown field prefix into a summary clause with the whole token', () => {
    expect(parseQuickSearch('foo:bar')).toEqual([{ field: 'summary', value: 'foo:bar' }]);
  });

  it('drops a known field with an empty value', () => {
    expect(parseQuickSearch('status:')).toEqual([]);
  });

  it('matches field names case-insensitively', () => {
    expect(parseQuickSearch('STATUS:new')).toEqual([{ field: 'status', value: 'new' }]);
  });

  it('preserves value case', () => {
    expect(parseQuickSearch('product:FooBar')).toEqual([{ field: 'product', value: 'FooBar' }]);
  });

  it('collapses repeated whitespace between tokens', () => {
    expect(parseQuickSearch('  a   b ')).toEqual([
      { field: 'summary', value: 'a' },
      { field: 'summary', value: 'b' },
    ]);
  });

  it('parses a quoted value with spaces', () => {
    expect(parseQuickSearch('summary:"login fails" product:Foo')).toEqual([
      { field: 'summary', value: 'login fails' },
      { field: 'product', value: 'Foo' },
    ]);
  });

  it('treats a bare quoted phrase as one summary clause', () => {
    expect(parseQuickSearch('"two words"')).toEqual([{ field: 'summary', value: 'two words' }]);
  });
});
