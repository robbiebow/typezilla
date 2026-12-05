import { foldEmail } from './email';
import type { Warn } from './workflow';

export interface FlagTypeRow {
  id: number;
  name: string;
  description: string;
  target_type: string;
  is_active: number;
  is_requestable: number;
  is_multiplicable: number;
}

export function mapFlagType(row: FlagTypeRow) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    targetBugs: row.target_type === 'b',
    targetAttachments: row.target_type === 'a',
    isActive: row.is_active === 1,
    isRequestable: row.is_requestable === 1,
    isMultiplicable: row.is_multiplicable === 1,
  };
}

export interface FlagRow {
  id: number;
  type_id: number;
  status: string;
  bug_id: number;
  attach_id: number | null;
  creation_date: Date;
  modification_date: Date;
  setter_id: number;
  requestee_id: number | null;
}

export function mapFlag(row: FlagRow, lookups: { userEmail(id: number): string | null }) {
  const email = (id: number | null) => {
    const e = id === null ? null : lookups.userEmail(id);
    return e === null ? null : foldEmail(e);
  };
  return {
    id: row.id,
    flagTypeId: row.type_id,
    bugId: row.bug_id,
    attachmentId: row.attach_id,
    status: row.status,
    setterEmail: email(row.setter_id),
    requesteeEmail: email(row.requestee_id),
    createdAt: row.creation_date,
    updatedAt: row.modification_date,
  };
}

export interface FlagTargetRow {
  type_id: number;
  product_id: number | null;
  component_id: number | null;
}

/**
 * flaginclusions/flagexclusions row -> { flagTypeId, target }: a product NAME or "product/component".
 * No product and no component means the type applies everywhere (null, no row). An unnameable
 * product or component is dropped with FLAG_TARGET_UNMAPPED.
 */
export function mapFlagTarget(
  row: FlagTargetRow,
  lookups: { productName(id: number): string | null; componentName(id: number): string | null },
  warn?: Warn,
): { flagTypeId: number; target: string } | null {
  if (row.product_id === null && row.component_id === null) return null;
  const product = row.product_id === null ? null : lookups.productName(row.product_id);
  const component = row.component_id === null ? null : lookups.componentName(row.component_id);
  if (
    (row.product_id !== null && product === null) ||
    (row.component_id !== null && component === null)
  ) {
    warn?.({
      code: 'FLAG_TARGET_UNMAPPED',
      entity: 'flagTarget',
      sourceId: row.type_id,
      message: `Flag type ${row.type_id} targets product ${row.product_id} / component ${row.component_id}, which cannot be named`,
    });
    return null;
  }
  return {
    flagTypeId: row.type_id,
    target: component === null ? product! : `${product}/${component}`,
  };
}
