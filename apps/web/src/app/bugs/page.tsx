import Link from 'next/link';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { firstParam, type SearchParams } from '../../lib/search';

interface BugRow {
  id: number;
  summary: string;
  status: string;
  priority: string;
  assignee: string;
}

const DEFAULT_LIMIT = 50;
const toInt = (v: string | undefined, fallback: number) => (v && /^\d+$/.test(v) ? Number(v) : fallback);

export default async function BugListPage({ searchParams }: { searchParams: SearchParams }) {
  const q = (await firstParam(searchParams, 'q')) ?? '';
  const limit = Math.max(1, toInt(await firstParam(searchParams, 'limit'), DEFAULT_LIMIT));
  const offset = toInt(await firstParam(searchParams, 'offset'), 0);

  const query = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (q) query.set('quicksearch', q);
  const res = await apiAuthed<Page<BugRow>>(`/rest/bug?${query}`);
  if (!res.ok) return <p className="error">{errorMessage(res)}</p>;
  const { data: bugs, total } = res.body;

  const href = (newOffset: number) => {
    const p = new URLSearchParams({ limit: String(limit), offset: String(newOffset) });
    if (q) p.set('q', q);
    return `/bugs?${p}`;
  };

  return (
    <>
      <h1>Bugs</h1>
      <form action="/bugs" method="get">
        <input type="search" name="q" defaultValue={q} placeholder="Quick search" aria-label="Quick search" />
        <button type="submit">Search</button>
      </form>
      <table>
        <thead>
          <tr><th>ID</th><th>Summary</th><th>Status</th><th>Priority</th><th>Assignee</th></tr>
        </thead>
        <tbody>
          {bugs.map((bug) => (
            <tr key={bug.id}>
              <td><Link href={`/bugs/${bug.id}`}>{bug.id}</Link></td>
              <td>{bug.summary}</td>
              <td>{bug.status}</td>
              <td>{bug.priority}</td>
              <td>{bug.assignee}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {total === 0 ? 'No bugs found.' : `Showing ${offset + 1}-${Math.min(offset + limit, total)} of ${total}`}
      </p>
      <p>
        {offset > 0 && <Link href={href(Math.max(0, offset - limit))}>Previous</Link>}{' '}
        {offset + limit < total && <Link href={href(offset + limit)}>Next</Link>}
      </p>
    </>
  );
}
