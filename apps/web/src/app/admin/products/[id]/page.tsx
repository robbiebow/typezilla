import {
  createComponentAction,
  createProductChildAction,
  saveProductSettingsAction,
} from '../../../../lib/actions';
import { apiAuthed, errorMessage, numericIdOrNotFound, type Page } from '../../../../lib/api';
import { getLocale, getT } from '../../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../../lib/search';
import { ErrorAlert } from '../../../ErrorAlert';
import { notFound } from 'next/navigation';

interface Named {
  id: number;
  name: string;
  sortKey: number;
  isActive: boolean;
}
interface Component extends Named {
  defaultAssignee: string;
  defaultQaContact: string | null;
  ccList: string[];
}
interface Product {
  id: number;
  name: string;
  classificationId: number;
  allowsUnconfirmed: boolean;
  defaultMilestone: string | null;
  components: Component[];
  versions: Named[];
  milestones: Named[];
}
interface Classification {
  id: number;
  name: string;
}

export default async function ProductEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}) {
  const productId = numericIdOrNotFound((await params).id);
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  const [products, classifications] = await Promise.all([
    apiAuthed<Page<Product>>('/rest/product'),
    apiAuthed<Page<Classification>>('/rest/classification'),
  ]);
  if (!products.ok) return <p className="error">{errorMessage(products, locale)}</p>;
  if (!classifications.ok) return <p className="error">{errorMessage(classifications, locale)}</p>;
  const product = products.body.data.find((p) => p.id === productId);
  if (!product) notFound();

  const namedTable = (rows: Named[]) => (
    <table>
      <thead>
        <tr>
          <th>{t('admin.products.name')}</th>
          <th>{t('admin.classifications.sortKey')}</th>
          <th>{t('admin.product.active')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td>{r.name}</td>
            <td>{r.sortKey}</td>
            <td>{String(r.isActive)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <>
      <h1>{product.name}</h1>
      <ErrorAlert message={error} />

      <h2>{t('admin.product.settings')}</h2>
      <form action={saveProductSettingsAction.bind(null, productId)} className="stack">
        <label>
          {t('admin.product.classification')}{' '}
          <select name="classificationId" defaultValue={product.classificationId}>
            {classifications.body.data.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            name="allowsUnconfirmed"
            defaultChecked={product.allowsUnconfirmed}
          />{' '}
          {t('admin.product.allowsUnconfirmed')}
        </label>
        <label>
          {t('admin.product.defaultMilestone')}{' '}
          <select name="defaultMilestone" defaultValue={product.defaultMilestone ?? ''}>
            <option value="" />
            {product.milestones.map((m) => (
              <option key={m.id} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">{t('admin.product.saveSettings')}</button>
      </form>

      <h2>{t('admin.product.components')}</h2>
      <table>
        <thead>
          <tr>
            <th>{t('admin.products.name')}</th>
            <th>{t('admin.product.defaultAssignee')}</th>
            <th>{t('admin.product.defaultQaContact')}</th>
            <th>{t('admin.product.ccList')}</th>
            <th>{t('admin.classifications.sortKey')}</th>
            <th>{t('admin.product.active')}</th>
          </tr>
        </thead>
        <tbody>
          {product.components.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.defaultAssignee}</td>
              <td>{c.defaultQaContact}</td>
              <td>{c.ccList.join(', ')}</td>
              <td>{c.sortKey}</td>
              <td>{String(c.isActive)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <form action={createComponentAction.bind(null, productId)} className="stack">
        <label>
          {t('admin.product.componentName')} <input name="name" required />
        </label>
        <label>
          {t('admin.product.defaultAssignee')} <input name="defaultAssignee" required />
        </label>
        <label>
          {t('admin.product.defaultQaContact')} <input name="defaultQaContact" />
        </label>
        <label>
          {t('admin.product.ccList')} <input name="ccList" />
        </label>
        <button type="submit">{t('admin.product.createComponent')}</button>
      </form>

      <h2>{t('admin.product.versions')}</h2>
      {namedTable(product.versions)}
      <form action={createProductChildAction.bind(null, productId, 'version')} className="stack">
        <label>
          {t('admin.product.versionName')} <input name="name" required />
        </label>
        <button type="submit">{t('admin.product.createVersion')}</button>
      </form>

      <h2>{t('admin.product.milestones')}</h2>
      {namedTable(product.milestones)}
      <form action={createProductChildAction.bind(null, productId, 'milestone')} className="stack">
        <label>
          {t('admin.product.milestoneName')} <input name="name" required />
        </label>
        <button type="submit">{t('admin.product.createMilestone')}</button>
      </form>
    </>
  );
}
