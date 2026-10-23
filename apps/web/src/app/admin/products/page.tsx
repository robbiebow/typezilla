import Link from 'next/link';
import { createProductAction } from '../../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface Product { id: number; name: string }

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<Product>>('/rest/product');
  if (!res.ok) return <p className="error">{errorMessage(res)}</p>;
  return (
    <>
      <h1>Products</h1>
      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Controls</th></tr></thead>
        <tbody>
          {res.body.data.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td><Link href={`/admin/products/${p.id}/groups`}>Group controls</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>New product</h2>
      <ErrorAlert message={error} />
      <form action={createProductAction} className="stack">
        <label>Name <input name="name" required /></label>
        <button type="submit">Create product</button>
      </form>
    </>
  );
}
