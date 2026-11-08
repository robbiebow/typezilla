'use client';
import { useState } from 'react';
import type { CustomFieldDef } from '../../../lib/customFields';
import { CustomFieldInputs } from '../customFieldInputs';

interface Named { id: number; name: string }
export interface ProductOption extends Named { components: Named[]; versions: Named[] }

export function BugForm({
  products,
  fieldsByProduct,
  action,
}: {
  products: ProductOption[];
  fieldsByProduct: Record<number, CustomFieldDef[]>;
  action: (form: FormData) => void | Promise<void>;
}) {
  const [productId, setProductId] = useState(products[0]?.id ?? 0);
  const product = products.find((p) => p.id === productId);
  return (
    <form action={action} className="stack">
      <label>
        Product
        <select name="productId" value={productId} onChange={(e) => setProductId(Number(e.target.value))}>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <label>
        Component
        <select name="componentId" key={`c${productId}`}>
          {product?.components.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label>
        Version
        <select name="versionId" key={`v${productId}`}>
          {product?.versions.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
      </label>
      <label>Summary <input name="summary" required /></label>
      <label>Description <textarea name="description" rows={6} /></label>
      <label>Alias <input name="alias" /></label>
      <label>Keywords <input name="keywords" placeholder="comma-separated" /></label>
      <CustomFieldInputs fields={fieldsByProduct[productId] ?? []} enforceRequired />
      <button type="submit">Create bug</button>
    </form>
  );
}
