import { notFound } from 'next/navigation';
import { apiAuthed, errorMessage, numericIdOrNotFound, type Page } from '../../../../lib/api';
import { exportCsvHref } from '../../../../lib/exportCsv';
import { getLocale, getT } from '../../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../../lib/search';

interface BugRow {
  id: number;
  summary: string;
  status: string;
}

export default async function RunSavedSearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const t = await getT();
  const locale = await getLocale();
  const { id } = await params;
  const searchId = numericIdOrNotFound(id);
  const limit = Number((await firstParam(searchParams, 'limit')) ?? '50');
  const offset = Number((await firstParam(searchParams, 'offset')) ?? '0');
  const res = await apiAuthed<Page<BugRow>>(
    `/rest/saved-search/${searchId}/run?limit=${limit}&offset=${offset}`,
  );
  if (res.status === 404) notFound();
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  return (
    <>
      <h1>{t('savedSearches.runHeading')}</h1>
      <p>{t('savedSearches.total', { total: res.body.total })}</p>
      <p>
        <a href={exportCsvHref({ savedSearchId: searchId })}>{t('savedSearches.exportCsv')}</a>
      </p>
      <table>
        <thead>
          <tr>
            <th>{t('savedSearches.colId')}</th>
            <th>{t('savedSearches.colSummary')}</th>
            <th>{t('savedSearches.colStatus')}</th>
          </tr>
        </thead>
        <tbody>
          {res.body.data.map((b) => (
            <tr key={b.id}>
              <td>
                <a href={`/bugs/${b.id}`}>{b.id}</a>
              </td>
              <td>{b.summary}</td>
              <td>{b.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
