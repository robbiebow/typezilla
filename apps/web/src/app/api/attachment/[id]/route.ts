import { API_URL, sessionHeaders } from '../../../../lib/api';

/** Streams an attachment from apps/server using the caller's session. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return new Response('not found', { status: 404 });
  const res = await fetch(`${API_URL}/rest/attachment/${id}`, { headers: await sessionHeaders() });
  return new Response(res.body, {
    status: res.status,
    headers: {
      'content-type': res.headers.get('content-type') ?? 'application/octet-stream',
      'content-disposition': res.headers.get('content-disposition') ?? 'attachment',
    },
  });
}
