export interface BugForRecipients {
  reporterEmail: string;
  component: { defaultAssignee: string; ccs?: { email: string }[] };
  assigneeEmail?: string | null;
  qaContactEmail?: string | null;
  ccs: { email: string }[];
}

/**
 * Reporter, component default assignees and component CCs (new and, with an old
 * snapshot, old component), bug assignee, QA contact, CCs and watchers, de-duplicated
 * case-insensitively (first spelling wins); never the actor.
 * With an old (pre-change) bug snapshot, the previous assignee/QA contact joins the list
 * only when the respective field changed case-insensitively, and the old component's
 * default assignee and CCs join unconditionally (case-insensitive dedup keeps a
 * component move from doubling the shared recipients). Opted-out emails are dropped
 * case-insensitively.
 */
export function resolveRecipients(
  bug: BugForRecipients,
  actorEmail: string,
  watchers: string[],
  oldBug?: BugForRecipients,
  optedOutEmails?: string[],
  excludeActor: boolean = true,
): string[] {
  const seen = new Map<string, string>();
  const actorKey = actorEmail.toLowerCase();
  const optedOut = new Set((optedOutEmails ?? []).map((e) => e.toLowerCase()));
  const previousIfChanged = (field: 'assigneeEmail' | 'qaContactEmail') => {
    const before = oldBug?.[field];
    if (!before) return undefined;
    return before.toLowerCase() !== (bug[field] ?? '').toLowerCase() ? before : undefined;
  };
  for (const email of [
    bug.reporterEmail,
    bug.component.defaultAssignee,
    oldBug?.component.defaultAssignee,
    ...(bug.component.ccs ?? []).map((c) => c.email),
    ...(oldBug?.component.ccs ?? []).map((c) => c.email),
    bug.assigneeEmail,
    previousIfChanged('assigneeEmail'),
    bug.qaContactEmail,
    previousIfChanged('qaContactEmail'),
    ...bug.ccs.map((c) => c.email),
    ...watchers,
  ]) {
    if (!email) continue;
    const key = email.toLowerCase();
    // With excludeActor off (a "changed by me" notification) the actor still
    // joins when they hold a role; otherwise the actor is always excluded.
    const notActor = excludeActor ? key !== actorKey : true;
    if (notActor && !optedOut.has(key) && !seen.has(key)) seen.set(key, email);
  }
  return [...seen.values()];
}
