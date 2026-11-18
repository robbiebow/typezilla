import { API_URL, sessionHeaders } from '../../../lib/api';

/**
 * Browser-side proxy for the product list (M5 follow-up): the bug detail vote
 * controls verify the product's vote policy in the browser, and a plain fetch
 * cannot reach apps/server cross-origin, so the request lands here and is
 * forwarded with the caller's session — the same pattern as /api/bug.csv.
 */
export async function GET() {
  const res = await fetch(`${API_URL}/rest/product`, {
    headers: await sessionHeaders(),
    cache: 'no-store',
  });
  return new Response(res.body, {
    status: res.status,
    headers: { 'content-type': res.headers.get('content-type') ?? 'application/json' },
  });
}
