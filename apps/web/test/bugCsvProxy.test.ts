/**
 * Contract (M4 Wave A task 4): `apps/web/src/app/api/bug.csv/route.ts` is a proxy that
 * mirrors `api/attachment/[id]/route.ts` — it forwards `sessionHeaders()` (the sid cookie)
 * to `${API_URL}/rest/bug.csv` with the caller's query string, and passes the response's
 * status, `content-type` and `content-disposition` straight through. A direct API link
 * would drop the `sid` cookie cross-origin, hence the proxy.
 *
 * `next/headers` is mocked because `cookies()` needs a Next request context.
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
  new Response('id,summary\r\n1,crash', {
    status: 200,
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="bugs.csv"',
    },
  });

describe('GET /api/bug.csv proxy', () => {
  it('forwards the session cookie to the API with the caller query string', async () => {
    fetchMock.mockResolvedValue(csvResponse());
    const { GET } = await import('../src/app/api/bug.csv/route');

    await GET(new Request('http://localhost:3000/api/bug.csv?chart=%5B%5D&columns=id%2Csummary'));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    const parsed = new URL(url as string);
    expect(parsed.pathname).toBe('/rest/bug.csv');
    expect(parsed.search).toBe('?chart=%5B%5D&columns=id%2Csummary');
    expect((init as { headers: Record<string, string> }).headers.cookie).toBe('sid=abc%20123');
  });

  it('passes through status, content-type, content-disposition and the body', async () => {
    fetchMock.mockResolvedValue(csvResponse());
    const { GET } = await import('../src/app/api/bug.csv/route');

    const res = await GET(new Request('http://localhost:3000/api/bug.csv?savedSearchId=7'));

    expect(res).toBeInstanceOf(Response);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('text/csv; charset=utf-8');
    expect(res.headers.get('content-disposition')).toBe('attachment; filename="bugs.csv"');
    expect(await res.text()).toBe('id,summary\r\n1,crash');
  });

  it('passes through a non-200 status from the API', async () => {
    fetchMock.mockResolvedValue(new Response('bad request', { status: 400 }));
    const { GET } = await import('../src/app/api/bug.csv/route');

    const res = await GET(new Request('http://localhost:3000/api/bug.csv?columns=nope'));

    expect(res.status).toBe(400);
  });

  it('sends no cookie header when the caller has no session', async () => {
    const { cookies } = await import('next/headers');
    vi.mocked(cookies).mockResolvedValue({ get: () => undefined } as never);
    fetchMock.mockResolvedValue(csvResponse());
    const { GET } = await import('../src/app/api/bug.csv/route');

    await GET(new Request('http://localhost:3000/api/bug.csv?columns=id'));

    const [, init] = fetchMock.mock.calls[0];
    expect((init as { headers: Record<string, string> }).headers.cookie).toBeUndefined();
  });
});
