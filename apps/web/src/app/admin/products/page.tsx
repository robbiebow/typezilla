import Link from 'next/link';
import { createProductAction, saveVotePolicyAction } from '../../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface Product {
  id: number;
  name: string;
  votesPerUser: number;
  votesToConfirm: number;
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<Product>>('/rest/product');
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  return (
    <>
      <h1>{t('admin.products.heading')}</h1>
      <table>
        <thead>
          <tr>
            <th>{t('admin.products.id')}</th>
            <th>{t('admin.products.name')}</th>
            <th>{t('admin.products.controls')}</th>
            <th />
            <th>{t('admin.products.votePolicy')}</th>
          </tr>
        </thead>
        <tbody>
          {res.body.data.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>
                <Link href={`/admin/products/${p.id}/groups`}>
                  {t('admin.products.groupControls')}
                </Link>
              </td>
              <td>
                <Link href={`/admin/products/${p.id}`}>{t('admin.products.edit')}</Link>
              </td>
              <td>
                <form action={saveVotePolicyAction.bind(null, p.id)} className="stack">
                  <label>
                    {t('admin.products.votesPerUser')}{' '}
                    <input
                      name="votesPerUser"
                      type="number"
                      min="0"
                      defaultValue={p.votesPerUser}
                    />
                  </label>
                  <label>
                    {t('admin.products.votesToConfirm')}{' '}
                    <input
                      name="votesToConfirm"
                      type="number"
                      min="0"
                      defaultValue={p.votesToConfirm}
                    />
                  </label>
                  <button type="submit">{t('admin.products.saveVotePolicy')}</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>{t('admin.products.newHeading')}</h2>
      <ErrorAlert message={error} />
      <form action={createProductAction} className="stack">
        <label>
          {t('admin.products.name')} <input name="name" required />
        </label>
        <button type="submit">{t('admin.products.create')}</button>
      </form>
    </>
  );
}
