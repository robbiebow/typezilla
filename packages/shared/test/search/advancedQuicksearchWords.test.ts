import { describe, expect, it } from 'vitest';
import {
  clauseToConditions,
  parseQuickSearch,
  quickSearchToChart,
} from '../../src/search/quicksearch';

/**
 * Bugzilla 5.2 word operators. `substring`, `casesubstring` and
 * `notsubstring` match the raw phrase; the any/all/no word families
 * (anywords, anywordssubstr, allwords, allwordssubstr, nowords,
 * nowordssubstr) split the value on whitespace and combine per-word
 * containment: any ORs the words, all ANDs them, no negates each word.
 * A clause-level negation flips the combination (NOT any = no, NOT all/no =
 * any) and the per-word sign. Unknown 5.2 operator names throw instead of
 * silently becoming equals.
 */
describe('quicksearch word operators (chart translation)', () => {
  it('maps notsubstring to a negated contains of the whole phrase', () => {
    expect(
      clauseToConditions({ field: 'summary', operator: 'notsubstring', value: 'crash loop' }),
    ).toEqual([{ field: 'summary', operator: 'contains', value: 'crash loop', negated: true }]);
  });

  it('lets a programmatic clause negation flip notsubstring (NOT NOT contains = contains)', () => {
    expect(
      clauseToConditions({
        field: 'summary',
        operator: 'notsubstring',
        value: 'crash loop',
        negated: true,
      }),
    ).toEqual([{ field: 'summary', operator: 'contains', value: 'crash loop' }]);
  });

  it.each(['substring', 'casesubstring'])(
    'maps %s to a plain contains of the whole phrase',
    (operator) => {
      expect(clauseToConditions({ field: 'summary', operator, value: 'crash loop' })).toEqual([
        { field: 'summary', operator: 'contains', value: 'crash loop' },
      ]);
    },
  );

  it('anywords matches if any word of the value is contained (one OR group)', () => {
    expect(
      quickSearchToChart([{ field: 'summary', operator: 'anywords', value: 'crash boot' }]),
    ).toEqual([
      [
        { field: 'summary', operator: 'contains', value: 'crash' },
        { field: 'summary', operator: 'contains', value: 'boot' },
      ],
    ]);
  });

  it('allwords requires every word of the value (one AND group per word)', () => {
    expect(
      quickSearchToChart([{ field: 'summary', operator: 'allwords', value: 'crash boot' }]),
    ).toEqual([
      [{ field: 'summary', operator: 'contains', value: 'crash' }],
      [{ field: 'summary', operator: 'contains', value: 'boot' }],
    ]);
  });

  it('nowords excludes bugs containing any word of the value', () => {
    expect(
      quickSearchToChart([{ field: 'summary', operator: 'nowords', value: 'crash boot' }]),
    ).toEqual([
      [{ field: 'summary', operator: 'contains', value: 'crash', negated: true }],
      [{ field: 'summary', operator: 'contains', value: 'boot', negated: true }],
    ]);
  });

  it.each(['anywords', 'anywordssubstr'])(
    'treats %s as any-word (OR group) matching',
    (operator) => {
      expect(quickSearchToChart([{ field: 'summary', operator, value: 'crash boot' }])).toEqual([
        [
          { field: 'summary', operator: 'contains', value: 'crash' },
          { field: 'summary', operator: 'contains', value: 'boot' },
        ],
      ]);
    },
  );

  it.each(['allwords', 'allwordssubstr'])(
    'treats %s as every-word (AND groups) matching',
    (operator) => {
      expect(quickSearchToChart([{ field: 'summary', operator, value: 'crash boot' }])).toEqual([
        [{ field: 'summary', operator: 'contains', value: 'crash' }],
        [{ field: 'summary', operator: 'contains', value: 'boot' }],
      ]);
    },
  );

  it.each(['nowords', 'nowordssubstr'])(
    'treats %s as no-word (AND of negated words) matching',
    (operator) => {
      expect(quickSearchToChart([{ field: 'summary', operator, value: 'crash boot' }])).toEqual([
        [{ field: 'summary', operator: 'contains', value: 'crash', negated: true }],
        [{ field: 'summary', operator: 'contains', value: 'boot', negated: true }],
      ]);
    },
  );

  it('collapses a single-word value to one condition', () => {
    expect(
      quickSearchToChart([{ field: 'keywords', operator: 'anywords', value: 'regression' }]),
    ).toEqual([[{ field: 'keywords', operator: 'contains', value: 'regression' }]]);
    expect(
      quickSearchToChart([{ field: 'keywords', operator: 'nowords', value: 'regression' }]),
    ).toEqual([[{ field: 'keywords', operator: 'contains', value: 'regression', negated: true }]]);
  });

  it('negates a clause-level NOT over anywords into an AND of negated words', () => {
    expect(
      quickSearchToChart([
        { field: 'summary', operator: 'anywords', value: 'crash boot', negated: true },
      ]),
    ).toEqual([
      [{ field: 'summary', operator: 'contains', value: 'crash', negated: true }],
      [{ field: 'summary', operator: 'contains', value: 'boot', negated: true }],
    ]);
  });

  it('negates a clause-level NOT over nowords into an OR of plain words', () => {
    expect(
      quickSearchToChart([
        { field: 'summary', operator: 'nowords', value: 'crash boot', negated: true },
      ]),
    ).toEqual([
      [
        { field: 'summary', operator: 'contains', value: 'crash' },
        { field: 'summary', operator: 'contains', value: 'boot' },
      ],
    ]);
  });

  it('negates a clause-level NOT over allwords into an OR of negated words', () => {
    expect(
      quickSearchToChart([
        { field: 'summary', operator: 'allwords', value: 'crash boot', negated: true },
      ]),
    ).toEqual([
      [
        { field: 'summary', operator: 'contains', value: 'crash', negated: true },
        { field: 'summary', operator: 'contains', value: 'boot', negated: true },
      ],
    ]);
  });

  it('translates the !keyword shorthand to a keyword anywords match', () => {
    expect(quickSearchToChart(parseQuickSearch('!regression'))).toEqual([
      [{ field: 'keywords', operator: 'contains', value: 'regression' }],
    ]);
  });

  it('keeps anyexact as an OR group of exact equals', () => {
    expect(
      quickSearchToChart([{ field: 'status', operator: 'anyexact', value: 'NEW,CLOSED' }]),
    ).toEqual([
      [
        { field: 'status', operator: 'equals', value: 'NEW' },
        { field: 'status', operator: 'equals', value: 'CLOSED' },
      ],
    ]);
  });

  it('throws on an unknown 5.2 operator instead of defaulting to equals', () => {
    expect(() =>
      clauseToConditions({ field: 'summary', operator: 'fuzzy', value: 'crash' }),
    ).toThrow(/unknown/i);
  });
});
