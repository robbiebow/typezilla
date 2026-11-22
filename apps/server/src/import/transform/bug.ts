import { foldEmail } from './email';
import { mapResolution, mapStatus, type Warn } from './workflow';

export interface BugRow {
  bug_id: number;
  assigned_to: number | null;
  bug_status: string;
  resolution: string | null;
  short_desc: string;
  op_sys: string;
  rep_platform: string;
  priority: string;
  bug_severity: string;
  product_id: number;
  component_id: number;
  version: string;
  target_milestone: string;
  reporter: number | null;
  qa_contact: number | null;
  status_whiteboard: string | null;
  everconfirmed: number;
  deadline: Date | null;
  /** Bugzilla 5.2 per-bug accessibility flags (tinyint; default 1 when absent/null). */
  reporter_accessible?: number | null;
  cclist_accessible?: number | null;
  /** Legacy bugs.alias column; absent on Bugzilla 5.2, where aliases live in bugs_aliases. */
  alias?: string | null;
  /** Bugzilla 5.2 time tracking, decimal(7,2); the MySQL driver yields the string verbatim. */
  estimated_time?: string | null;
  remaining_time?: string | null;
  creation_ts: Date;
  delta_ts: Date;
}

export interface BugLookups {
  userEmail(id: number): string | null;
  productId(sourceId: number): number | null;
  componentId(sourceId: number): number | null;
  versionId(targetProductId: number, value: string): number | null;
  milestoneId(targetProductId: number, name: string): number | null;
  /** Bugzilla 5.2 bugs_aliases lookup: the alias of a bug when bugs.alias is absent. */
  bugAlias?(bugId: number): string | null;
}

/**
 * Bugzilla 5.2 time tracking (bugs.estimated_time / bugs.remaining_time):
 * decimal strings pass through unchanged (never through a float), null stays
 * null, and '0.00' remains a value. An absent source column stays undefined,
 * so the target field is not fabricated.
 */
export function mapBugTime(row: {
  estimated_time?: string | null;
  remaining_time?: string | null;
}): { estimatedTime?: string | null; remainingTime?: string | null } {
  return { estimatedTime: row.estimated_time, remainingTime: row.remaining_time };
}

export function mapBug(row: BugRow, lookups: BugLookups, warn?: Warn) {
  const ctx = { entity: 'bug', sourceId: row.bug_id };
  const email = (id: number | null) => {
    const e = id === null ? null : lookups.userEmail(id);
    return e === null ? null : foldEmail(e);
  };
  const productId = lookups.productId(row.product_id);
  let versionId: number | null = null;
  let targetMilestoneId: number | null = null;
  if (productId !== null) {
    versionId = lookups.versionId(productId, row.version);
    if (versionId === null)
      warn?.({ code: 'VERSION_UNKNOWN', ...ctx, message: `Unknown version '${row.version}'` });
    if (row.target_milestone && row.target_milestone !== '---')
      targetMilestoneId = lookups.milestoneId(productId, row.target_milestone);
  }
  const time = mapBugTime(row);
  return {
    id: row.bug_id,
    summary: row.short_desc,
    os: row.op_sys,
    hardware: row.rep_platform,
    severity: row.bug_severity,
    priority: row.priority,
    reporterEmail: email(row.reporter),
    assigneeEmail: email(row.assigned_to),
    qaContactEmail: email(row.qa_contact),
    status: mapStatus(row.bug_status, ctx, warn),
    resolution: mapResolution(row.resolution, ctx, warn),
    productId,
    componentId: lookups.componentId(row.component_id),
    versionId,
    targetMilestoneId,
    whiteboard: row.status_whiteboard || null,
    deadline: row.deadline ?? null,
    everconfirmed: row.everconfirmed === 1,
    reporterAccessible: row.reporter_accessible !== 0,
    cclistAccessible: row.cclist_accessible !== 0,
    alias: row.alias || lookups.bugAlias?.(row.bug_id) || null,
    createdAt: row.creation_ts,
    updatedAt: row.delta_ts,
    ...(time.estimatedTime !== undefined ? { estimatedTime: time.estimatedTime } : {}),
    ...(time.remainingTime !== undefined ? { remainingTime: time.remainingTime } : {}),
  };
}
