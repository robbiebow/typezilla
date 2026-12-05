import { createCustomFieldAction, setCustomFieldActiveAction } from '../../../lib/actions';
import { apiAuthed, errorMessage, type Page } from '../../../lib/api';
import type { CustomFieldDef } from '../../../lib/customFields';
import { getLocale, getT } from '../../../lib/i18n';
import { firstParam, type SearchParams } from '../../../lib/search';
import { ErrorAlert } from '../../ErrorAlert';

interface Named {
  id: number;
  name: string;
}

export default async function CustomFieldsPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getT();
  const locale = await getLocale();
  const error = await firstParam(searchParams, 'error');
  const [fieldsRes, productsRes] = await Promise.all([
    apiAuthed<Page<CustomFieldDef>>('/rest/field/custom?includeInactive=1'),
    apiAuthed<Page<Named>>('/rest/product'),
  ]);
  if (!fieldsRes.ok) return <p className="error">{errorMessage(fieldsRes, locale)}</p>;
  const products = productsRes.ok ? productsRes.body.data : [];
  const productName = (id: number) => products.find((p) => p.id === id)?.name ?? String(id);
  return (
    <>
      <h1>{t('admin.customFields.heading')}</h1>
      <table>
        <thead>
          <tr>
            <th>{t('admin.customFields.name')}</th>
            <th>{t('admin.customFields.label')}</th>
            <th>{t('admin.customFields.type')}</th>
            <th>{t('admin.customFields.scope')}</th>
            <th>{t('admin.customFields.active')}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {fieldsRes.body.data.map((f) => (
            <tr key={f.id} className={f.isActive ? undefined : 'muted'}>
              <td>{f.name}</td>
              <td>{f.label}</td>
              <td>{f.type}</td>
              <td>
                {f.productIds.length > 0
                  ? f.productIds.map(productName).join(', ')
                  : t('admin.customFields.allProducts')}
              </td>
              <td>{f.isActive ? t('admin.customFields.yes') : t('admin.customFields.no')}</td>
              <td>
                <form action={setCustomFieldActiveAction.bind(null, f.id, !f.isActive)}>
                  <button type="submit">
                    {f.isActive
                      ? t('admin.customFields.deactivate')
                      : t('admin.customFields.activate')}
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>{t('admin.customFields.newHeading')}</h2>
      <ErrorAlert message={error} />
      <form action={createCustomFieldAction} className="stack">
        <label>
          {t('admin.customFields.name')} <input name="name" required placeholder="cf_example" />
        </label>
        <label>
          {t('admin.customFields.label')} <input name="label" required />
        </label>
        <label>
          {t('admin.customFields.type')}
          <select name="type" defaultValue="TEXT">
            <option value="TEXT">TEXT</option>
            <option value="LARGE_TEXT">LARGE_TEXT</option>
            <option value="BUG_ID">BUG_ID</option>
            <option value="BUG_URLS">BUG_URLS</option>
            <option value="SELECT">SELECT</option>
            <option value="MULTI_SELECT">MULTI_SELECT</option>
            <option value="DATE">DATE</option>
            <option value="BOOLEAN">BOOLEAN</option>
          </select>
        </label>
        <label>
          {t('admin.customFields.options')}{' '}
          <input name="options" placeholder={t('admin.customFields.optionsHint')} />
        </label>
        <fieldset>
          <legend>{t('admin.customFields.productsLegend')}</legend>
          {products.map((p) => (
            <label key={p.id}>
              <input type="checkbox" name="productIds" value={p.id} /> {p.name}
            </label>
          ))}
        </fieldset>
        <label>
          {t('admin.customFields.required')} <input type="checkbox" name="isRequired" />
        </label>
        <label>
          Enter bug <input type="checkbox" name="enterBug" defaultChecked />
        </label>
        <label>
          Mailhead <input type="checkbox" name="isMailhead" />
        </label>
        <label>
          Bug list <input type="checkbox" name="isBuglist" defaultChecked />
        </label>
        <button type="submit">{t('admin.customFields.create')}</button>
      </form>
    </>
  );
}
