import Link from 'next/link';
import { COLUMNS, DEFAULT_BUGLIST_COLUMNS, SORTABLE_COLUMNS } from '@typezilla/shared';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { getLocale, getT } from '../../lib/i18n';
import { firstParam, type SearchParams } from '../../lib/search';
import { sortHeaderHref, statusLinkHref } from '../../lib/bugListState';
import { ColumnPicker } from './ColumnPicker';
import { MassChangeTable, type BugRow } from './MassChangeTable';

const DEFAULT_LIMIT = 50;
const SORTABLE_HEADER_COLUMNS = [
  'id',
  'summary',
  'status',
  'priority',
  'assignee',
  'votes',
  'estimatedTime',
  'remainingTime',
  'actualTime',
] as const;

const toInt = (v: string | undefined, fallback: number) =>
  v && /^\d+$/.test(v) ? Number(v) : fallback;

interface BuglistPreferences {
  availableColumns: string[];
  defaultColumns: string[];
  selectedColumns: string[];
  sort: { column: string; direction: 'asc' | 'desc' }[];
}

type SortKey = BuglistPreferences['sort'][number];

/** The `columns` param as a comma string (the chooser submits one value per selection). */
async function columnsParam(searchParams: SearchParams): Promise<string | undefined> {
  const raw = (await searchParams).columns;
  return Array.isArray(raw) ? raw.join(',') : raw;
}

/** Valid URL columns win; any invalid entry falls back to the saved selection. */
function resolveColumns(raw: string | undefined, saved: string[]): string[] {
  if (!raw) return saved;
  const columns = raw.split(',').filter((c) => c !== '');
  return columns.length > 0 && columns.every((c) => COLUMNS.includes(c)) ? columns : saved;
}

/** Valid URL sort state wins; any invalid entry falls back to the saved sort. */
function resolveSort(
  sortRaw: string | undefined,
  dirRaw: string | undefined,
  saved: SortKey[],
): SortKey[] {
  if (!sortRaw) return saved;
  const keys = sortRaw.split(',').filter((c) => c !== '');
  if (keys.length === 0 || !keys.every((k) => SORTABLE_COLUMNS.includes(k))) return saved;
  const dirs = (dirRaw ?? '').split(',');
  return keys.map((column, i) => ({
    column,
    direction: dirs[i] === 'desc' ? ('desc' as const) : ('asc' as const),
  }));
}

