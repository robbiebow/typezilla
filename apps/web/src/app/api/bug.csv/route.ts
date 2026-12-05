import { API_URL, sessionHeaders } from '../../../lib/api';

/**
 * Proxies the CSV export from apps/server using the caller's session. A plain
 * `<a href>` cannot forward the `sid` cookie cross-origin, so the link points
 * here and status/content-type/content-disposition/body pass through.
 */
export async function GET(request: Request) {
  const { search } = new URL(request.url);
  const res = await fetch(`${API_URL}/rest/bug.csv${search}`, { headers: await sessionHeaders() });
  return new Response(res.body, {
    status: res.status,
    headers: {
      'content-type': res.headers.get('content-type') ?? 'text/csv; charset=utf-8',
      'content-disposition':
        res.headers.get('content-disposition') ?? 'attachment; filename="bugs.csv"',
    },
  });
}
