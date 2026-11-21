import type { Warn } from './workflow';

/** Bugzilla 5.2 per-field value table -> FieldValue.field. */
export const VALUE_LIST_TABLES = {
  bug_status: 'status',
  resolution: 'resolution',
  bug_severity: 'severity',
  priority: 'priority',
  rep_platform: 'platform',
  op_sys: 'os',
} as const;

export interface ValueListRow {
  id: number;
  value: string;
  sortkey: number;
  isactive: number;
  visibility_value_id?: number | null;
  is_open?: number;
}

export interface MappedFieldValue {
  field: string;
  value: string;
  sortkey: number;
  isActive: boolean;
  visibilityValue: string | null;
  isTerminal: boolean;
}

export function mapValueListRow(
  field: string,
  row: ValueListRow,
  resolveVisibility: (id: number) => string | null,
  warn?: Warn,
): MappedFieldValue {
  let visibilityValue: string | null = null;
  if (row.visibility_value_id != null) {
    visibilityValue = resolveVisibility(row.visibility_value_id);
    if (visibilityValue === null)
      warn?.({
        code: 'VISIBILITY_VALUE_UNRESOLVED',
        entity: 'fieldValue',
        sourceId: row.id,
        message: `${field} value '${row.value}' references unknown visibility value ${row.visibility_value_id}`,
      });
  }
  return {
    field,
    value: row.value,
    sortkey: row.sortkey,
    isActive: row.isactive === 1,
    visibilityValue,
    isTerminal: field === 'status' && row.is_open === 0,
  };
}

export interface StatusWorkflowRow {
  old_status: number | null;
  new_status: number;
  require_comment: number;
}

/** `statusById` returns '' for a NULL id (the initial transition) and null for an unknown id. */
export function mapStatusWorkflow(
  rows: StatusWorkflowRow[],
  statusById: (id: number | null) => string | null,
  warn?: Warn,
): { fromStatus: string; toStatus: string; commentRequired: boolean }[] {
  const out: { fromStatus: string; toStatus: string; commentRequired: boolean }[] = [];
  for (const row of rows) {
    const fromStatus = statusById(row.old_status);
    const toStatus = statusById(row.new_status);
    if (fromStatus === null || toStatus === null) {
      warn?.({
        code: 'WORKFLOW_STATUS_UNRESOLVED',
        entity: 'workflowTransition',
        sourceId: row.new_status,
        message: `Workflow transition ${row.old_status ?? 'NULL'} -> ${row.new_status} references an unknown status`,
      });
      continue;
    }
    out.push({ fromStatus, toStatus, commentRequired: row.require_comment === 1 });
  }
  return out;
}
