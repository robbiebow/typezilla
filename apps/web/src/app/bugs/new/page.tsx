import { createBugAction } from '../../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import { firstParam, type SearchParams } from '../../../lib/search';
import { BugForm, type ProductOption } from './BugForm';
import { ErrorAlert } from '../../ErrorAlert';

export default async function NewBugPage({ searchParams }: { searchParams: SearchParams }) {
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<ProductOption>>('/rest/product');
  if (!res.ok) return <p className="error">{errorMessage(res)}</p>;
  return (
    <>
      <h1>New bug</h1>
      <ErrorAlert message={error} />
      <BugForm products={res.body.data} action={createBugAction} />
    </>
  );
}
