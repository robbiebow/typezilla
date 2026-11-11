import { NOTIFICATION_EVENTS } from '@typezilla/shared';
import { redirect } from 'next/navigation';
import { removeWatchAction, savePreferenceAction } from '../../lib/actions';
import { apiAuthed, currentUser } from '../../lib/api';

export default async function ProfilePage() {
  const user = await currentUser();
  if (!user) redirect('/login');
  const [prefsRes, watchRes] = await Promise.all([
    apiAuthed<Record<string, boolean>>('/rest/user/preferences'),
    apiAuthed<{ data: number[] }>('/rest/user/watch'),
  ]);
  const prefs = prefsRes.body ?? {};
  const watching = watchRes.body?.data ?? [];
  return (
    <>
      <h1>Profile</h1>
      <h2>Account</h2>
      <p>{user!.email}</p>

      <h2>Notification preferences</h2>
      <table>
        <thead><tr><th>Event</th><th>Enabled</th></tr></thead>
        <tbody>
          {NOTIFICATION_EVENTS.map((event) => {
            const enabled = prefs[event] ?? true;
            return (
              <tr key={event}>
                <td>{event}</td>
                <td>
                  <form action={savePreferenceAction.bind(null, event, !enabled)}>
                    <button type="submit">{enabled ? 'Disable' : 'Enable'}</button>
                  </form>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2>Watching</h2>
      {watching.length === 0 ? (
        <p>Not watching anyone.</p>
      ) : (
        <ul>
          {watching.map((id) => (
            <li key={id}>
              User #{id}
              <form style={{ display: 'inline' }} action={removeWatchAction.bind(null, id)}>
                <button type="submit">Unwatch</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
