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

function mockGetPreferences(preferences = defaultPreferences) {
  mockedApiAuthed.mockImplementation(async (path: string) => {
    if (path === '/rest/user/buglist-preferences') {
      return { ok: true, body: preferences } as Awaited<ReturnType<typeof apiAuthed>>;
    }
    return { ok: true, body: { data: [], total: 0, limit: 50 } } as Awaited<
      ReturnType<typeof apiAuthed>
    >;
  });
}

async function renderPage(searchParams: Record<string, string | string[] | undefined> = {}) {
  return renderToStaticMarkup(await BugListPage({ searchParams: Promise.resolve(searchParams) }));
}

function listQuery() {
  const listCalls = mockedApiAuthed.mock.calls.filter(([path]) => path.startsWith('/rest/bug?'));
  const listCall = listCalls[listCalls.length - 1];
  expect(listCall).toBeDefined();
  return new URLSearchParams(listCall![0].split('?')[1]);
}

beforeEach(() => {
  mockedApiAuthed.mockReset();
  mockGetPreferences();
});

describe('/bugs column chooser', () => {
  it('offers every available column in an accessible disclosure and marks defaults selected', async () => {
    const html = await renderPage();

    expect(html).toMatch(/<details[^>]*class="column-picker"/);
    expect(html).toContain('<summary');
    expect(html).toContain('bugs.list.columns');
    expect(html).toContain('bugs.list.columnsHint');
    expect(html).toMatch(
      new RegExp(
        `<input(?=[^>]*name="columns")(?=[^>]*value="${DEFAULT_BUGLIST_COLUMNS.join(',')}")[^>]*>`,
      ),
    );
    for (const column of COLUMNS) {
      expect(html).toMatch(
        new RegExp(`<input(?=[^>]*type="checkbox")(?=[^>]*value="${column}")[^>]*>`),
      );
    }
    for (const column of DEFAULT_BUGLIST_COLUMNS) {
      expect(html).toMatch(
        new RegExp(
          `<input(?=[^>]*type="checkbox")(?=[^>]*value="${column}")(?=[^>]*checked)[^>]*>`,
        ),
      );
    }
    expect(listQuery().get('columns')).toBe(DEFAULT_BUGLIST_COLUMNS.join(','));
  });

  it('uses the valid selected columns from the URL in the chooser and list request', async () => {
    const html = await renderPage({ columns: 'id,severity,summary' });

    expect(listQuery().get('columns')).toBe('id,severity,summary');
    expect(html).toMatch(
      /<input(?=[^>]*type="checkbox")(?=[^>]*value="severity")(?=[^>]*checked)[^>]*>/,
    );
    expect(html).not.toMatch(
      /<input(?=[^>]*type="checkbox")(?=[^>]*value="priority")(?=[^>]*checked)[^>]*>/,
    );
  });

  it('ignores invalid URL columns and safely falls back to the saved selection', async () => {
    const html = await renderPage({ columns: 'id,not-a-column,<script>' });

    expect(listQuery().get('columns')).toBe(DEFAULT_BUGLIST_COLUMNS.join(','));
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('not-a-column');
  });
});

describe('/bugs persistent multi-column sorting', () => {
  it('applies saved columns and ordered sort directions when reloading without URL state', async () => {
    mockGetPreferences({
      ...defaultPreferences,
      selectedColumns: ['id', 'summary', 'severity'],
      sort: [
        { column: 'priority', direction: 'desc' },
        { column: 'status', direction: 'asc' },
      ],
    });

    await renderPage();

    const query = listQuery();
    expect(query.get('columns')).toBe('id,summary,severity');
    expect(query.get('sort')).toBe('priority,status');
    expect(query.get('dir')).toBe('desc,asc');
  });

  it('falls back to an unsorted list when a saved time sort is no longer authorized', async () => {
    mockGetPreferences({
      ...defaultPreferences,
      sort: [{ column: 'estimatedTime', direction: 'asc' }],
    });
    mockedApiAuthed.mockImplementation(async (path: string) => {
      if (path === '/rest/user/buglist-preferences') {
        return {
          ok: true,
          body: { ...defaultPreferences, sort: [{ column: 'estimatedTime', direction: 'asc' }] },
        } as Awaited<ReturnType<typeof apiAuthed>>;
      }
      if (path.includes('sort=estimatedTime')) {
        return { ok: false, status: 403, body: { message: 'forbidden' } } as Awaited<
          ReturnType<typeof apiAuthed>
        >;
      }
      return { ok: true, body: { data: [], total: 0, limit: 50 } } as Awaited<
        ReturnType<typeof apiAuthed>
      >;
    });

    const html = await renderPage();

    expect(html).toContain('bugs.list.heading');
    expect(listQuery().has('sort')).toBe(false);
  });

  it('preserves selected columns and every explicit sort direction in list links', async () => {
    mockGetPreferences({
      ...defaultPreferences,
      selectedColumns: ['id', 'summary', 'severity'],
      sort: [
        { column: 'priority', direction: 'desc' },
        { column: 'status', direction: 'asc' },
      ],
    });
    mockedApiAuthed.mockImplementation(async (path: string) => {
      if (path === '/rest/user/buglist-preferences') {
        return {
          ok: true,
          body: {
            ...defaultPreferences,
            selectedColumns: ['id', 'summary', 'severity'],
            sort: [
              { column: 'priority', direction: 'desc' },
              { column: 'status', direction: 'asc' },
            ],
          },
        } as Awaited<ReturnType<typeof apiAuthed>>;
      }
      return { ok: true, body: { data: [], total: 100, limit: 50 } } as Awaited<
        ReturnType<typeof apiAuthed>
      >;
    });

    const html = await renderPage({ q: 'crash', limit: '50', offset: '0' });

    for (const match of html.matchAll(/href="([^"]+)"/g)) {
      const href = match[1].replaceAll('&amp;', '&');
      if (!href.startsWith('/bugs?') && !href.startsWith('/api/buglist/')) continue;
      const query = new URL(href, 'http://localhost').searchParams;
      expect(query.get('columns')).toBe('id,summary,severity');
      expect(query.get('sort')).toBe('priority,status');
      expect(query.get('dir')).toBe('desc,asc');
    }
    expect(html).toContain('bugs.list.next');
    expect(html).toContain('/api/buglist/atom?');
  });
});
