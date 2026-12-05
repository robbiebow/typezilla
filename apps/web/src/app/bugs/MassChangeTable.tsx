'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { t, type Locale } from '@typezilla/shared';

export interface BugRow {
  id: number;
  summary: string;
  status: string;
  priority: string;
  assignee: string;
  votes: number;
  estimatedTime: number | null;
  remainingTime: number | null;
  actualTime: number | null;
}

const PRIORITIES = ['P1', 'P2', 'P3', 'P4', 'P5'] as const;

/**
 * Buglist table with per-row selection and the mass change panel. The panel
 * issues a selection token, then applies one patch to every selected bug in a
 * single server-side transaction; on success the page reloads in place so the
 * buglist query state (q/sort/dir/offset) is preserved.
 */
export function MassChangeTable({
  bugs,
  votesSortHref,
  locale,
}: {
  bugs: BugRow[];
  votesSortHref: string;
  locale: Locale;
}) {
  const tr = (key: string, params?: Record<string, string | number>) => t(key, params, locale);
  const router = useRouter();
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [priority, setPriority] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tokenFor, setTokenFor] = useState<{ key: string; token: string } | null>(null);

  const ids = [...selected].sort((a, b) => a - b);
  const selectionKey = JSON.stringify(ids);

  // Keep a fresh selection token as the set changes, so applying the change
  // is a single request at submit time (dispatched synchronously on click).
  // biome-ignore lint/correctness/useExhaustiveDependencies: keyed on selectionKey only, by design
  useEffect(() => {
    if (ids.length === 0) {
      setTokenFor(null);
      return;
    }
    let cancelled = false;
    fetch('/rest/bug/mass-change/token', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ids }),
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`token (${res.status})`))))
      .then(({ token }) => {
        if (!cancelled) setTokenFor({ key: selectionKey, token });
      })
      .catch(() => {
        // A failed token request just falls back to fetching one at submit time.
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectionKey]);

  const toggle = (id: number, on: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const apply = async (token: string) => {
    const patch: Record<string, unknown> = {};
    if (priority !== '') patch.priority = priority;
    if (comment !== '') patch.comment = comment;
    const res = await fetch('/rest/bug/mass-change', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ids, patch, token }),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { message?: string } | null;
      throw new Error(body?.message ?? `${tr('bug.massFailed')} (${res.status})`);
    }
  };

  const submit = async () => {
    if (ids.length === 0 || (priority === '' && comment === '')) return;
    setBusy(true);
    setError('');
    try {
      if (tokenFor?.key === selectionKey) {
        // Cached token: dispatch the change immediately (no awaited step
        // between the click and the request).
        await apply(tokenFor.token);
      } else {
        const tokenRes = await fetch('/rest/bug/mass-change/token', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ids }),
        });
        if (!tokenRes.ok) throw new Error(`${tr('bug.massTokenFailed')} (${tokenRes.status})`);
        const { token } = (await tokenRes.json()) as { token: string };
        await apply(token);
      }
      setPriority('');
      setComment('');
      // Refetch the server-rendered list in place: the query string (q/sort/dir/
      // offset) is preserved and no document navigation is started, so an
      // in-progress user navigation is never interrupted.
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <table>
        <thead>
          <tr>
            <th aria-label={tr('bugs.list.select')}>{tr('bugs.list.select')}</th>
            <th>{tr('bugs.list.id')}</th>
            <th>{tr('bugs.list.summary')}</th>
            <th>{tr('bugs.list.status')}</th>
            <th>{tr('bugs.list.priority')}</th>
            <th>{tr('bugs.list.assignee')}</th>
            <th>
              <Link href={votesSortHref}>{tr('bugs.list.votes')}</Link>
            </th>
            <th>{tr('bugs.list.estimatedTime')}</th>
            <th>{tr('bugs.list.remainingTime')}</th>
            <th>{tr('bugs.list.actualTime')}</th>
          </tr>
        </thead>
        <tbody>
          {bugs.map((bug) => (
            <tr key={bug.id}>
              <td>
                <input
                  type="checkbox"
                  aria-label={tr('bugs.list.selectBug', { id: bug.id })}
                  checked={selected.has(bug.id)}
                  onChange={(e) => toggle(bug.id, e.target.checked)}
                />
              </td>
              <td>
                <Link href={`/bugs/${bug.id}`}>{bug.id}</Link>
              </td>
              <td>{bug.summary}</td>
              <td>{bug.status}</td>
              <td>{bug.priority}</td>
              <td>{bug.assignee}</td>
              <td>{bug.votes}</td>
              <td>{bug.estimatedTime ?? ''}</td>
              <td>{bug.remainingTime ?? ''}</td>
              <td>{bug.actualTime ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="stack">
        <label htmlFor="mass-priority">{tr('bugs.list.priority')}</label>
        <select id="mass-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">{tr('bugs.list.massPriorityUnchanged')}</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <label htmlFor="mass-comment">{tr('bugs.list.massComment')}</label>
        <input id="mass-comment" value={comment} onChange={(e) => setComment(e.target.value)} />
        <button type="button" onClick={submit} disabled={busy}>
          {tr('bugs.list.massSubmit')}
        </button>
        {error && <p className="error">{error}</p>}
      </div>
    </>
  );
}
