import { API_URL, sessionHeaders } from '../../../../lib/api';

const FORMATS = new Set(['atom', 'ics', 'rdf']);

/**
 * Proxies the bug list feeds (Atom/iCal/RDF) from apps/server using the caller's
 * session, because a cross-origin `<a href>` cannot forward the `sid` cookie.
 */
export async function GET(request: Request, ctx: { params: Promise<{ format: string }> }) {
  const { format } = await ctx.params;
  if (!FORMATS.has(format)) return new Response('not found', { status: 404 });
  const { search } = new URL(request.url);
  const res = await fetch(`${API_URL}/rest/buglist/${format}${search}`, {
    headers: await sessionHeaders(),
  });
  return new Response(res.body, {
    status: res.status,
    headers: {
      'content-type': res.headers.get('content-type') ?? 'application/octet-stream',
    },
  });
}
