import { apiAuthed, errorMessage } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

/**
 * Most-frequently-reported report (M4 task 68): `duplicates.cgi` over
 * GET /rest/report/duplicates, with the same filters and default exclusions.
 */

interface DuplicateRow {
  bugId: number;
  summary: string;
  status: string;
  resolution: string | null;
  product: string;
  component: string;
  count: number;
  delta: number;
}

interface DuplicateReport {
  changedsince: number;
  sortby: 'count' | 'delta' | 'id';
  data: DuplicateRow[];
  total: number;
}

export default async function DuplicatesReportPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getT();
  const locale = await getLocale();
  const changedsince = (await firstParam(searchParams, 'changedsince')) ?? '7';
  const maxrows = (await firstParam(searchParams, 'maxrows')) ?? '20';
  const openonly = (await firstParam(searchParams, 'openonly')) === '1';
  const sortby = (await firstParam(searchParams, 'sortby')) ?? 'count';
  const product = await firstParam(searchParams, 'product');

  const params = new URLSearchParams({ changedsince, maxrows, sortby });
  if (openonly) params.set('openonly', '1');
  if (product) params.set('product', product);

  const res = await apiAuthed<DuplicateReport>(`/rest/report/duplicates?${params.toString()}`);
  const report = res.ok ? res.body : null;
  const error = res.ok ? undefined : errorMessage(res, locale);

  return (
    <>
      <h1>{t('duplicates.heading')}</h1>
      <p>
        <a href="/reports">{t('duplicates.back')}</a>
      </p>
      <ErrorAlert message={error} />
      <form className="stack" method="get">
        <label>
          {t('duplicates.changedSince')}{' '}
          <input name="changedsince" type="number" min="1" defaultValue={changedsince} />
        </label>
        <label>
          {t('duplicates.maxRows')}{' '}
          <input name="maxrows" type="number" min="1" max="500" defaultValue={maxrows} />
        </label>
        <label>
          {t('duplicates.sortBy')}{' '}
          <select name="sortby" defaultValue={sortby}>
            <option value="count">{t('duplicates.sortCount')}</option>
            <option value="delta">{t('duplicates.sortDelta')}</option>
            <option value="id">{t('duplicates.sortId')}</option>
          </select>
        </label>
        <label>
          {t('duplicates.product')} <input name="product" defaultValue={product ?? ''} />
        </label>
        <label>
          <input type="checkbox" name="openonly" value="1" defaultChecked={openonly} />{' '}
          {t('duplicates.openOnly')}
        </label>
        <button type="submit">{t('duplicates.run')}</button>
      </form>

      {report === null ? null : report.data.length === 0 ? (
        <p>{t('duplicates.none')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('duplicates.colBug')}</th>
              <th>{t('duplicates.colSummary')}</th>
              <th>{t('duplicates.colStatus')}</th>
              <th>{t('duplicates.colCategory')}</th>
              <th>{t('duplicates.colDuplicates')}</th>
              <th>{t('duplicates.colDelta', { days: report.changedsince })}</th>
            </tr>
          </thead>
          <tbody>
            {report.data.map((row) => (
              <tr key={row.bugId}>
                <td>
                  <a href={`/bugs/${row.bugId}`}>#{row.bugId}</a>
                </td>
                <td>{row.summary}</td>
                <td>
                  {row.status}
                  {row.resolution ? ` / ${row.resolution}` : ''}
                </td>
                <td>
                  {row.product}: {row.component}
                </td>
                <td>{row.count}</td>
                <td>{row.delta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
