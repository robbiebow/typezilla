import { createWhineAction, deleteWhineAction } from '../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { getLocale, getT, type Translate } from '../../lib/i18n';
import { firstParam, type SearchParams } from '../../lib/search';
import { ErrorAlert } from '../ErrorAlert';

/**
 * Whine schedule management (M4 Wave C, task 18): list, create and delete,
 * reusing the saved-searches server-action pattern. Cadence inputs match
 * `whineFromForm` (the tested helper): `cadence`, `dayOfWeek`, `hourUtc`.
 */

interface SavedSearch {
  id: number;
  name: string;
}

interface Whine {
  id: number;
  savedSearchId: number;
  cadence: 'daily' | 'weekly';
  dayOfWeek: number | null;
  hourUtc: number;
  recipients: string[];
}

/** Catalog keys for the ISO day names; `dayOfWeek` values are 1=Monday … 7=Sunday. */
const DAY_KEYS = [
  'whines.monday',
  'whines.tuesday',
  'whines.wednesday',
  'whines.thursday',
  'whines.friday',
  'whines.saturday',
  'whines.sunday',
] as const;

/** Localized schedule label; the weekly variant interpolates its day and hour. */
function cadenceLabel(t: Translate, w: Whine): string {
  const cadence =
    w.cadence === 'weekly'
      ? t('whines.weeklyOn', { day: t(DAY_KEYS[(w.dayOfWeek ?? 1) - 1]) })
      : t('whines.cadenceDaily');
  return t('whines.atHour', { cadence, hour: w.hourUtc });
}

export default async function WhinesPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  const [whines, saved] = await Promise.all([
    apiAuthed<{ data: Whine[] }>('/rest/whine'),
    apiAuthed<Page<SavedSearch>>('/rest/saved-search'),
  ]);
  if (!whines.ok) return <p className="error">{errorMessage(whines, locale)}</p>;
  const searches = saved.ok ? saved.body.data : [];
  const searchName = (id: number) => searches.find((s) => s.id === id)?.name ?? `#${id}`;

  return (
    <>
      <h1>{t('whines.heading')}</h1>
      <ErrorAlert message={error} />
      {whines.body.data.length === 0 ? (
        <p>{t('whines.noWhines')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('whines.colSavedSearch')}</th>
              <th>{t('whines.colRecipients')}</th>
              <th>{t('whines.colCadence')}</th>
              <th>{t('whines.colActions')}</th>
            </tr>
          </thead>
          <tbody>
            {whines.body.data.map((w) => (
              <tr key={w.id}>
                <td>
                  <a href={`/saved-searches/${w.savedSearchId}/run`}>
                    {searchName(w.savedSearchId)}
                  </a>
                </td>
                <td>{w.recipients.join(', ')}</td>
                <td>{cadenceLabel(t, w)}</td>
                <td>
                  <form style={{ display: 'inline' }} action={deleteWhineAction.bind(null, w.id)}>
                    <button type="submit">{t('whines.delete')}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2>{t('whines.createHeading')}</h2>
      <form className="stack" action={createWhineAction}>
        <label>
          {t('whines.savedSearch')}{' '}
          <select name="savedSearchId" required>
            {searches.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('whines.recipients')}{' '}
          <textarea name="recipients" placeholder={t('whines.recipientsHint')} required />
        </label>
        <label>
          {t('whines.cadence')}{' '}
          <select name="cadence" defaultValue="daily">
            <option value="daily">{t('whines.cadenceDaily')}</option>
            <option value="weekly">{t('whines.cadenceWeekly')}</option>
          </select>
        </label>
        <label>
          {t('whines.dayOfWeek')}{' '}
          <select name="dayOfWeek" defaultValue="1">
            {DAY_KEYS.map((key, i) => (
              <option key={key} value={i + 1}>
                {t(key)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('whines.hourUtc')} <input name="hourUtc" type="number" min={0} max={23} />
        </label>
        <button type="submit">{t('whines.create')}</button>
      </form>
    </>
  );
}
