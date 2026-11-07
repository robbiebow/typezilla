import { createKeywordAction } from '../../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface Keyword { id: number; name: string }

export default async function KeywordsPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<Keyword>>('/rest/keyword');
  if (!res.ok) return <p className="error">{errorMessage(res)}</p>;
  return (
    <>
      <h1>Keywords</h1>
      <table>
        <thead><tr><th>ID</th><th>Name</th></tr></thead>
        <tbody>
          {res.body.data.map((k) => (
            <tr key={k.id}>
              <td>{k.id}</td>
              <td>{k.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>New keyword</h2>
      <ErrorAlert message={error} />
      <form action={createKeywordAction} className="stack">
        <label>Name <input name="name" required /></label>
        <button type="submit">Create keyword</button>
      </form>
    </>
  );
}
