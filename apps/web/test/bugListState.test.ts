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

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(() => ({ refresh: vi.fn() })),
}));

const mockedApiAuthed = vi.mocked(apiAuthed);
const defaultPreferences = {
  availableColumns: COLUMNS,
  defaultColumns: DEFAULT_BUGLIST_COLUMNS,
  selectedColumns: DEFAULT_BUGLIST_COLUMNS,
  sort: [],
};

const sortableHeaders = {
  'bugs.list.id': 'id',
  'bugs.list.summary': 'summary',
  'bugs.list.status': 'status',
  'bugs.list.priority': 'priority',
  'bugs.list.assignee': 'assignee',
  'bugs.list.votes': 'votes',
  'bugs.list.estimatedTime': 'estimatedTime',
  'bugs.list.remainingTime': 'remainingTime',
  'bugs.list.actualTime': 'actualTime',
} as const;

async function renderPage(searchParams: Record<string, string | string[] | undefined> = {}) {
  return renderToStaticMarkup(await BugListPage({ searchParams: Promise.resolve(searchParams) }));
}

function hrefForHeader(html: string, label: string) {
  const match = html.match(
    new RegExp(`<th[^>]*>\\s*<a[^>]*href="([^"]+)"[^>]*>${label}</a>\\s*</th>`),
  );
  expect(match, `Expected a sortable ${label} header`).not.toBeNull();
  return new URL(match![1].replaceAll('&amp;', '&'), 'http://localhost');
}

beforeEach(() => {
  mockedApiAuthed.mockReset();
  mockedApiAuthed.mockImplementation(async (path: string) => {
    if (path === '/rest/user/buglist-preferences') {
      return { ok: true, body: defaultPreferences } as Awaited<ReturnType<typeof apiAuthed>>;
    }
    return { ok: true, body: { data: [], total: 0, limit: 50 } } as Awaited<
      ReturnType<typeof apiAuthed>
    >;
  });
});

describe('/bugs sortable column headers', () => {
  it('sorts every supported header ascending while retaining filter state and resetting offset', async () => {
    const chart = [[{ field: 'status', operator: 'equals', value: 'CONFIRMED' }]];
    const html = await renderPage({
      chart: JSON.stringify(chart),
      columns: 'id,summary,status',
      limit: '25',
      offset: '50',
    });

    for (const [label, column] of Object.entries(sortableHeaders)) {
      const url = hrefForHeader(html, label);
      expect(url.searchParams.get('sort')).toBe(column);
      expect(url.searchParams.get('dir')).toBe(column === 'votes' ? 'desc' : 'asc');
      expect(url.searchParams.get('columns')).toBe('id,summary,status');
      expect(url.searchParams.get('limit')).toBe('25');
      expect(JSON.parse(url.searchParams.get('chart')!)).toEqual(chart);
      expect(url.searchParams.has('offset')).toBe(false);
    }
  });

  it('toggles the active column to descending and keeps All quicksearch state', async () => {
    const html = await renderPage({
      q: 'ui milestone needle',
      sort: 'summary',
      dir: 'asc',
      limit: '25',
      offset: '25',
    });

    const summary = hrefForHeader(html, 'bugs.list.summary');
    expect(summary.searchParams.get('sort')).toBe('summary');
    expect(summary.searchParams.get('dir')).toBe('desc');
    expect(summary.searchParams.get('q')).toBe('ui milestone needle');
    expect(summary.searchParams.get('limit')).toBe('25');
    expect(summary.searchParams.has('offset')).toBe(false);
  });

  it('toggles the votes direction from its own per-column state when votes is not the primary sort', async () => {
    const html = await renderPage({
      q: 'ui milestone needle',
      sort: 'id,votes',
      dir: 'asc,desc',
      columns: 'id,summary,votes',
      offset: '10',
    });

    const votes = hrefForHeader(html, 'bugs.list.votes');
    expect(votes.searchParams.get('sort')).toBe('votes');
    expect(votes.searchParams.get('dir')).toBe('asc');
    expect(votes.searchParams.get('q')).toBe('ui milestone needle');
    expect(votes.searchParams.has('offset')).toBe(false);
  });
});
