import Link from 'next/link';
import { COLUMNS, DEFAULT_BUGLIST_COLUMNS, SORTABLE_COLUMNS } from '@typezilla/shared';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { getLocale, getT } from '../../lib/i18n';
import { firstParam, type SearchParams } from '../../lib/search';
import { MassChangeTable, type BugRow } from './MassChangeTable';

const DEFAULT_LIMIT = 50;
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

  const listQuery = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
    columns: columns.join(','),
  });
  if (q) listQuery.set('quicksearch', q);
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

  /** Carries the list state (search, selected columns, multi-column sort) into a link. */
  const withState = (p: URLSearchParams) => {
    if (q) p.set('q', q);
    p.set('columns', columns.join(','));
    if (sort.length > 0) {
      p.set('sort', sort.map((s) => s.column).join(','));
      p.set('dir', sort.map((s) => s.direction).join(','));
    }
  };

  const href = (newOffset: number) => {
    const p = new URLSearchParams({ limit: String(limit), offset: String(newOffset) });
    withState(p);
    return `/bugs?${p}`;
  };
  // The Votes header link toggles votes-descending / votes-ascending (M5).
  const votesSortHref = (() => {
    const votesKey = sort.find((s) => s.column === 'votes');
    const p = new URLSearchParams({ limit: String(limit) });
    withState(p);
    p.set('sort', 'votes');
    p.set('dir', votesKey?.direction === 'desc' ? 'asc' : 'desc');
    return `/bugs?${p}`;
  })();

  // Feed links carry the same list state so the list and the feed agree.
  const feedParams = new URLSearchParams();
  if (q) feedParams.set('quicksearch', q);
  feedParams.set('columns', columns.join(','));
  if (sort.length > 0) {
    feedParams.set('sort', sort.map((s) => s.column).join(','));
    feedParams.set('dir', sort.map((s) => s.direction).join(','));
  }

  return (
    <>
      <h1>{t('bugs.list.heading')}</h1>
      <form action="/bugs" method="get">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={t('bugs.list.quickSearch')}
          aria-label={t('bugs.list.quickSearch')}
        />
        <select name="columns" multiple aria-label={t('bugs.list.columns')} defaultValue={columns}>
          {COLUMNS.map((column) => (
            <option key={column} value={column}>
              {column}
            </option>
          ))}
        </select>
        <button type="submit">{t('bugs.list.search')}</button>
      </form>
      <p>
        {t('bugs.list.feeds')}:{' '}
        <a href={`/api/buglist/atom?${feedParams.toString()}`}>{t('bugs.list.feed.atom')}</a>{' '}
        <a href={`/api/buglist/ics?${feedParams.toString()}`}>{t('bugs.list.feed.ics')}</a>{' '}
        <a href={`/api/buglist/rdf?${feedParams.toString()}`}>{t('bugs.list.feed.rdf')}</a>
      </p>
      <MassChangeTable bugs={bugs} votesSortHref={votesSortHref} locale={locale} />
      <p>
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
