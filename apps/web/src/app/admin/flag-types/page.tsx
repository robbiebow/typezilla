import { createFlagTypeAction } from '../../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface FlagType { id: number; name: string; description: string; isActive: boolean }

export default async function FlagTypesPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<FlagType>>('/rest/flag-type');
  if (!res.ok) return <p className="error">{errorMessage(res)}</p>;
  return (
    <>
      <h1>Flag types</h1>
      <ErrorAlert message={error} />
      <table>
        <thead><tr><th>Name</th><th>Description</th><th>Active</th></tr></thead>
        <tbody>
          {res.body.data.map((ft) => (
            <tr key={ft.id}><td>{ft.name}</td><td>{ft.description}</td><td>{ft.isActive ? 'Yes' : 'No'}</td></tr>
          ))}
        </tbody>
      </table>
      <h2>Create flag type</h2>
      <form className="stack" action={createFlagTypeAction}>
        <label>Name <input name="name" required /></label>
        <label>Description <input name="description" /></label>
        <button type="submit">Create</button>
      </form>
    </>
  );
}
