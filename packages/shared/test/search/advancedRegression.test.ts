import { describe, expect, it } from 'vitest';
import {
  clauseToConditions,
  parseQuickSearch,
  quickSearchToChart,
} from '../../src/search/quicksearch';
import { booleanChartSchema } from '../../src/search/booleanChart';

describe('status shorthands expand to real statuses', () => {
  it.each([
    ['CLOSED', 'CLOSED'],
    ['closed', 'CLOSED'],
    ['RESOLVED', 'RESOLVED,VERIFIED,CLOSED'],
    ['resolved', 'RESOLVED,VERIFIED,CLOSED'],
    ['NEW', 'UNCONFIRMED'],
    ['new', 'UNCONFIRMED'],
  ])('expands %s to %s', (word, statuses) => {
    expect(parseQuickSearch(word)).toEqual([
      { field: 'status', operator: 'anyexact', value: statuses },
    ]);
  });
});

describe('inclusive comparison operators', () => {
  it.each([
    ['creation_ts>=2024-01-01', 'greaterThanEq'],
    ['deadline<=2024-12-31', 'lessThanEq'],
  ])('parses %s and maps it to the inclusive chart operator %s', (query, operator) => {
    const clauses = parseQuickSearch(query);
    expect(clauses[0]).toMatchObject({
      operator: operator === 'greaterThanEq' ? 'greaterthaneq' : 'lessthaneq',
    });
    expect(quickSearchToChart(clauses)).toEqual([[expect.objectContaining({ operator })]]);
  });
});

describe('De Morgan negation over OR/multi-value groups', () => {
  it('distributes negation over multi-value != into AND of NOT clauses', () => {
    expect(parseQuickSearch('status!=RESOLVED,CLOSED')).toEqual([
      { field: 'status', operator: 'notequals', value: 'RESOLVED' },
      { field: 'status', operator: 'notequals', value: 'CLOSED' },
    ]);
  });

  it('distributes negation over multi-value equality into AND of NOT clauses', () => {
    expect(parseQuickSearch('-status:RESOLVED,CLOSED')).toEqual([
      { field: 'status', value: 'RESOLVED', negated: true },
      { field: 'status', value: 'CLOSED', negated: true },
    ]);
  });

  it('negates the summary/whiteboard special form as AND of NOT', () => {
    expect(parseQuickSearch('-[urgent')).toEqual([
      { field: 'summary', value: 'urgent', negated: true },
      { field: 'whiteboard', value: 'urgent', negated: true },
    ]);
  });

  it('negates the product/component special form as AND of NOT', () => {
    expect(parseQuickSearch('-:foo')).toEqual([
      { field: 'product', value: 'foo', negated: true },
      { field: 'component', value: 'foo', negated: true },
    ]);
  });

  it('keeps single-clause negated terms as single clauses', () => {
    expect(parseQuickSearch('-status:NEW')).toEqual([
      { field: 'status', value: 'NEW', negated: true },
    ]);
  });
});

describe('negated priority ranges', () => {
  it.each(['-P1-2', 'NOT P1-2'])('ANDs exclusions for %s', (query) => {
    expect(quickSearchToChart(parseQuickSearch(query))).toEqual([
      [{ field: 'priority', operator: 'equals', value: 'P1', negated: true }],
      [{ field: 'priority', operator: 'equals', value: 'P2', negated: true }],
    ]);
  });
});

describe('apostrophes in ordinary words do not throw', () => {
  it('parses an ordinary word with an apostrophe as a summary term', () => {
    expect(parseQuickSearch("it's a problem")).toEqual([
      { field: 'summary', value: "it's" },
      { field: 'summary', value: 'a' },
      { field: 'summary', value: 'problem' },
    ]);
  });
});

describe('bug_id validation', () => {
  it('rejects a non-numeric bug_id value instead of emitting NaN', () => {
    expect(() => parseQuickSearch('bug_id:abc')).toThrow(/invalid bug id/i);
    expect(() => parseQuickSearch('bug_id:1.5')).toThrow(/invalid bug id/i);
  });

  it('accepts a numeric bug_id', () => {
    expect(parseQuickSearch('bug_id:12')).toEqual([{ field: 'bug_id', value: '12' }]);
  });
});

describe('URL-like false positives', () => {
  it.each([['file.txt'], ['something.foo'], ['1.5']])(
    'does not treat %s as a URL-like word',
    (word) => {
      expect(parseQuickSearch(word)).toEqual([{ field: 'summary', value: word }]);
    },
  );

  it.each([
    ['https://example.com/path'],
    ['example.com/path'],
    ['localhost:8000/ui'],
    ['127.0.0.1:8080/admin'],
    ['mailto:dev@example.com'],
  ])('still treats %s as URL-like', (word) => {
    expect(parseQuickSearch(word)).toEqual([
      {
        any: [
          { field: 'summary', value: word },
          { field: 'url', value: word },
        ],
      },
    ]);
  });
});

