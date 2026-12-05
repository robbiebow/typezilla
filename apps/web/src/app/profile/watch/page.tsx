import { redirect } from 'next/navigation';
import { addComponentWatchAction, removeComponentWatchAction } from '../../../lib/actions';
import { apiAuthed, currentUser, type Page } from '../../../lib/api';
import { getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface ComponentWatchRow {
  componentId: number;
  flagRequestsOnly: boolean;
  component: { id: number; name: string };
  product: { id: number; name: string };
}

interface ProductOption {
  id: number;
  name: string;
  components: { id: number; name: string }[];
}

export default async function ComponentWatchPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const user = await currentUser();
  if (!user) redirect('/login');
  const error = await firstParam(searchParams, 'error');
  const [watchesRes, productsRes] = await Promise.all([
    apiAuthed<Page<ComponentWatchRow>>('/rest/user/component-watch'),
    apiAuthed<Page<ProductOption>>('/rest/product'),
  ]);
  if (!watchesRes.ok || !productsRes.ok) return <p className="error">Error</p>;
  const watches = watchesRes.body.data;
  // Flat "Product / Component" options keep the add form a single select.
  const options = productsRes.body.data.flatMap((product) =>
    product.components.map((component) => ({
      value: component.id,
      label: `${product.name} / ${component.name}`,
    })),
  );

  return (
    <>
      <h1>{t('profile.componentWatchHeading')}</h1>
      <ErrorAlert message={error} />

      {watches.length === 0 ? (
        <p>{t('profile.componentWatchNone')}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>{t('profile.componentWatchComponent')}</th>
            </tr>
          </thead>
          <tbody>
            {watches.map((watch) => (
              <tr key={watch.componentId}>
                <td>
                  {watch.product.name} / {watch.component.name}
                  {watch.flagRequestsOnly ? ` (${t('profile.componentWatchFlagged')})` : ''}
                  <form
                    style={{ display: 'inline' }}
                    action={removeComponentWatchAction.bind(null, watch.componentId)}
                  >
                    <button type="submit">{t('profile.unwatch')}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>{t('profile.componentWatchAdd')}</h2>
      <form action={addComponentWatchAction} className="stack">
        <label htmlFor="component-watch-component">{t('profile.componentWatchComponent')}</label>
        <select id="component-watch-component" name="componentId">
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <label htmlFor="component-watch-flag-only">
          <input id="component-watch-flag-only" type="checkbox" name="flagRequestsOnly" value="1" />{' '}
          {t('profile.componentWatchFlagOnly')}
        </label>
        <button type="submit">{t('profile.componentWatchAdd')}</button>
      </form>
    </>
  );
}
