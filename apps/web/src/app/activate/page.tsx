import { redirect } from 'next/navigation';
import { api, errorMessage } from '../../lib/api';
import { firstParam, type SearchParams } from '../../lib/search';

export default async function ActivatePage({ searchParams }: { searchParams: SearchParams }) {
  const token = await firstParam(searchParams, 'token');
  if (!token) return <p className="error">Missing activation token.</p>;
  const res = await api('/auth/activate', { method: 'POST', json: { token } });
  if (res.ok) redirect('/login?activated=1');
  return <p className="error" role="alert">{errorMessage(res)}</p>;
}
