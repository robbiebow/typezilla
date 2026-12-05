import { createClassificationAction } from '../../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface Classification {
  id: number;
  name: string;
  sortKey: number;
  products: { id: number; name: string }[];
}

export default async function ClassificationsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  // The listing is readable by any user; probe an admin-only endpoint to gate this page.
  const probe = await apiAuthed('/rest/param');
  if (!probe.ok) return <p className="error">{errorMessage(probe, locale)}</p>;
  const res = await apiAuthed<Page<Classification>>('/rest/classification');
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  return (
    <>
      <h1>{t('admin.classifications.heading')}</h1>
      <table>
        <thead>
          <tr>
            <th>{t('admin.classifications.name')}</th>
            <th>{t('admin.classifications.sortKey')}</th>
            <th>{t('admin.classifications.products')}</th>
          </tr>
        </thead>
        <tbody>
          {res.body.data.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.sortKey}</td>
              <td>
                {c.products.length} {c.products.map((p) => p.name).join(', ')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ErrorAlert message={error} />
      <form action={createClassificationAction} className="stack">
        <label>
          {t('admin.classifications.name')} <input name="name" required />
        </label>
        <label>
          {t('admin.classifications.sortKey')} <input name="sortKey" type="number" />
        </label>
        <button type="submit">{t('admin.classifications.create')}</button>
      </form>
    </>
  );
}
