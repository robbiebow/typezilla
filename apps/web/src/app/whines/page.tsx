import { createWhineAction, deleteWhineAction } from '../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { firstParam, type SearchParams } from '../../lib/search';
import { ErrorAlert } from '../ErrorAlert';

/**
 * Whine schedule management (M4 Wave C, task 18): list, create and delete,
 * reusing the saved-searches server-action pattern. Cadence inputs match
 * `whineFromForm` (the tested helper): `cadence`, `dayOfWeek`, `hourUtc`.
 */

interface SavedSearch { id: number; name: string }

interface Whine {
  id: number;
  savedSearchId: number;
  cadence: 'daily' | 'weekly';
  dayOfWeek: number | null;
  hourUtc: number;
  recipients: string[];
}

/** ISO day names; `dayOfWeek` values are 1=Monday … 7=Sunday. */
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function cadenceLabel(w: Whine): string {
  return w.cadence === 'weekly' ? `weekly on ${DAYS[(w.dayOfWeek ?? 1) - 1]}` : 'daily';
}

export default async function WhinesPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  const [whines, saved] = await Promise.all([
    apiAuthed<{ data: Whine[] }>('/rest/whine'),
    apiAuthed<Page<SavedSearch>>('/rest/saved-search'),
  ]);
  if (!whines.ok) return <p className="error">{errorMessage(whines)}</p>;
  const searches = saved.ok ? saved.body.data : [];
  const searchName = (id: number) => searches.find((s) => s.id === id)?.name ?? `#${id}`;

  return (
    <>
      <h1>Whines</h1>
      <ErrorAlert message={error} />
      {whines.body.data.length === 0 ? (
        <p>No whines.</p>
      ) : (
        <table>
          <thead><tr><th>Saved search</th><th>Recipients</th><th>Cadence</th><th>Actions</th></tr></thead>
          <tbody>
            {whines.body.data.map((w) => (
              <tr key={w.id}>
                <td><a href={`/saved-searches/${w.savedSearchId}/run`}>{searchName(w.savedSearchId)}</a></td>
                <td>{w.recipients.join(', ')}</td>
                <td>{cadenceLabel(w)} at {w.hourUtc}:00 UTC</td>
                <td>
                  <form style={{ display: 'inline' }} action={deleteWhineAction.bind(null, w.id)}>
                    <button type="submit">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2>Create whine</h2>
      <form className="stack" action={createWhineAction}>
        <label>Saved search{' '}
          <select name="savedSearchId" required>
            {searches.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label>Recipients <textarea name="recipients" placeholder="user@example.com, other@example.com" required /></label>
        <label>Cadence{' '}
          <select name="cadence" defaultValue="daily">
            <option value="daily">daily</option>
            <option value="weekly">weekly</option>
          </select>
        </label>
        <label>Day of week{' '}
          <select name="dayOfWeek" defaultValue="1">
            {DAYS.map((day, i) => <option key={day} value={i + 1}>{day}</option>)}
          </select>
        </label>
        <label>Hour (UTC) <input name="hourUtc" type="number" min={0} max={23} /></label>
        <button type="submit">Create</button>
      </form>
    </>
  );
}
