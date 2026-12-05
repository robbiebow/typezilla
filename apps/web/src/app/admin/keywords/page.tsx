import { createKeywordAction } from '../../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface Keyword {
  id: number;
  name: string;
}

export default async function KeywordsPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<Keyword>>('/rest/keyword');
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  return (
    <>
      <h1>{t('admin.keywords.heading')}</h1>
      <table>
        <thead>
          <tr>
            <th>{t('admin.keywords.id')}</th>
            <th>{t('admin.keywords.name')}</th>
          </tr>
        </thead>
        <tbody>
          {res.body.data.map((k) => (
            <tr key={k.id}>
              <td>{k.id}</td>
              <td>{k.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>{t('admin.keywords.newHeading')}</h2>
      <ErrorAlert message={error} />
      <form action={createKeywordAction} className="stack">
        <label>
          {t('admin.keywords.name')} <input name="name" required />
        </label>
        <button type="submit">{t('admin.keywords.create')}</button>
      </form>
    </>
  );
}
