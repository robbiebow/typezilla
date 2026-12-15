import { renderToReadableStream } from 'react-dom/server';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiAuthed } from '../src/lib/api';
import ChartsPage from '../src/app/charts/page';

vi.mock('../src/lib/api', () => ({
  apiAuthed: vi.fn(),
  errorMessage: (res: { status: number }) => `request failed (${res.status})`,
}));
vi.mock('../src/lib/i18n', () => ({
  getT: async () => (key: string) => key,
  getLocale: async () => 'en',
}));
vi.mock('../src/lib/actions', () => ({
  toggleSeriesSubscriptionAction: vi.fn(),
}));
vi.mock('../src/app/ErrorAlert', () => ({
  ErrorAlert: ({ message }: { message?: string }) =>
    message ? `<p role="alert">${message}</p>` : null,
}));

const series = [
  { id: 1, name: 'Open bugs', subscribed: false, isPublic: true },
  { id: 2, name: 'Fixed bugs', subscribed: false, isPublic: true },
];

function ok(body: unknown) {
  return { status: 200, ok: true, body, headers: new Headers() };
}

async function renderCharts(lines: string | string[]) {
  const stream = await renderToReadableStream(
    (await ChartsPage({ searchParams: Promise.resolve({ lines }) })) as ReactNode,
    {
      onError: (error) => {
        throw error;
      },
    },
  );
  return new Response(stream).text();
}

describe('charts page: per-series fetching', () => {
  beforeEach(() => {
    vi.mocked(apiAuthed).mockReset();
    vi.mocked(apiAuthed).mockImplementation(async (path) => {
      if (path === '/rest/series') {
        return ok({ data: series, total: series.length, limit: 100, offset: 0 });
      }
      const parsed = new URL(path, 'http://localhost');
      const id = Number(parsed.searchParams.get('line'));
      const item = series.find((s) => s.id === id);
      return ok({
        dates: ['2025-01-05'],
        lines: [{ label: item?.name ?? `Series ${id}`, values: [id] }],
      });
    });
  });

  it('fetches each selected series separately with a single id', async () => {
    await renderCharts(['1', '2']);

    expect(apiAuthed).toHaveBeenCalledWith('/rest/chart/data?line=1&label=Open%20bugs');
    expect(apiAuthed).toHaveBeenCalledWith('/rest/chart/data?line=2&label=Fixed%20bugs');
    const chartCalls = vi
      .mocked(apiAuthed)
      .mock.calls.map(([path]) => path as string)
      .filter((path) => path.startsWith('/rest/chart/data'));
    expect(chartCalls).toHaveLength(2);
  });

  it('renders one polyline and table per series', async () => {
    const html = await renderCharts(['1', '2']);

    expect(html).toContain('Open bugs');
    expect(html).toContain('Fixed bugs');
    expect(html.match(/<polyline/g)).toHaveLength(2);
    expect(html.match(/<table/g)).toHaveLength(2);
    expect(html).toContain('<td>1</td>');
    expect(html).toContain('<td>2</td>');
  });

  it('keeps the aggregation contract for the single-series case (line=1 only)', async () => {
    await renderCharts(['1']);

    expect(apiAuthed).toHaveBeenCalledWith('/rest/chart/data?line=1&label=Open%20bugs');
    const chartCalls = vi
      .mocked(apiAuthed)
      .mock.calls.map(([path]) => path as string)
      .filter((path) => path.startsWith('/rest/chart/data'));
    expect(chartCalls).toHaveLength(1);
  });
});
