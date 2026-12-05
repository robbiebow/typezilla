/**
 * Contract: /api/report/table proxy forwards the caller's query string to
 * /rest/report/table with the session cookie, and only ever serves the binary/
 * text download formats — never raw JSON.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => (name === 'sid' ? { value: 'abc 123' } : undefined),
  })),
}));
vi.mock('next/navigation', () => ({ notFound: vi.fn(), redirect: vi.fn() }));

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

const csvResponse = () =>
  new Response('a,b\r\n1,2\r\n', {
    status: 200,
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="report.csv"',
    },
  });

describe('GET /api/report/table proxy', () => {
  it('forwards savedSearchId and chart params to the CSV endpoint', async () => {
    fetchMock.mockResolvedValue(csvResponse());
    const { GET } = await import('../src/app/api/report/table/route');

    await GET(
      new Request(
        'http://localhost:3000/api/report/table?row=status&savedSearchId=7&chart=%5B%5D&format=csv',
      ),
    );

    const [url, init] = fetchMock.mock.calls[0];
    expect(new URL(url as string).pathname).toBe('/rest/report/table');
    expect(new URL(url as string).search).toBe(
      '?row=status&savedSearchId=7&chart=%5B%5D&format=csv',
    );
    expect((init as { headers: Record<string, string> }).headers.cookie).toBe('sid=abc%20123');
  });

  it('rejects raw JSON format with 404 and never calls the API', async () => {
    const { GET } = await import('../src/app/api/report/table/route');

    const res = await GET(
      new Request('http://localhost:3000/api/report/table?row=status&format=json'),
    );

    expect(res.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
