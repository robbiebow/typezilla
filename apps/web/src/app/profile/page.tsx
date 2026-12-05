import { NOTIFICATION_EVENTS } from '@typezilla/shared';
import { redirect } from 'next/navigation';
import {
  mfaEnrollAction,
  removeWatchAction,
  savePreferenceAction,
  saveUserPreferencesAction,
} from '../../lib/actions';
import { apiAuthed, currentUser } from '../../lib/api';
import { getLocale, getT } from '../../lib/i18n';

interface UserPreference {
  name: string;
  value: string;
  defaultValue: string;
  legalValues: string[];
  isActive: boolean;
  isDefault: boolean;
}

const SETTING_LABEL_KEYS: Record<string, string> = {
  display_quips: 'profile.settings.displayQuips',
  comment_sort_order: 'profile.settings.commentSortOrder',
  post_bug_submit_action: 'profile.settings.postBugSubmitAction',
  csv_colsepchar: 'profile.settings.csvColsepchar',
  zoom_textareas: 'profile.settings.zoomTextareas',
  state_addselfcc: 'profile.settings.stateAddselfcc',
  skin: 'profile.settings.skin',
  lang: 'profile.settings.lang',
  quote_replies: 'profile.settings.quoteReplies',
  comment_box_position: 'profile.settings.commentBoxPosition',
  timezone: 'profile.settings.timezone',
  quicksearch_fulltext: 'profile.settings.quicksearchFulltext',
  email_format: 'profile.settings.emailFormat',
  bugmail_delivery: 'profile.settings.bugmailDelivery',
  requestee_cc: 'profile.settings.requesteeCc',
  bugmail_new_prefix: 'profile.settings.bugmailNewPrefix',
  possible_duplicates: 'profile.settings.possibleDuplicates',
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const t = await getT();
  const locale = await getLocale();
  const user = await currentUser();
  if (!user) redirect('/login');
  const params = await searchParams;
  const saved = params.saved === '1';
  const [prefsRes, watchRes, settingsRes] = await Promise.all([
    apiAuthed<Record<string, boolean>>('/rest/user/preferences'),
    apiAuthed<{ data: number[] }>('/rest/user/watch'),
    apiAuthed<{ data: UserPreference[]; total: number }>('/rest/setting/preferences'),
  ]);
  const prefs = prefsRes.body ?? {};
  const watching = watchRes.body?.data ?? [];
  const settings = settingsRes.ok ? settingsRes.body.data : [];
  const mfaRes = await apiAuthed<{ enrolled: boolean }>('/auth/mfa/status');
  const mfaEnrolled = mfaRes.body?.enrolled ?? false;
  return (
    <>
      <h1>{t('profile.heading')}</h1>

      <h2>{t('profile.userPreferencesHeading')}</h2>
      {saved && <p role="status">{t('profile.savedPreferences')}</p>}
      <form action={saveUserPreferencesAction} className="stack">
        {settings.map((setting) => (
          <div key={setting.name} className="setting">
            <label htmlFor={`setting-${setting.name}`}>
              {t(SETTING_LABEL_KEYS[setting.name] ?? setting.name)}
            </label>
            <select
              id={`setting-${setting.name}`}
              name={setting.name}
              defaultValue={setting.value}
              disabled={!setting.isActive}
            >
              {setting.legalValues.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
        ))}
        <button type="submit">{t('profile.savePreferences')}</button>
      </form>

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

      <h2>{t('profile.notificationsHeading')}</h2>
      <table>
        <thead>
          <tr>
            <th>{t('profile.colEvent')}</th>
            <th>{t('profile.colEnabled')}</th>
          </tr>
        </thead>
        <tbody>
          {NOTIFICATION_EVENTS.map((event) => {
            const enabled = prefs[event] ?? true;
            return (
              <tr key={event}>
                <td>{event}</td>
                <td>
                  <form action={savePreferenceAction.bind(null, event, !enabled)}>
                    <button type="submit">
                      {enabled ? t('profile.disable') : t('profile.enable')}
                    </button>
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
      <p>
        <a href="/profile/watch">{t('profile.componentWatchLink')}</a>
      </p>
      <p>
        <a href="/profile/email">{t('profile.email.heading')}</a>
      </p>
    </>
  );
}
