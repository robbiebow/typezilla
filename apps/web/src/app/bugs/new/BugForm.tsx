'use client';
import { useState } from 'react';
import { t, type Locale } from '@typezilla/shared';
import type { CustomFieldDef } from '../../../lib/customFields';
import { CustomFieldInputs } from '../customFieldInputs';

interface Named { id: number; name: string }
export interface ProductOption extends Named { components: Named[]; versions: Named[] }

export function BugForm({
  products,
  fieldsByProduct,
  action,
  locale,
}: {
  products: ProductOption[];
  fieldsByProduct: Record<number, CustomFieldDef[]>;
  action: (form: FormData) => void | Promise<void>;
  locale: Locale;
}) {
  const [productId, setProductId] = useState(products[0]?.id ?? 0);
  const product = products.find((p) => p.id === productId);
  return (
    <form action={action} className="stack">
      <label>
        {t('bugForm.product', undefined, locale)}{' '}
        <select name="productId" value={productId} onChange={(e) => setProductId(Number(e.target.value))}>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <label>
        {t('bugForm.component', undefined, locale)}{' '}
        <select name="componentId" key={`c${productId}`}>
          {product?.components.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label>
        {t('bugForm.version', undefined, locale)}{' '}
        <select name="versionId" key={`v${productId}`}>
          {product?.versions.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
      </label>
      <label>{t('bugForm.summary', undefined, locale)} <input name="summary" required /></label>
      <label>{t('bugForm.description', undefined, locale)} <textarea name="description" rows={6} /></label>
      <label>{t('bugForm.alias', undefined, locale)} <input name="alias" /></label>
      <label>
        {t('bugForm.keywords', undefined, locale)}{' '}
        <input name="keywords" placeholder={t('bugForm.keywordsHint', undefined, locale)} />
      </label>
      <CustomFieldInputs fields={fieldsByProduct[productId] ?? []} enforceRequired locale={locale} />
      <button type="submit">{t('bugForm.create', undefined, locale)}</button>
    </form>
  );
}
