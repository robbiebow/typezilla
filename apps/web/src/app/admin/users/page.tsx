import { impersonateAction } from '../../../lib/actions';
import { apiAuthed, errorMessage } from '../../../lib/api';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface AdminUser {
  id: number;
  email: string;
}

/** Admin user management: the user list and the impersonation target picker. */
export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<AdminUser[]>('/admin/users');
  if (!res.ok) return <p className="error">{errorMessage(res)}</p>;
  return (
    <>
      <h1>Users</h1>
      <ErrorAlert message={error} />
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Email</th>
            <th>Actions</th>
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
                  <button type="submit">Impersonate</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
