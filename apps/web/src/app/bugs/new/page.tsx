import { createBugAction } from '../../../lib/actions';
import { apiAuthed, applicableCustomFields, errorMessage, type Page } from '../../../lib/api';
import { TEMPLATE_FIELDS } from '../../../lib/bugTemplate';
import type { CustomFieldDef } from '../../../lib/customFields';
import { firstParam, type SearchParams } from '../../../lib/search';
import { getLocale, getT } from '../../../lib/i18n';
import { BugForm, type NewBugInitial, type ProductOption } from './BugForm';
import { ErrorAlert } from '../../ErrorAlert';

/** Draft shape of GET /rest/bug/:id/clone; list fields are flattened to form strings. */
interface CloneDraft {
  productId: number;
  componentId?: number;
  versionId?: number;
  summary: string;
  description: string;
  hardware?: string | null;
  os?: string | null;
  keywords?: string[];
  cc?: string[];
  dependsOn?: number[];
  blocks?: number[];
}

export default async function NewBugPage({ searchParams }: { searchParams: SearchParams }) {
  const locale = await getLocale();
  const t = await getT();
  const error = await firstParam(searchParams, 'error');
  const res = await apiAuthed<Page<ProductOption>>('/rest/product');
  if (!res.ok) return <p className="error">{errorMessage(res, locale)}</p>;
  const products = res.body.data;
  const fieldsByProduct: Record<number, CustomFieldDef[]> = Object.fromEntries(
    await Promise.all(products.map(async (p) => [p.id, await applicableCustomFields(p.id)])),
  );

  // Prefill: a clone draft (cloned_bug_id) first, then a bookmarkable
  // template's parameters (they win — the bookmark is the explicit request).
  const initial: NewBugInitial = {};
  const clonedBugId = Number(await firstParam(searchParams, 'cloned_bug_id'));
  if (Number.isInteger(clonedBugId) && clonedBugId > 0) {
    const cloneRes = await apiAuthed<{ clonedBugId: number; draft: CloneDraft }>(
      `/rest/bug/${clonedBugId}/clone`,
    );
    if (cloneRes.ok) {
      const d = cloneRes.body.draft;
      initial.productId = d.productId;
      initial.componentId = d.componentId;
      initial.versionId = d.versionId;
      initial.summary = d.summary;
      initial.description = d.description;
      initial.hardware = d.hardware ?? undefined;
      initial.os = d.os ?? undefined;
      initial.keywords = d.keywords?.join(', ');
      initial.cc = d.cc?.join(', ');
      initial.dependsOn = d.dependsOn?.join(' ');
      initial.blocks = d.blocks?.join(' ');
    }
  }
  for (const key of TEMPLATE_FIELDS) {
    const value = await firstParam(searchParams, key);
    if (value === undefined || value === '') continue;
    if (key === 'productId' || key === 'componentId' || key === 'versionId')
      initial[key] = Number(value);
    else initial[key] = value;
  }

  return (
    <>
      <h1>{t('bugs.newHeading')}</h1>
      <ErrorAlert message={error} />
      <BugForm
        products={products}
        fieldsByProduct={fieldsByProduct}
        action={createBugAction}
        locale={locale}
        initial={initial}
      />
    </>
  );
}
