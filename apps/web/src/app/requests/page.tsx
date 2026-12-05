import { apiAuthed, errorMessage } from '../../lib/api';
import { getLocale, getT, type Translate } from '../../lib/i18n';
import { firstParam, type SearchParams } from '../../lib/search';
import { ErrorAlert } from '../ErrorAlert';

/**
 * Flag request queue (`request.cgi?action=queue`, M4 task 69).
 * Pending requests by default; filters and grouping are server-side so the queue
 * obeys the same visibility gate as every other bug list.
 */

interface RequestRow {
  id: number;
  type: string;
  status: string;
  bugId: number;
  bugSummary: string;
  category: string;
  attachmentId: number | null;
  attachmentSummary: string | null;
  requester: string;
  requestee: string | null;
  restricted: boolean;
  created: string;
}

interface RequestQueue {
  data: RequestRow[];
  group: 'requester' | 'requestee' | 'category' | 'type';
  total: number;
  types: string[];
}

const STATUS_LABEL: Record<string, string> = {
  '?': 'requests.statusPending',
  '+': 'requests.statusGranted',
  '-': 'requests.statusDenied',
};

/** The value a row is grouped by, matching the API's sort key. */
function groupKey(row: RequestRow, group: RequestQueue['group']): string {
  if (group === 'requester') return row.requester;
  if (group === 'requestee') return row.requestee ?? '';
  if (group === 'category') return row.category;
  return row.type;
}

function requesteeLabel(t: Translate, row: RequestRow): string {
  return row.requestee ?? t('requests.noRequestee');
}

export default async function RequestsPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const status = (await firstParam(searchParams, 'status')) ?? '?';
  const group = ((await firstParam(searchParams, 'group')) ?? 'requestee') as RequestQueue['group'];
  const type = await firstParam(searchParams, 'type');
  const product = await firstParam(searchParams, 'product');
  const component = await firstParam(searchParams, 'component');
  const requester = await firstParam(searchParams, 'requester');
  const requestee = await firstParam(searchParams, 'requestee');
  const doUnion = (await firstParam(searchParams, 'do_union')) === '1';

  const params = new URLSearchParams({ status, group });
  if (type) params.set('type', type);
  if (product) params.set('product', product);
  if (component) params.set('component', component);
  if (requester) params.set('requester', requester);
  if (requestee) params.set('requestee', requestee);
  if (doUnion) params.set('do_union', '1');

  const res = await apiAuthed<RequestQueue>(`/rest/request?${params.toString()}`);
  const queue = res.ok ? res.body : null;
  const error = res.ok ? undefined : errorMessage(res, locale);
  const rows = queue?.data ?? [];
  const types = queue?.types ?? [];

  // The API already ordered rows by group key; render one table per group.
  const groups: { key: string; rows: RequestRow[] }[] = [];
  for (const row of rows) {
    const key = groupKey(row, group);
    const last = groups.at(-1);
    if (last && last.key === key) last.rows.push(row);
    else groups.push({ key, rows: [row] });
  }

  return (
    <>
      <h1>{t('requests.heading')}</h1>
      <ErrorAlert message={error} />
      <form className="stack" method="get">
        <label>
          {t('requests.status')}{' '}
          <select name="status" defaultValue={status}>
            <option value="?">{t('requests.statusPending')}</option>
            <option value="+-">{t('requests.statusFulfilled')}</option>
            <option value="all">{t('requests.statusAll')}</option>
            <option value="+">{t('requests.statusGranted')}</option>
            <option value="-">{t('requests.statusDenied')}</option>
          </select>
        </label>
        <label>
          {t('requests.group')}{' '}
          <select name="group" defaultValue={group}>
            <option value="requestee">{t('requests.groupRequestee')}</option>
            <option value="requester">{t('requests.groupRequester')}</option>
            <option value="category">{t('requests.groupCategory')}</option>
            <option value="type">{t('requests.groupType')}</option>
          </select>
        </label>
        <label>
          {t('requests.type')}{' '}
          <select name="type" defaultValue={type ?? ''}>
            <option value="">{t('requests.allTypes')}</option>
            {types.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('requests.product')} <input name="product" defaultValue={product ?? ''} />
        </label>
        <label>
          {t('requests.component')} <input name="component" defaultValue={component ?? ''} />
        </label>
        <label>
          {t('requests.requester')} <input name="requester" defaultValue={requester ?? ''} />
        </label>
        <label>
          {t('requests.requestee')}{' '}
          <input
            name="requestee"
            defaultValue={requestee ?? ''}
            placeholder={t('requests.requesteeHint')}
          />
        </label>
        <label>
          <input type="checkbox" name="do_union" value="1" defaultChecked={doUnion} />{' '}
          {t('requests.union')}
        </label>
        <button type="submit">{t('requests.filter')}</button>
      </form>

      {rows.length === 0 ? (
        <p>{t('requests.none')}</p>
      ) : (
        groups.map((section) => (
          <section key={section.key}>
            <h2>{section.key || t('requests.noRequestee')}</h2>
            <table>
              <thead>
                <tr>
                  <th>{t('requests.colType')}</th>
                  <th>{t('requests.colStatus')}</th>
                  <th>{t('requests.colBug')}</th>
                  <th>{t('requests.colCategory')}</th>
                  <th>{t('requests.colAttachment')}</th>
                  <th>{t('requests.colRequester')}</th>
                  <th>{t('requests.colRequestee')}</th>
                  <th>{t('requests.colCreated')}</th>
                </tr>
              </thead>
              <tbody>
                {section.rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.type}</td>
                    <td>{t(STATUS_LABEL[row.status] ?? 'requests.statusAll')}</td>
                    <td>
                      <a href={`/bugs/${row.bugId}`}>#{row.bugId}</a> {row.bugSummary}
                      {row.restricted ? ` ${t('requests.restricted')}` : ''}
                    </td>
                    <td>{row.category}</td>
                    <td>
                      {row.attachmentId === null ? (
                        t('requests.noAttachment')
                      ) : (
                        <a href={`/attachments/${row.attachmentId}`}>#{row.attachmentId}</a>
                      )}
                      {row.attachmentSummary ? ` ${row.attachmentSummary}` : ''}
                    </td>
                    <td>{row.requester}</td>
                    <td>{requesteeLabel(t, row)}</td>
                    <td>{row.created.slice(0, 16).replace('T', ' ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))
      )}
    </>
  );
}