export default async function BugListPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const q = (await firstParam(searchParams, 'q')) ?? '';
  const chart = await firstParam(searchParams, 'chart');
  const limit = Math.max(1, toInt(await firstParam(searchParams, 'limit'), DEFAULT_LIMIT));
  const offset = toInt(await firstParam(searchParams, 'offset'), 0);

  const prefsRes = await apiAuthed<BuglistPreferences>('/rest/user/buglist-preferences');
  const prefs = prefsRes.ok ? prefsRes.body : null;
  const columns = resolveColumns(
    await columnsParam(searchParams),
    prefs?.selectedColumns ?? DEFAULT_BUGLIST_COLUMNS,
  );
  const requestedSort = await firstParam(searchParams, 'sort');
  const sort = resolveSort(requestedSort, await firstParam(searchParams, 'dir'), prefs?.sort ?? []);

  // A chart filter drives the list; quicksearch text is dropped in favor of it.
  const filterChart = chart && chart.trim() !== '' ? chart : undefined;
  const quickSearch = filterChart ? '' : q;

  const listQuery = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
    columns: columns.join(','),
  });
  if (filterChart) listQuery.set('chart', filterChart);
  else if (quickSearch) listQuery.set('quicksearch', quickSearch);
  if (sort.length > 0) {
    listQuery.set('sort', sort.map((s) => s.column).join(','));
    listQuery.set('dir', sort.map((s) => s.direction).join(','));
  }
  let res = await apiAuthed<Page<BugRow>>(`/rest/bug?${listQuery}`);
  // A stale saved time sort must not make the whole list unusable after the
  // user's timetracking membership changes. Explicit URL errors stay visible.
  if (!res.ok && !requestedSort && sort.length > 0) {
    listQuery.delete('sort');
    listQuery.delete('dir');
    res = await apiAuthed<Page<BugRow>>(`/rest/bug?${listQuery}`);
  }
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  const { data: bugs, total } = res.body;

  const columnsParamString = columns.join(',');
  const sortParam = sort.map((s) => s.column).join(',');
  const dirParam = sort.map((s) => s.direction).join(',');
  const state = {
    q: quickSearch || undefined,
    chart: filterChart,
    columns: columnsParamString,
    limit,
    sort: sortParam || undefined,
    dir: sortParam ? dirParam : undefined,
    activeColumn: sort[0]?.column,
    activeDirection: sort[0]?.direction,
  };

  // Carries the list state (search, status filter, columns, multi-column sort) into a link.
  const withState = (p: URLSearchParams) => {
    if (filterChart) p.set('chart', filterChart);
    else if (quickSearch) p.set('q', quickSearch);
    p.set('columns', columnsParamString);
    if (sortParam) {
      p.set('sort', sortParam);
      p.set('dir', dirParam);
    }
  };

  const href = (newOffset: number) => {
    const p = new URLSearchParams({ limit: String(limit), offset: String(newOffset) });
    withState(p);
    return `/bugs?${p}`;
  };

  // Header sort links (precomputed for the client table).
  const headers = SORTABLE_HEADER_COLUMNS.map((column) => ({
    column,
    label: t(`bugs.list.${column}`),
    href: sortHeaderHref(column, state),
  }));

  // Feed links carry the same list state so the list and the feed agree.
  const feedParams = new URLSearchParams();
  if (filterChart) feedParams.set('chart', filterChart);
  else if (quickSearch) feedParams.set('quicksearch', quickSearch);
  feedParams.set('columns', columnsParamString);
  if (sortParam) {
    feedParams.set('sort', sortParam);
    feedParams.set('dir', dirParam);
  }

  return (
    <>
      <h1>{t('bugs.list.heading')}</h1>
      <form className="bug-list-controls" action="/bugs" method="get">
        <input
          type="search"
          name="q"
          defaultValue={quickSearch}
          placeholder={t('bugs.list.quickSearch')}
          aria-label={t('bugs.list.quickSearch')}
        />
        <ColumnPicker
          selected={columns}
          labels={Object.fromEntries(COLUMNS.map((column) => [column, t(`bugs.list.${column}`)]))}
          title={t('bugs.list.columns')}
          hint={t('bugs.list.columnsHint')}
        />
        <button type="submit">{t('bugs.list.search')}</button>
      </form>
      <nav aria-label={t('bugs.list.status.title')} className="status-filter">
        <Link href={statusLinkHref('open', state)}>{t('bugs.list.status.open')}</Link>
        <Link href={statusLinkHref('closed', state)}>{t('bugs.list.status.closed')}</Link>
        <Link href={statusLinkHref('all', state)}>{t('bugs.list.status.all')}</Link>
      </nav>
      <p>
        {t('bugs.list.feeds')}:{' '}
        <a href={`/api/buglist/atom?${feedParams.toString()}`}>{t('bugs.list.feed.atom')}</a>{' '}
        <a href={`/api/buglist/ics?${feedParams.toString()}`}>{t('bugs.list.feed.ics')}</a>{' '}
        <a href={`/api/buglist/rdf?${feedParams.toString()}`}>{t('bugs.list.feed.rdf')}</a>
      </p>
      <MassChangeTable bugs={bugs} headers={headers} locale={locale} />
      <p className="bug-list-summary">
        {total === 0
          ? t('bugs.list.empty')
          : t('bugs.list.showing', {
              from: offset + 1,
              to: Math.min(offset + limit, total),
              total,
            })}
      </p>
      <p>
        {offset > 0 && (
          <Link href={href(Math.max(0, offset - limit))}>{t('bugs.list.previous')}</Link>
        )}{' '}
        {offset + limit < total && <Link href={href(offset + limit)}>{t('bugs.list.next')}</Link>}
      </p>
    </>
  );
}
