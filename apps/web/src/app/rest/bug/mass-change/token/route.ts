import { API_URL, sessionHeaders } from '../../../../../lib/api';

/**
 * Browser-side proxy for the mass-change token endpoint: the buglist mass
 * change panel is a client component, and a plain fetch cannot reach
 * apps/server cross-origin, so the request lands here and is forwarded with
 * the caller's session (same pattern as /rest/product).
 */
export async function POST(request: Request) {
  const body = await request.json();
  const res = await fetch(`${API_URL}/rest/bug/mass-change/token`, {
    method: 'POST',
    headers: { ...(await sessionHeaders()), 'content-type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  return new Response(res.body, {
    status: res.status,
    headers: { 'content-type': res.headers.get('content-type') ?? 'application/json' },
  });
}