describe('datetime validation', () => {
  it.each(['creation_ts>=2025-13-99', 'creation_ts>=garbage', 'deadline<=not-a-date'])(
    'rejects invalid date value in %s',
    (query) => {
      expect(() => parseQuickSearch(query)).toThrow(/invalid date/i);
    },
  );

  it('accepts an ISO date-time', () => {
    expect(parseQuickSearch('creation_ts>=2025-01-02T03:04:05Z')).toEqual([
      { field: 'creation_ts', operator: 'greaterthaneq', value: '2025-01-02T03:04:05Z' },
    ]);
  });
});

describe('operator translation preserves semantics', () => {
  it.each([
    ['regexp', 'regexp'],
    ['notregexp', 'notregexp'],
    ['changedbefore', 'changedbefore'],
    ['changedafter', 'changedafter'],
    ['changedfrom', 'changedfrom'],
    ['changedto', 'changedto'],
    ['changedby', 'changedby'],
  ])('maps %s without substituting a different predicate', (quicksearch, chart) => {
    expect(
      clauseToConditions({ field: 'summary', operator: quicksearch, value: '2024-01-01' }),
    ).toEqual([expect.objectContaining({ operator: chart })]);
  });

  it.each<[string, Array<Array<{ field: string; operator: string; value: string }>>]>([
    ['version:1.0', [[{ field: 'version', operator: 'equals', value: '1.0' }]]],
    ['cc:bob@example.com', [[{ field: 'cc', operator: 'equals', value: 'bob@example.com' }]]],
    [
      'reporter:a@example.com',
      [[{ field: 'reporter', operator: 'equals', value: 'a@example.com' }]],
    ],
    ['platform:linux', [[{ field: 'hardware', operator: 'equals', value: 'linux' }]]],
    [
      'flag:review?',
      [
        [{ field: 'flag', operator: 'equals', value: 'review?' }],
        [{ field: 'requestee', operator: 'equals', value: '' }],
      ],
    ],
    [
      'requestee:bob@example.com',
      [[{ field: 'requestee', operator: 'equals', value: 'bob@example.com' }]],
    ],
    [
      'setter:bob@example.com',
      [[{ field: 'setter', operator: 'equals', value: 'bob@example.com' }]],
    ],
    ['blocked:1', [[{ field: 'blocked', operator: 'equals', value: '1' }]]],
    ['dependson:2', [[{ field: 'dependson', operator: 'equals', value: '2' }]]],
    [
      'see_also:https://example.com/1',
      [[{ field: 'see_also', operator: 'equals', value: 'https://example.com/1' }]],
    ],
    [
      'attachdesc:patch',
      [[{ field: 'attachmentDescription', operator: 'equals', value: 'patch' }]],
    ],
    [
      'attachdata:patch.txt',
      [[{ field: 'attachmentData', operator: 'equals', value: 'patch.txt' }]],
    ],
    [
      'attachmimetype:text/plain',
      [[{ field: 'attachmentMimeType', operator: 'equals', value: 'text/plain' }]],
    ],
  ])('translates advertised field query %s', (query, expected) => {
    expect(quickSearchToChart(parseQuickSearch(query))).toEqual(expected);
  });
});

describe('chart schema acceptance and compile contract', () => {
  it.each([
    'version',
    'os',
    'platform',
    'reporter',
    'cc',
    'flag',
    'requestee',
    'setter',
    'blocked',
    'dependson',
    'see_also',
    'attachmentDescription',
    'attachmentData',
    'attachmentMimeType',
    'bug_id',
  ])('accepts the advertised field %s', (field) => {
    const result = booleanChartSchema.safeParse([[{ field, operator: 'equals', value: 'x' }]]);
    expect(result.success).toBe(true);
  });

  it.each(['creation_ts', 'delta_ts'])('accepts the date field %s', (field) => {
    const result = booleanChartSchema.safeParse([
      [{ field, operator: 'equals', value: '2024-06-01' }],
    ]);
    expect(result.success).toBe(true);
  });

  it('accepts the inclusive operators', () => {
    for (const operator of ['greaterThanEq', 'lessThanEq']) {
      const result = booleanChartSchema.safeParse([
        [{ field: 'deadline', operator, value: '2024-06-01' }],
      ]);
      expect(result.success).toBe(true);
    }
  });

  it('accepts regexp/notregexp and the history-date operators', () => {
    for (const operator of [
      'regexp',
      'notregexp',
      'changedbefore',
      'changedafter',
      'changedfrom',
      'changedto',
      'changedby',
    ]) {
      const result = booleanChartSchema.safeParse([[{ field: 'summary', operator, value: 'x' }]]);
      expect(result.success).toBe(true);
    }
  });

  it('rejects an invalid date on deadline with a named error', () => {
    const result = booleanChartSchema.safeParse([
      [{ field: 'deadline', operator: 'equals', value: 'garbage-not-a-date' }],
    ]);
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues[0]?.message).toMatch(/invalid date/i);
  });

  it('rejects a malformed relative date expression', () => {
    const result = booleanChartSchema.safeParse([
      [{ field: 'deadline', operator: 'greaterThanEq', value: '-7x' }],
    ]);
    expect(result.success).toBe(false);
  });
});
