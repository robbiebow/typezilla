import { foldEmail } from './email';
import type { Warn } from './workflow';

export const ACTIVITY_FIELD_NAMES: Record<string, string> = {
  bug_status: 'status',
  short_desc: 'summary',
  product: 'productId',
  component: 'componentId',
  version: 'versionId',
  bug_severity: 'severity',
  priority: 'priority',
  resolution: 'resolution',
  dup_id: 'duplicateOfId',
  assigned_to: 'assigneeEmail',
  qa_contact: 'qaContactEmail',
  status_whiteboard: 'whiteboard',
  target_milestone: 'targetMilestoneId',
  alias: 'alias',
  deadline: 'deadline',
  estimated_time: 'estimatedTime',
  remaining_time: 'remainingTime',
  everconfirmed: 'everconfirmed',
  keywords: 'keywords',
  cc: 'cc',
  dependson: 'dependson',
  blocked: 'blocks',
  'attachments.isobsolete': 'attachment.isobsolete',
};

const EMAIL_FIELDS = new Set(['assigned_to', 'qa_contact', 'cc']);

export interface ActivityRow {
  id: number;
  bug_id: number;
  attach_id: number | null;
  who: number;
  bug_when: Date;
  fieldid: number;
  added: string | null;
  removed: string | null;
}

export interface ActivityLookups {
  userEmail(id: number): string | null;
  fieldName(id: number): string | undefined;
  /** Imported custom-field names: cf_* activity fields with a definition map cleanly (no warning). */
  importedCustomFields?: ReadonlySet<string>;
}

export function mapActivity(row: ActivityRow, lookups: ActivityLookups, warn?: Warn) {
  const source = lookups.fieldName(row.fieldid) ?? `fieldid:${row.fieldid}`;
  let field = ACTIVITY_FIELD_NAMES[source];
  let oldValue = row.removed || null;
  let newValue = row.added || null;

  if (source === 'flagtypes.name') {
    const parse = (v: string | null) => {
      if (!v) return null;
      const m = /^(.*?)([?+-])(?:\(.*\))?$/.exec(v.trim());
      return m ? { name: m[1]!, status: m[2]! } : null;
    };
    const o = parse(oldValue);
    const n = parse(newValue);
    field = `flag:${(n ?? o)?.name ?? ''}`;
    oldValue = o?.status ?? null;
    newValue = n?.status ?? null;
  } else if (field === undefined) {
    field = source;
    if (!lookups.importedCustomFields?.has(source))
      warn?.({
        code: 'UNKNOWN_ACTIVITY_FIELD',
        entity: 'bugs_activity',
        sourceId: row.id,
        message: `Unmapped activity field '${source}' kept verbatim`,
      });
  } else if (EMAIL_FIELDS.has(source)) {
    oldValue = oldValue === null ? null : foldEmail(oldValue);
    newValue = newValue === null ? null : foldEmail(newValue);
  }

  const actor = lookups.userEmail(row.who);
  return {
    bugId: row.bug_id,
    actorEmail: actor === null ? null : foldEmail(actor),
    field,
    oldValue,
    newValue,
    attachId: row.attach_id,
    createdAt: row.bug_when,
  };
}
