import { API_URL, sessionHeaders } from '../../../../lib/api';

const FORMATS = new Set(['csv', 'svg', 'png']);

/**
 * Proxies the tabular report downloads (CSV/SVG/PNG) from apps/server using the
 * caller's session, because a cross-origin `<form action>` cannot forward the
 * `sid` cookie — the same reason as the buglist feeds proxy.
 */
export async function GET(request: Request) {
  const { search } = new URL(request.url);
  const params = new URLSearchParams(search);
  const format = params.get('format');
  if (!format || !FORMATS.has(format)) return new Response('not found', { status: 404 });
  const res = await fetch(`${API_URL}/rest/report/table${search}`, {
    headers: await sessionHeaders(),
  });
  const contentType = res.headers.get('content-type') ?? 'application/octet-stream';
  const contentDisposition = res.headers.get('content-disposition');
  const headers = new Headers({ 'content-type': contentType });
  if (contentDisposition) headers.set('content-disposition', contentDisposition);
  return new Response(res.body, { status: res.status, headers });
}
