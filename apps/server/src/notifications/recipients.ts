export interface BugForRecipients {
  reporterEmail: string;
  component: { defaultAssignee: string; ccs?: { email: string }[] };
  assigneeEmail?: string | null;
  qaContactEmail?: string | null;
  ccs: { email: string }[];
}

/** A component watcher: receives all bugmail for the component, or (with
 * `flagRequestsOnly`) only flag-request events (100/101). */
export interface ComponentWatcher {
  email: string;
  flagRequestsOnly: boolean;
}

export interface RecipientOptions {
  eventType: 'FIELD_CHANGE' | 'COMMENT' | 100 | 101;
  componentWatchers: ComponentWatcher[];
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
 * Component watchers (options.componentWatchers) join like any other recipient; a
 * flag-requests-only watcher joins only for flag events (100/101).
 */
export function resolveRecipients(
  bug: BugForRecipients,
  actorEmail: string,
  watchers: string[],
  oldBug?: BugForRecipients,
  optedOutEmails?: string[],
  excludeActor: boolean = true,
  options?: RecipientOptions,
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
    ...(options
      ? options.componentWatchers
          .filter(
            (w) =>
              !w.flagRequestsOnly ||
              options.eventType === 100 ||
              options.eventType === 101,
          )
          .map((w) => w.email)
      : []),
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
