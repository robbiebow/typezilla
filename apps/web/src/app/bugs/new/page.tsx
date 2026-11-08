import { createBugAction } from '../../../lib/actions';
import { apiAuthed, applicableCustomFields, errorMessage, type Page } from '../../../lib/api';
import type { CustomFieldDef } from '../../../lib/customFields';
import { firstParam, type SearchParams } from '../../../lib/search';
import { BugForm, type ProductOption } from './BugForm';
import { ErrorAlert } from '../../ErrorAlert';

export default async function NewBugPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<ProductOption>>('/rest/product');
  if (!res.ok) return <p className="error">{errorMessage(res)}</p>;
  const products = res.body.data;
  const fieldsByProduct: Record<number, CustomFieldDef[]> = Object.fromEntries(
    await Promise.all(products.map(async (p) => [p.id, await applicableCustomFields(p.id)])),
  );
  return (
    <>
      <h1>New bug</h1>
      <ErrorAlert message={error} />
      <BugForm products={products} fieldsByProduct={fieldsByProduct} action={createBugAction} />
    </>
  );
}
