import { createSavedSearchAction, deleteSavedSearchAction } from '../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { getLocale, getT } from '../../lib/i18n';
import { firstParam, type SearchParams } from '../../lib/search';
import { ErrorAlert } from '../ErrorAlert';

interface SavedSearch {
  id: number;
  name: string;
  isShared: boolean;
}

export default async function SavedSearchesPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<SavedSearch>>('/rest/saved-search');
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  return (
    <>
      <h1>{t('savedSearches.heading')}</h1>
      <ErrorAlert message={error} />
      {res.body.data.length === 0 ? (
        <p>{t('savedSearches.noSearches')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('savedSearches.colName')}</th>
              <th>{t('savedSearches.colShared')}</th>
              <th>{t('savedSearches.colActions')}</th>
            </tr>
          </thead>
          <tbody>
            {res.body.data.map((s) => (
              <tr key={s.id}>
                <td>
                  <a href={`/saved-searches/${s.id}/run`}>{s.name}</a>
                </td>
                <td>{s.isShared ? t('savedSearches.yes') : t('savedSearches.no')}</td>
                <td>
                  <a href={`/saved-searches/${s.id}/run`}>{t('savedSearches.run')}</a>{' '}
                  <form
                    style={{ display: 'inline' }}
                    action={deleteSavedSearchAction.bind(null, s.id)}
                  >
                    <button type="submit">{t('savedSearches.delete')}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2>{t('savedSearches.createHeading')}</h2>
      <form className="stack" action={createSavedSearchAction}>
        <label>
          {t('savedSearches.name')} <input name="name" required />
        </label>
        <label>
          {t('savedSearches.quickSearchQuery')}{' '}
          <input name="q" placeholder={t('savedSearches.queryHint')} />
        </label>
        <label>
          <input type="checkbox" name="isShared" value="1" /> {t('savedSearches.share')}
        </label>
        <button type="submit">{t('savedSearches.save')}</button>
      </form>
    </>
  );
}
