import Link from 'next/link';
import { SORTABLE_COLUMNS } from '@typezilla/shared';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { getLocale, getT } from '../../lib/i18n';
import { firstParam, type SearchParams } from '../../lib/search';
import { MassChangeTable, type BugRow } from './MassChangeTable';

const DEFAULT_LIMIT = 50;
// Sortable vocabulary lives in @typezilla/shared (keywords is selectable but not sortable).
const BUG_SORTS = new Set(SORTABLE_COLUMNS);
const toInt = (v: string | undefined, fallback: number) => (v && /^\d+$/.test(v) ? Number(v) : fallback);

export default async function BugListPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const q = (await firstParam(searchParams, 'q')) ?? '';
  const limit = Math.max(1, toInt(await firstParam(searchParams, 'limit'), DEFAULT_LIMIT));
  const offset = toInt(await firstParam(searchParams, 'offset'), 0);
  const requestedSort = await firstParam(searchParams, 'sort');
  const requestedDir = await firstParam(searchParams, 'dir');
  const sort = requestedSort && BUG_SORTS.has(requestedSort) ? requestedSort : undefined;
  const dir = sort && (requestedDir === 'asc' || requestedDir === 'desc') ? requestedDir : undefined;

  const query = new URLSearchParams({ limit: String(limit), offset: String(offset), columns: 'id,summary,status,priority,assignee,votes,estimatedTime,remainingTime,actualTime' });
  if (q) query.set('quicksearch', q);
  if (sort) query.set('sort', sort);
  if (dir) query.set('dir', dir);
  const res = await apiAuthed<Page<BugRow>>(`/rest/bug?${query}`);
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  const { data: bugs, total } = res.body;

  const href = (newOffset: number) => {
    const p = new URLSearchParams({ limit: String(limit), offset: String(newOffset) });
    if (q) p.set('q', q);
    if (sort) p.set('sort', sort);
    if (dir) p.set('dir', dir);
    return `/bugs?${p}`;
  };
  // The Votes header link toggles votes-descending / votes-ascending (M5).
  const votesSortHref = (() => {
    const p = new URLSearchParams({ limit: String(limit), sort: 'votes', dir: sort === 'votes' && dir === 'desc' ? 'asc' : 'desc' });
    if (q) p.set('q', q);
    return `/bugs?${p}`;
  })();

  // Feed links carry the same quicksearch so the list and the feed agree.
  const feedParams = new URLSearchParams();
  if (q) feedParams.set('quicksearch', q);

  return (
    <>
      <h1>{t('bugs.list.heading')}</h1>
      <form action="/bugs" method="get">
        <input type="search" name="q" defaultValue={q} placeholder={t('bugs.list.quickSearch')} aria-label={t('bugs.list.quickSearch')} />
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
        {total === 0 ? t('bugs.list.empty') : t('bugs.list.showing', { from: offset + 1, to: Math.min(offset + limit, total), total })}
      </p>
      <p>
        {offset > 0 && <Link href={href(Math.max(0, offset - limit))}>{t('bugs.list.previous')}</Link>}{' '}
        {offset + limit < total && <Link href={href(offset + limit)}>{t('bugs.list.next')}</Link>}
      </p>
    </>
  );
}
