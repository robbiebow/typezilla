import { EMAIL_RELATIONSHIP, GLOBAL_EVENTS } from '@typezilla/shared';
import { redirect } from 'next/navigation';
import { saveEmailMatrixAction, saveEmailSettingsAction } from '../../../lib/actions';
import { apiAuthed, errorMessage } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface UserPreference {
  name: string;
  value: string;
  legalValues: string[];
}

/**
 * Bugmail settings (M5): the role × event email matrix — effective state of
 * every cell (explicit rows, then legacy named opt-outs, then the 5.2
 * defaults) — plus the delivery settings email_format / timezone /
 * bugmail_delivery, which ride the existing user-preferences API.
 *
 * A ticked checkbox means "send me mail for this cell", uniformly for the
 * negative events too; the whole matrix is submitted so every cell persists.
 */

/** Column order matches Bugzilla 5.2's settings table (QA last). */
const ROLE_COLUMNS = [0, 1, 2, 3] as const;
const ROLE_KEYS: Record<number, string> = {
  0: 'profile.email.role.assignee',
  1: 'profile.email.role.qa',
  2: 'profile.email.role.reporter',
  3: 'profile.email.role.cc',
};
/** 5.2 row order: specific events first, "other" last, then the negative events. */
const MATRIX_EVENT_ROWS = [1, 10, 6, 11, 5, 2, 3, 4, 7, 8, 9, 0, 50, 51] as const;
const DELIVERY_SETTINGS = ['email_format', 'timezone', 'bugmail_delivery'] as const;
const DELIVERY_LABEL_KEYS: Record<string, string> = {
  email_format: 'profile.settings.emailFormat',
  timezone: 'profile.settings.timezone',
  bugmail_delivery: 'profile.settings.bugmailDelivery',
};
const eventLabel = (event: number) => `profile.email.event.${event}`;

export default async function ProfileEmailPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const user = await apiAuthed<{ id: number }>('/auth/me');
  if (!user.ok) redirect('/login');
  const saved = (await firstParam(searchParams, 'saved')) === '1';
  const error = await firstParam(searchParams, 'error');
  const [matrixRes, settingsRes] = await Promise.all([
    apiAuthed<{ data: Record<string, boolean> }>('/rest/user/email-matrix'),
    apiAuthed<{ data: UserPreference[]; total: number }>('/rest/setting/preferences'),
  ]);
  if (!matrixRes.ok) return <p className="error">{errorMessage(matrixRes, locale)}</p>;
  const matrix = matrixRes.body.data;
  const delivery = (settingsRes.ok ? settingsRes.body.data : []).filter((setting) =>
    (DELIVERY_SETTINGS as readonly string[]).includes(setting.name),
  );

  return (
    <>
      <h1>{t('profile.email.heading')}</h1>
      <ErrorAlert message={error} />
      {saved && <p role="status">{t('profile.email.saved')}</p>}

      <h2>{t('profile.email.matrixHeading')}</h2>
      <form action={saveEmailMatrixAction}>
        <table>
          <thead>
            <tr>
              <th scope="col"></th>
              {ROLE_COLUMNS.map((relationship) => (
                <th key={relationship} scope="col">
                  {t(ROLE_KEYS[relationship])}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MATRIX_EVENT_ROWS.map((event) => (
              <tr key={event}>
                <th scope="row">{t(eventLabel(event))}</th>
                {ROLE_COLUMNS.map((relationship) => (
                  <td key={relationship}>
                    <input
                      type="checkbox"
                      name={`email-${relationship}-${event}`}
                      defaultChecked={matrix[`${relationship}:${event}`] ?? false}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <h2>{t('profile.email.globalHeading')}</h2>
        {GLOBAL_EVENTS.map((event) => (
          <label key={event}>
            <input
              type="checkbox"
              name={`email-${EMAIL_RELATIONSHIP.ANY}-${event}`}
              defaultChecked={matrix[`${EMAIL_RELATIONSHIP.ANY}:${event}`] ?? false}
            />{' '}
            {t(eventLabel(event))}
          </label>
        ))}

        <button type="submit">{t('profile.email.matrixSave')}</button>
      </form>

      <h2>{t('profile.email.deliveryHeading')}</h2>
      {delivery.length > 0 && (
        <form action={saveEmailSettingsAction} className="stack">
          {delivery.map((setting) => (
            <div key={setting.name} className="setting">
              <label htmlFor={`email-setting-${setting.name}`}>
                {t(DELIVERY_LABEL_KEYS[setting.name] ?? setting.name)}
              </label>
              <select
                id={`email-setting-${setting.name}`}
                name={setting.name}
                defaultValue={setting.value}
              >
                {setting.legalValues.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <button type="submit">{t('profile.email.deliverySave')}</button>
        </form>
      )}
    </>
  );
}
