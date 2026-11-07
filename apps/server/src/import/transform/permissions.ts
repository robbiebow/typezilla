import { mapControlValue } from './groups';
import type { Warn } from './workflow';

export interface GroupControlRow {
  group_id: number;
  product_id: number;
  entry: number;
  membercontrol: number;
  othercontrol: number;
  canedit: number;
  editcomponents: number;
  editbugs: number;
  canconfirm: number;
}

export function mapGroupControl(row: GroupControlRow, warn?: Warn) {
  const ctx = { entity: 'group_control', sourceId: row.product_id };
  if (row.canedit || row.editcomponents)
    warn?.({
      code: 'CANEDIT_IGNORED',
      ...ctx,
      message: `canedit/editcomponents for group ${row.group_id} on product ${row.product_id} is not modelled`,
    });
  return {
    productId: row.product_id,
    groupId: row.group_id,
    memberControl: mapControlValue(row.membercontrol, ctx, warn),
    otherControl: mapControlValue(row.othercontrol, ctx, warn),
    entry: row.entry === 1,
    canConfirm: row.canconfirm === 1,
    editBugs: row.editbugs === 1,
  };
}

export function diffVisibility(
  controls: { productId: number; groupId: number; memberControl: string; otherControl: string }[],
  warn?: Warn,
): void {
  for (const c of controls) {
    if (c.memberControl === 'Mandatory' || c.otherControl === 'Mandatory')
      warn?.({
        code: 'STRICTER_CONTROL',
        entity: 'product',
        sourceId: c.productId,
        message: `Group ${c.groupId} is Mandatory on product ${c.productId}; Typezilla does not force bugs into the group`,
      });
  }
}
