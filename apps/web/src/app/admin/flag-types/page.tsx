import { createFlagTypeAction, updateFlagTypeAction } from '../../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface FlagType {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  sortkey: number;
  ccList: string;
  isRequesteeEnabled: boolean;
}

export default async function FlagTypesPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<FlagType>>('/rest/flag-type');
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  return (
    <>
      <h1>{t('admin.flagTypes.heading')}</h1>
      <ErrorAlert message={error} />
      <table>
        <thead>
          <tr>
            <th>{t('admin.flagTypes.name')}</th>
            <th>{t('admin.flagTypes.description')}</th>
            <th>{t('admin.flagTypes.active')}</th>
          </tr>
        </thead>
        <tbody>
          {res.body.data.map((ft) => (
            <tr key={ft.id}>
              <td>{ft.name}</td>
              <td>{ft.description}</td>
              <td>{ft.isActive ? t('admin.flagTypes.yes') : t('admin.flagTypes.no')}</td>
              <td>
                <form action={updateFlagTypeAction}>
                  <input type="hidden" name="id" value={ft.id} />
                  <input
                    name="sortkey"
                    type="number"
                    defaultValue={ft.sortkey}
                    aria-label="sortkey"
                  />
                  <input name="ccList" defaultValue={ft.ccList} aria-label="ccList" />
                  <input
                    name="isRequesteeEnabled"
                    type="checkbox"
                    defaultChecked={ft.isRequesteeEnabled}
                    aria-label="requestee"
                  />
                  <button type="submit">OK</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>{t('admin.flagTypes.createHeading')}</h2>
      <form className="stack" action={createFlagTypeAction}>
        <label>
          {t('admin.flagTypes.name')} <input name="name" required />
        </label>
        <label>
          {t('admin.flagTypes.description')} <input name="description" />
        </label>
        <button type="submit">{t('admin.flagTypes.create')}</button>
      </form>
    </>
  );
}
