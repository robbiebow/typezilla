'use client';
import { useState } from 'react';
import { t, BugStatus, Resolution, type Locale } from '@typezilla/shared';
import type { CustomFieldDef } from '../../../lib/customFields';
import { CustomFieldInputs } from '../customFieldInputs';
import { TimeTrackingFields, type BugTimes } from './TimeTracking';

export interface EditProductOption {
  id: number;
  name: string;
  components: { id: number; name: string }[];
  versions: { id: number; name: string }[];
  milestones: { id: number; name: string }[];
}

interface EditBug extends BugTimes {
  id: number;
  productId: number;
  componentId: number;
  versionId: number;
  status: string;
  resolution: string | null;
  duplicateOfId: number | null;
  targetMilestoneId: number | null;
  assigneeEmail: string | null;
  qaContactEmail: string | null;
  whiteboard: string | null;
  customFields: Record<string, unknown>;
  /** Rendered version for mid-air protection, returned as hidden form fields. */
  deltaTs?: string;
  updateToken?: string;
}

/** MOVED is generated only by a real product move, so it is not an option here. */
const EDITABLE_RESOLUTIONS: readonly string[] = [
  Resolution.FIXED,
  Resolution.INVALID,
  Resolution.WONTFIX,
  Resolution.DUPLICATE,
  Resolution.WORKSFORME,
];

/**
 * Client bug edit form: Product cascades into Component, Version and Target
 * milestone; Status/Resolution/Duplicate of/Update comment drive close edits
 * (e.g. duplicate). Labels use explicit for/id association (a wrapping label's
 * text includes a select's option text, which breaks exact label matching).
 * The server form action diffs the status/resolution/duplicate triple against
 * the rendered values.
 */
export function EditForm({
  bug,
  products,
  initialFields,
  action,
  locale,
  timeMember,
}: {
  bug: EditBug;
  products: EditProductOption[];
  initialFields: CustomFieldDef[];
  action: (form: FormData) => void | Promise<void>;
  locale: Locale;
  timeMember: boolean;
}) {
  const tr = (key: string, params?: Record<string, string | number>) => t(key, params, locale);
  const [productId, setProductId] = useState(bug.productId);
  const [componentId, setComponentId] = useState(bug.componentId);
  const [versionId, setVersionId] = useState(bug.versionId);
  const [milestoneId, setMilestoneId] = useState(bug.targetMilestoneId ?? '');
  const [fields, setFields] = useState<CustomFieldDef[]>(initialFields);
  const product = products.find((p) => p.id === productId);
  const selectProduct = (nextProductId: number) => {
    const next = products.find((p) => p.id === nextProductId);
    setProductId(nextProductId);
    setComponentId(next?.components[0]?.id ?? 0);
    setVersionId(next?.versions[0]?.id ?? 0);
    setMilestoneId('');
    // Load the new product's applicable custom-field definitions via the
    // same-origin proxy; drop the old product's fields until they arrive.
    setFields([]);
    fetch(`/rest/field/custom/applicable?productId=${nextProductId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((page) => {
        if (page?.data) setFields(page.data);
      })
      .catch(() => {});
  };
  return (
    <form action={action} className="stack">
      <label htmlFor="edit-product">{tr('bugForm.product')}</label>
      <select
        id="edit-product"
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
      <label htmlFor="edit-component">{tr('bugForm.component')}</label>
      <select
        id="edit-component"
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
      <label htmlFor="edit-version">{tr('bugForm.version')}</label>
      <select
        id="edit-version"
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
      <label htmlFor="edit-status">{tr('bug.status')}</label>
      <select id="edit-status" name="status" defaultValue={bug.status}>
        {Object.values(BugStatus).map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <label htmlFor="edit-resolution">{tr('bug.resolution')}</label>
      <select id="edit-resolution" name="resolution" defaultValue={bug.resolution ?? ''}>
        <option value=""></option>
        {EDITABLE_RESOLUTIONS.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <label htmlFor="edit-duplicate-of">{tr('bug.duplicateOf')}</label>
      <input
        id="edit-duplicate-of"
        name="duplicateOfId"
        type="number"
        min="1"
        defaultValue={bug.duplicateOfId ?? ''}
      />
      <label htmlFor="edit-update-comment">{tr('bug.updateComment')}</label>
      <input id="edit-update-comment" name="comment" type="text" />
      <label htmlFor="edit-milestone">{tr('bug.targetMilestone')}</label>
      <select
        id="edit-milestone"
        name="targetMilestoneId"
        value={milestoneId}
        onChange={(e) => setMilestoneId(e.target.value)}
      >
        <option value="">{tr('bug.noMilestone')}</option>
        {product?.milestones.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
      <label htmlFor="edit-assignee">{tr('bug.assignee')}</label>
      <input
        id="edit-assignee"
        name="assigneeEmail"
        type="email"
        defaultValue={bug.assigneeEmail ?? ''}
      />
      <label htmlFor="edit-qa">{tr('bug.qaContact')}</label>
      <input
        id="edit-qa"
        name="qaContactEmail"
        type="email"
        defaultValue={bug.qaContactEmail ?? ''}
      />
      <label htmlFor="edit-whiteboard">{tr('bug.whiteboard')}</label>
      <input id="edit-whiteboard" name="whiteboard" defaultValue={bug.whiteboard ?? ''} />
      <CustomFieldInputs fields={fields} values={bug.customFields} locale={locale} />
      {timeMember && <TimeTrackingFields t={tr} bug={bug} />}
      {/* Rendered version for mid-air protection: the action sends it back with the update. */}
      {bug.deltaTs && bug.updateToken && (
        <>
          <input type="hidden" name="delta_ts" value={bug.deltaTs} readOnly />
          <input type="hidden" name="token" value={bug.updateToken} readOnly />
        </>
      )}
      <button type="submit">{tr('bug.saveChanges')}</button>
    </form>
  );
}
