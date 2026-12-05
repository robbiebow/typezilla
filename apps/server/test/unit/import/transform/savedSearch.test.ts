import { describe, expect, it } from 'vitest';
import { convertSavedSearch } from '../../../../src/import/transform/savedSearch';
import { collectWarnings } from './helpers';

// parseQuickSearch is free-text quicksearch, not a URL-param translator, and no buglist-param
// translator exists, so the converter targets the BooleanChart shape (AND of OR-groups) directly.
// Repeated params for one field become one OR group; different fields AND together.
const lookups = { userEmail: (id: number) => (id === 6 ? 'Owner@X.com' : null) };
const q = (query: string, over: Record<string, unknown> = {}) => ({
  id: 12,
  userid: 6,
  name: 'mine',
  query,
  ...over,
});
const cond = (field: string, operator: string, value: string) => ({ field, operator, value });

describe('convertSavedSearch', () => {
  it('converts a single field to a one-condition equals chart', () => {
    expect(convertSavedSearch(q('product=TestProduct'), lookups)).toMatchObject({
      unconverted: false,
      chart: [[cond('product', 'equals', 'TestProduct')]],
    });
  });

  it('puts repeated values of one field in one OR group', () => {
    const r = convertSavedSearch(q('bug_status=ASSIGNED&bug_status=RESOLVED'), lookups);

    expect(r).toMatchObject({
      chart: [[cond('status', 'equals', 'IN_PROGRESS'), cond('status', 'equals', 'RESOLVED')]],
    });
  });

  it('maps Bugzilla statuses through mapStatus (NEW to CONFIRMED)', () => {
    expect(convertSavedSearch(q('bug_status=NEW'), lookups)).toMatchObject({
      chart: [[cond('status', 'equals', 'CONFIRMED')]],
    });
  });

  it('ANDs different fields as separate groups, in query order', () => {
    const r = convertSavedSearch(q('product=P&bug_severity=major&priority=P1'), lookups);

    expect(r).toMatchObject({
      chart: [
        [cond('product', 'equals', 'P')],
        [cond('severity', 'equals', 'major')],
        [cond('priority', 'equals', 'P1')],
      ],
    });
  });

  it('decodes + and %XX in values', () => {
    expect(convertSavedSearch(q('product=Test+Product%21'), lookups)).toMatchObject({
      chart: [[cond('product', 'equals', 'Test Product!')]],
    });
  });

  it('maps short_desc to a summary contains condition', () => {
    expect(
      convertSavedSearch(q('short_desc=crash&short_desc_type=allwordssubstr'), lookups),
    ).toMatchObject({
      chart: [[cond('summary', 'contains', 'crash')]],
    });
  });

  it('maps component, resolution and status_whiteboard', () => {
    const r = convertSavedSearch(q('component=UI&resolution=FIXED&status_whiteboard=wb'), lookups);

    expect(r).toMatchObject({
      chart: [
        [cond('component', 'equals', 'UI')],
        [cond('resolution', 'equals', 'FIXED')],
        [cond('whiteboard', 'contains', 'wb')],
      ],
    });
  });

  it('skips parameters with empty values', () => {
    expect(convertSavedSearch(q('product=&component=UI'), lookups)).toMatchObject({
      chart: [[cond('component', 'equals', 'UI')]],
    });
  });

  it('ignores presentation-only parameters (query_format, order, columnlist, list_id)', () => {
    const r = convertSavedSearch(
      q('query_format=advanced&order=bug_id&columnlist=product&list_id=5&product=P'),
      lookups,
    );

    expect(r).toMatchObject({ unconverted: false, chart: [[cond('product', 'equals', 'P')]] });
  });

  it('emits a chart that the shared booleanChartSchema accepts', async () => {
    const { booleanChartSchema } = await import('@typezilla/shared');
    const r = convertSavedSearch(q('bug_status=NEW&product=P&short_desc=x'), lookups) as {
      chart: unknown;
    };

    expect(booleanChartSchema.safeParse(r.chart).success).toBe(true);
  });

  it('carries the folded owner email, the name and the source id', () => {
    expect(convertSavedSearch(q('product=P'), lookups)).toMatchObject({
      ownerEmail: 'owner@x.com',
      name: 'mine',
      sourceId: 12,
    });
  });

  it('does not warn for a convertible query', () => {
    const { warnings, warn } = collectWarnings();
    convertSavedSearch(q('product=P'), lookups, warn);

    expect(warnings).toEqual([]);
  });

  it.each([
    ['custom chart params', 'field0-0-0=product&type0-0-0=equals&value0-0-0=P'],
    ['boolean_chart params', 'product=P&boolean_chart=1'],
    ['a change-history filter', 'chfieldfrom=2020-01-01&product=P'],
    ['an unknown parameter', 'votes=5'],
    ['an email search', 'emailassigned_to1=1&email1=a@x.com&emailtype1=exact'],
  ])('returns unconverted with the raw query for %s', (_label, query) => {
    const r = convertSavedSearch(q(query), lookups);

    expect(r).toMatchObject({
      unconverted: true,
      raw: query,
      ownerEmail: 'owner@x.com',
      name: 'mine',
      sourceId: 12,
    });
    expect((r as Record<string, unknown>).chart).toBeUndefined();
  });

  it('warns SAVED_SEARCH_UNCONVERTED for an unconvertible query', () => {
    const { warnings, warn } = collectWarnings();

    convertSavedSearch(q('votes=5'), lookups, warn);

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({
      code: 'SAVED_SEARCH_UNCONVERTED',
      entity: 'savedSearch',
      sourceId: 12,
    });
  });
});
