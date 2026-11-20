import { NOTIFICATION_EVENTS } from '@typezilla/shared';
import { redirect } from 'next/navigation';
import { mfaEnrollAction, removeWatchAction, savePreferenceAction } from '../../lib/actions';
import { apiAuthed, currentUser } from '../../lib/api';
import { getLocale, getT } from '../../lib/i18n';

export default async function ProfilePage() {
  const t = await getT();
  const locale = await getLocale();
  const user = await currentUser();
  if (!user) redirect('/login');
  const [prefsRes, watchRes] = await Promise.all([
    apiAuthed<Record<string, boolean>>('/rest/user/preferences'),
    apiAuthed<{ data: number[] }>('/rest/user/watch'),
  ]);
  const prefs = prefsRes.body ?? {};
  const watching = watchRes.body?.data ?? [];
  const mfaRes = await apiAuthed<{ enrolled: boolean }>('/auth/mfa/status');
  const mfaEnrolled = mfaRes.body?.enrolled ?? false;
  return (
    <>
      <h1>{t('profile.heading')}</h1>
      <h2>{t('profile.accountHeading')}</h2>
      <p>{user!.email}</p>

      <h2>{t('profile.mfaHeading')}</h2>
      <p>
        {t('profile.mfaStatus')}: {mfaEnrolled ? t('profile.mfaEnabled') : t('profile.mfaDisabled')}
      </p>
      {!mfaEnrolled && (
        <form action={mfaEnrollAction}>
          <input type="hidden" name="from" value="profile" />
          <button type="submit">{t('profile.mfaEnroll')}</button>
        </form>
      )}

      <h2>{t('profile.preferencesHeading')}</h2>
      <table>
        <thead><tr><th>{t('profile.colEvent')}</th><th>{t('profile.colEnabled')}</th></tr></thead>
        <tbody>
          {NOTIFICATION_EVENTS.map((event) => {
            const enabled = prefs[event] ?? true;
            return (
              <tr key={event}>
                <td>{event}</td>
                <td>
                  <form action={savePreferenceAction.bind(null, event, !enabled)}>
                    <button type="submit">{enabled ? t('profile.disable') : t('profile.enable')}</button>
                  </form>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2>{t('profile.watchingHeading')}</h2>
      {watching.length === 0 ? (
        <p>{t('profile.notWatching')}</p>
      ) : (
        <ul>
          {watching.map((id) => (
            <li key={id}>
              {t('profile.userNumber', { id })}
              <form style={{ display: 'inline' }} action={removeWatchAction.bind(null, id)}>
                <button type="submit">{t('profile.unwatch')}</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
