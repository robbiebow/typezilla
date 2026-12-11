import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { COLUMNS, DEFAULT_BUGLIST_COLUMNS } from '@typezilla/shared';
import BugListPage from '../src/app/bugs/page';
import { apiAuthed } from '../src/lib/api';

vi.mock('../src/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/lib/api')>();
  return { ...actual, apiAuthed: vi.fn() };
});

vi.mock('../src/lib/i18n', () => ({
  getLocale: vi.fn(async () => 'en'),
  getT: vi.fn(async () => (key: string) => key),
}));

vi.mock('../src/app/bugs/MassChangeTable', () => ({
  MassChangeTable: () => null,
}));

const mockedApiAuthed = vi.mocked(apiAuthed);
const defaultPreferences = {
  availableColumns: COLUMNS,
  defaultColumns: DEFAULT_BUGLIST_COLUMNS,
  selectedColumns: DEFAULT_BUGLIST_COLUMNS,
  sort: [],
};

const statusChart = (statuses: string[]) => [
  statuses.map((status) => ({ field: 'status', operator: 'equals', value: status })),
];

async function renderPage(searchParams: Record<string, string | string[] | undefined> = {}) {
  return renderToStaticMarkup(await BugListPage({ searchParams: Promise.resolve(searchParams) }));
}

function listQuery() {
  const listCalls = mockedApiAuthed.mock.calls.filter(([path]) => path.startsWith('/rest/bug?'));
  const listCall = listCalls[listCalls.length - 1];
  expect(listCall).toBeDefined();
  return new URLSearchParams(listCall![0].split('?')[1]);
}

function hrefForLink(html: string, label: string) {
  const match = html.match(new RegExp(`<a[^>]*href="([^"]+)"[^>]*>${label}</a>`));
  expect(match, `Expected a link labelled ${label}`).not.toBeNull();
  return new URL(match![1].replaceAll('&amp;', '&'), 'http://localhost');
}

beforeEach(() => {
  mockedApiAuthed.mockReset();
  mockedApiAuthed.mockImplementation(async (path: string) => {
    if (path === '/rest/user/buglist-preferences') {
      return { ok: true, body: defaultPreferences } as Awaited<ReturnType<typeof apiAuthed>>;
    }
    return { ok: true, body: { data: [], total: 100, limit: 50 } } as Awaited<
      ReturnType<typeof apiAuthed>
    >;
  });
});

describe('/bugs open, closed, and all filtering', () => {
  it('uses the canonical open-status chart and removes quicksearch text', async () => {
    await renderPage({
      chart: JSON.stringify(statusChart(['UNCONFIRMED', 'CONFIRMED', 'IN_PROGRESS', 'REOPENED'])),
      q: 'stale search',
    });

    const query = listQuery();
    expect(JSON.parse(query.get('chart')!)).toEqual(
      statusChart(['UNCONFIRMED', 'CONFIRMED', 'IN_PROGRESS', 'REOPENED']),
    );
    expect(query.has('quicksearch')).toBe(false);
  });

  it('uses the canonical closed-status chart and propagates it to pagination and feeds', async () => {
    const chart = statusChart(['RESOLVED', 'VERIFIED', 'CLOSED']);
    const html = await renderPage({ chart: JSON.stringify(chart), limit: '50', offset: '0' });

    expect(JSON.parse(listQuery().get('chart')!)).toEqual(chart);
    expect(JSON.parse(hrefForLink(html, 'bugs.list.next').searchParams.get('chart')!)).toEqual(
      chart,
    );
    for (const feed of ['atom', 'ics', 'rdf']) {
      const url = hrefForLink(html, `bugs.list.feed.${feed}`);
      expect(JSON.parse(url.searchParams.get('chart')!)).toEqual(chart);
      expect(url.searchParams.has('quicksearch')).toBe(false);
    }
  });

  it('keeps quicksearch text and omits a status chart when All is selected', async () => {
    const html = await renderPage({ q: 'ui milestone needle' });

    const query = listQuery();
    expect(query.get('quicksearch')).toBe('ui milestone needle');
    expect(query.has('chart')).toBe(false);
    const all = hrefForLink(html, 'bugs.list.status.all');
    expect(all.searchParams.get('q')).toBe('ui milestone needle');
    expect(all.searchParams.has('chart')).toBe(false);
  });
});
