'use client';
import { useState } from 'react';
import { t, type Locale } from '@typezilla/shared';
import type { CustomFieldDef } from '../../../lib/customFields';
import { CustomFieldInputs } from '../customFieldInputs';

interface Named {
  id: number;
  name: string;
}
export interface ProductOption extends Named {
  components: Named[];
  versions: Named[];
}

/**
 * Prefill for the new-bug form: a clone draft (cloned_bug_id) and/or a
 * bookmarkable template's parameters. List fields travel as form strings.
 */
export interface NewBugInitial {
  productId?: number;
  componentId?: number;
  versionId?: number;
  summary?: string;
  description?: string;
  alias?: string;
  keywords?: string;
  hardware?: string;
  os?: string;
  cc?: string;
  dependsOn?: string;
  blocks?: string;
  format?: string;
  stepsToReproduce?: string;
  actualResults?: string;
  expectedResults?: string;
  additionalInformation?: string;
}

export function BugForm({
  products,
  fieldsByProduct,
  action,
  locale,
  initial,
}: {
  products: ProductOption[];
  fieldsByProduct: Record<number, CustomFieldDef[]>;
  action: (form: FormData) => void | Promise<void>;
  locale: Locale;
  initial?: NewBugInitial;
}) {
  const tr = (key: string) => t(key, undefined, locale);
  const initialProduct = products.find((p) => p.id === initial?.productId) ?? products[0];
  const [productId, setProductId] = useState(initialProduct?.id ?? 0);
  // A clone draft's component/version apply only within the initial product.
  const [componentId, setComponentId] = useState(() => {
    const has = (list: Named[], id?: number) => id !== undefined && list.some((n) => n.id === id);
    return has(initialProduct?.components ?? [], initial?.componentId)
      ? (initial!.componentId as number)
      : (initialProduct?.components[0]?.id ?? 0);
  });
  const [versionId, setVersionId] = useState(() => {
    const has = (list: Named[], id?: number) => id !== undefined && list.some((n) => n.id === id);
    return has(initialProduct?.versions ?? [], initial?.versionId)
      ? (initial!.versionId as number)
      : (initialProduct?.versions[0]?.id ?? 0);
  });
  const [format, setFormat] = useState(initial?.format === 'guided' ? 'guided' : 'default');
  const product = products.find((p) => p.id === productId);
  const selectProduct = (nextProductId: number) => {
    const next = products.find((p) => p.id === nextProductId);
    setProductId(nextProductId);
    setComponentId(next?.components[0]?.id ?? 0);
    setVersionId(next?.versions[0]?.id ?? 0);
  };
  return (
    <form action={action} className="stack">
      <label>
        {tr('bugForm.product')}{' '}
        <select
          name="productId"
          value={productId}
          onChange={(e) => selectProduct(Number(e.target.value))}
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {tr('bugForm.component')}{' '}
        <select
          name="componentId"
          value={componentId}
          onChange={(e) => setComponentId(Number(e.target.value))}
        >
          {product?.components.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {tr('bugForm.version')}{' '}
        <select
          name="versionId"
          value={versionId}
          onChange={(e) => setVersionId(Number(e.target.value))}
        >
          {product?.versions.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
      <label htmlFor="new-format">{tr('bugForm.entryFormat')}</label>
      <select
        id="new-format"
        name="format"
        value={format}
        onChange={(e) => setFormat(e.target.value)}
      >
        <option value="default">{tr('bugForm.formatDefault')}</option>
        <option value="guided">{tr('bugForm.formatGuided')}</option>
      </select>
      <label>
        {tr('bugForm.summary')} <input name="summary" required defaultValue={initial?.summary} />
      </label>
      {format === 'guided' ? (
        <>
          <label htmlFor="new-steps">{tr('bugForm.stepsToReproduce')}</label>
          <textarea
            id="new-steps"
            name="stepsToReproduce"
            rows={4}
            defaultValue={initial?.stepsToReproduce}
          />
          <label htmlFor="new-actual">{tr('bugForm.actualResults')}</label>
          <textarea
            id="new-actual"
            name="actualResults"
            rows={3}
            defaultValue={initial?.actualResults ?? tr('bugForm.actualResultsPlaceholder')}
          />
          <label htmlFor="new-expected">{tr('bugForm.expectedResults')}</label>
          <textarea
            id="new-expected"
            name="expectedResults"
            rows={3}
            defaultValue={initial?.expectedResults ?? tr('bugForm.expectedResultsPlaceholder')}
          />
          <label htmlFor="new-additional">{tr('bugForm.additionalInformation')}</label>
          <textarea
            id="new-additional"
            name="additionalInformation"
            rows={3}
            defaultValue={initial?.additionalInformation}
          />
        </>
      ) : (
        <label>
          {tr('bugForm.description')}{' '}
          <textarea name="description" rows={6} defaultValue={initial?.description} />
        </label>
      )}
      <label>
        {tr('bugForm.alias')} <input name="alias" defaultValue={initial?.alias} />
      </label>
      <label>
        {tr('bugForm.keywords')}{' '}
        <input
          name="keywords"
          placeholder={tr('bugForm.keywordsHint')}
          defaultValue={initial?.keywords}
        />
      </label>
      <label>
        {tr('bugForm.hardware')} <input name="hardware" defaultValue={initial?.hardware} />
      </label>
      <label>
        {tr('bugForm.os')} <input name="os" defaultValue={initial?.os} />
      </label>
      <label>
        {tr('bugForm.cc')} <input name="cc" defaultValue={initial?.cc} />
      </label>
      <label>
        {tr('bugForm.dependsOn')} <input name="dependsOn" defaultValue={initial?.dependsOn} />
      </label>
      <label>
        {tr('bugForm.blocks')} <input name="blocks" defaultValue={initial?.blocks} />
      </label>
      <label>
        <input type="checkbox" name="commentIsPrivate" /> {tr('bugForm.privateFirstComment')}
      </label>
      <CustomFieldInputs
        fields={fieldsByProduct[productId] ?? []}
        enforceRequired
        locale={locale}
      />
      <button type="submit">{tr('bugForm.create')}</button>
      <button type="submit" name="maketemplate">
        {tr('bugForm.makeTemplate')}
      </button>
    </form>
  );
}
