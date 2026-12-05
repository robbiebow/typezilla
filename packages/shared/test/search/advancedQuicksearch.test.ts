import { describe, expect, it } from 'vitest';
import { parseQuickSearch } from '../../src/search/quicksearch';

/**
 * Bugzilla 5.2 `Bugzilla/Search/Quicksearch.pm` grammar, expressed additively so
 * existing simple `{field, value}` clauses remain unchanged. `any` is an OR group;
 * whitespace/AND combines top-level entries. Operator names use the 5.2 spellings.
 */
describe('Bugzilla 5.2 quicksearch comparison operators', () => {
  it.each([
    ['=', 'equals'],
    ['!=', 'notequals'],
    ['>=', 'greaterthaneq'],
    ['<=', 'lessthaneq'],
    ['>', 'greaterthan'],
    ['<', 'lessthan'],
  ])('parses priority%sP2 with the %s operator', (symbol, operator) => {
    expect(parseQuickSearch(`priority${symbol}P2`)).toEqual([
      { field: 'priority', operator, value: 'P2' },
    ]);
  });

  it('parses comma-separated values as alternatives without splitting quoted commas', () => {
    expect(parseQuickSearch('status:NEW,RESOLVED summary:"crash, reboot"')).toEqual([
      {
        any: [
          { field: 'status', value: 'NEW' },
          { field: 'status', value: 'RESOLVED' },
        ],
      },
      { field: 'summary', value: 'crash, reboot' },
    ]);
  });

  it('parses comma-separated fields as alternatives', () => {
    expect(parseQuickSearch('product,component:Desktop')).toEqual([
      {
        any: [
          { field: 'product', value: 'Desktop' },
          { field: 'component', value: 'Desktop' },
        ],
      },
    ]);
  });
});

describe('Bugzilla 5.2 quicksearch boolean grammar', () => {
  it('gives OR higher precedence than implicit AND', () => {
    expect(parseQuickSearch('summary:alpha OR summary:beta status:NEW')).toEqual([
      {
        any: [
          { field: 'summary', value: 'alpha' },
          { field: 'summary', value: 'beta' },
        ],
      },
      { field: 'status', value: 'NEW' },
    ]);
  });

  it('accepts explicit AND without changing simple clauses', () => {
    expect(parseQuickSearch('summary:alpha AND status:NEW')).toEqual([
      { field: 'summary', value: 'alpha' },
      { field: 'status', value: 'NEW' },
    ]);
  });

  it.each(['NOT status:NEW', '-status:NEW'])('negates the following term in %s', (query) => {
    expect(parseQuickSearch(query)).toEqual([{ field: 'status', value: 'NEW', negated: true }]);
  });

  it('cancels double NOT', () => {
    expect(parseQuickSearch('NOT NOT status:NEW')).toEqual([{ field: 'status', value: 'NEW' }]);
  });

  it('applies NOT independently to each OR operand', () => {
    expect(parseQuickSearch('NOT status:NEW OR status:RESOLVED')).toEqual([
      {
        any: [
          { field: 'status', value: 'NEW', negated: true },
          { field: 'status', value: 'RESOLVED' },
        ],
      },
    ]);
  });
});

describe('Bugzilla 5.2 quicksearch field aliases and quoting', () => {
  it.each([
    ['owner', 'assigned_to'],
    ['platform', 'platform'],
    ['os', 'os'],
    ['milestone', 'target_milestone'],
    ['description', 'comment'],
    ['comment', 'comment'],
    ['url', 'url'],
    ['sw', 'whiteboard'],
    ['kw', 'keywords'],
    ['requestee', 'requestee'],
    ['setter', 'setter'],
    ['attachdesc', 'attachmentDescription'],
    ['attachdata', 'attachmentData'],
    ['attachmimetype', 'attachmentMimeType'],
  ])('maps the %s alias to %s', (alias, field) => {
    expect(parseQuickSearch(`${alias}:needle`)).toEqual([{ field, value: 'needle' }]);
  });

  it('resolves an unambiguous field-name prefix', () => {
    expect(parseQuickSearch('sev:major')).toEqual([{ field: 'severity', value: 'major' }]);
  });

  it('supports escaped quotes and apostrophes inside quoted values', () => {
    expect(parseQuickSearch('summary:"I\'m so \\"special\\", really"')).toEqual([
      { field: 'summary', value: 'I\'m so "special", really' },
    ]);
  });

  it('supports single-quoted field values', () => {
    expect(parseQuickSearch("summary:'login fails'")).toEqual([
      { field: 'summary', value: 'login fails' },
    ]);
  });
});

describe('Bugzilla 5.2 quicksearch shorthand forms', () => {
  it.each([
    ['#crash', { field: 'summary', value: 'crash' }],
    ['@dev@example.com', { field: 'assigned_to', value: 'dev@example.com' }],
    [
      ':Desktop',
      {
        any: [
          { field: 'product', value: 'Desktop' },
          { field: 'component', value: 'Desktop' },
        ],
      },
    ],
    [
      '[urgent',
      {
        any: [
          { field: 'summary', value: 'urgent' },
          { field: 'whiteboard', value: 'urgent' },
        ],
      },
    ],
    ['!regression', { field: 'keywords', operator: 'anywords', value: 'regression' }],
  ])('parses the special-first-character form %s', (query, clause) => {
    expect(parseQuickSearch(query)).toEqual([clause]);
  });

  it('parses an exact priority shorthand', () => {
    expect(parseQuickSearch('P1')).toEqual([
      { field: 'priority', operator: 'anyexact', value: 'P1' },
    ]);
  });

  it('parses an inclusive priority-range shorthand', () => {
    expect(parseQuickSearch('P1-3')).toEqual([
      { field: 'priority', operator: 'anyexact', value: 'P1,P2,P3' },
    ]);
  });

  it('parses numeric bug ids as an anyexact bug_id clause', () => {
    expect(parseQuickSearch('12, 34 56')).toEqual([
      { field: 'bug_id', operator: 'anyexact', value: '12,34,56' },
    ]);
  });

  it('parses flag requestee shorthand as two AND-ed clauses', () => {
    expect(parseQuickSearch('review?dev@example.com')).toEqual([
      { field: 'flag', value: 'review?' },
      { field: 'requestee', value: 'dev@example.com' },
    ]);
  });

  it('recognizes OPEN as a status shorthand that expands to real statuses', () => {
    expect(parseQuickSearch('OPEN')).toEqual([
      {
        field: 'status',
        operator: 'anyexact',
        value: 'UNCONFIRMED,CONFIRMED,IN_PROGRESS,REOPENED',
      },
    ]);
  });

  it('recognizes ALL without adding a status filter', () => {
    expect(parseQuickSearch('ALL summary:crash')).toEqual([{ field: 'summary', value: 'crash' }]);
  });

  it('adds URL matching alongside the default summary matching for URL-like words', () => {
    expect(parseQuickSearch('https://example.com/path')).toEqual([
      {
        any: [
          { field: 'summary', value: 'https://example.com/path' },
          { field: 'url', value: 'https://example.com/path' },
        ],
      },
    ]);
  });
});
