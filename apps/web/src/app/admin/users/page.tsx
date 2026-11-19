import { impersonateAction } from '../../../lib/actions';
import { apiAuthed, errorMessage } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface AdminUser {
  id: number;
  email: string;
}

/** Admin user management: the user list and the impersonation target picker. */
export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<AdminUser[]>('/admin/users');
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  return (
    <>
      <h1>{t('admin.users.heading')}</h1>
      <ErrorAlert message={error} />
      <table>
        <thead>
          <tr>
            <th>{t('admin.users.id')}</th>
            <th>{t('admin.users.email')}</th>
            <th>{t('admin.users.actions')}</th>
          </tr>
        </thead>
        <tbody>
          {res.body.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.email}</td>
              <td>
                <form action={impersonateAction}>
                  <input type="hidden" name="email" value={u.email} />
                  <button type="submit">{t('admin.users.impersonate')}</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
