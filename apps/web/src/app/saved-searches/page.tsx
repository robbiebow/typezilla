import { createSavedSearchAction, deleteSavedSearchAction } from '../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../lib/api';
import { firstParam, type SearchParams } from '../../lib/search';
import { ErrorAlert } from '../ErrorAlert';

interface SavedSearch { id: number; name: string; isShared: boolean }

export default async function SavedSearchesPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<SavedSearch>>('/rest/saved-search');
  if (!res.ok) return <p className="error">{errorMessage(res)}</p>;
  return (
    <>
      <h1>Saved searches</h1>
      <ErrorAlert message={error} />
      {res.body.data.length === 0 ? (
        <p>No saved searches.</p>
      ) : (
        <table>
          <thead><tr><th>Name</th><th>Shared</th><th>Actions</th></tr></thead>
          <tbody>
            {res.body.data.map((s) => (
              <tr key={s.id}>
                <td><a href={`/saved-searches/${s.id}/run`}>{s.name}</a></td>
                <td>{s.isShared ? 'Yes' : 'No'}</td>
                <td>
                  <a href={`/saved-searches/${s.id}/run`}>Run</a>{' '}
                  <form style={{ display: 'inline' }} action={deleteSavedSearchAction.bind(null, s.id)}>
                    <button type="submit">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h2>Create saved search</h2>
      <form className="stack" action={createSavedSearchAction}>
        <label>Name <input name="name" required /></label>
        <label>Quick search query <input name="q" placeholder="search term" /></label>
        <label><input type="checkbox" name="isShared" value="1" /> Share with all users</label>
        <button type="submit">Save</button>
      </form>
    </>
  );
}
