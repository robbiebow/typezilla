import { createCustomFieldAction, setCustomFieldActiveAction } from '../../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import type { CustomFieldDef } from '../../../lib/customFields';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface Named { id: number; name: string }

export default async function CustomFieldsPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  const [fieldsRes, productsRes] = await Promise.all([
    apiAuthed<Page<CustomFieldDef>>('/rest/field/custom?includeInactive=1'),
    apiAuthed<Page<Named>>('/rest/product'),
  ]);
  if (!fieldsRes.ok) return <p className="error">{errorMessage(fieldsRes)}</p>;
  const products = productsRes.ok ? productsRes.body.data : [];
  const productName = (id: number) => products.find((p) => p.id === id)?.name ?? String(id);
  return (
    <>
      <h1>Custom fields</h1>
      <table>
        <thead>
          <tr><th>Name</th><th>Label</th><th>Type</th><th>Scope</th><th>Active</th><th></th></tr>
        </thead>
        <tbody>
          {fieldsRes.body.data.map((f) => (
            <tr key={f.id} className={f.isActive ? undefined : 'muted'}>
              <td>{f.name}</td>
              <td>{f.label}</td>
              <td>{f.type}</td>
              <td>{f.productIds.length > 0 ? f.productIds.map(productName).join(', ') : 'All products'}</td>
              <td>{f.isActive ? 'Yes' : 'No'}</td>
              <td>
                <form action={setCustomFieldActiveAction.bind(null, f.id, !f.isActive)}>
                  <button type="submit">{f.isActive ? 'Deactivate' : 'Activate'}</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>New custom field</h2>
      <ErrorAlert message={error} />
      <form action={createCustomFieldAction} className="stack">
        <label>Name <input name="name" required placeholder="cf_example" /></label>
        <label>Label <input name="label" required /></label>
        <label>
          Type
          <select name="type" defaultValue="TEXT">
            <option value="TEXT">TEXT</option>
            <option value="SELECT">SELECT</option>
            <option value="MULTI_SELECT">MULTI_SELECT</option>
            <option value="DATE">DATE</option>
            <option value="BOOLEAN">BOOLEAN</option>
          </select>
        </label>
        <label>Options <input name="options" placeholder="comma-separated, for select types" /></label>
        <fieldset>
          <legend>Products (none selected = all products)</legend>
          {products.map((p) => (
            <label key={p.id}>
              <input type="checkbox" name="productIds" value={p.id} /> {p.name}
            </label>
          ))}
        </fieldset>
        <label>Required <input type="checkbox" name="isRequired" /></label>
        <button type="submit">Create field</button>
      </form>
    </>
  );
}
