export interface BugForRecipients {
  reporterEmail: string;
  component: { defaultAssignee: string };
  assigneeEmail?: string | null;
  qaContactEmail?: string | null;
  ccs: { email: string }[];
}

/** Reporter, default assignee, bug assignee, QA contact, CCs and watchers, de-duplicated case-insensitively (first spelling wins); never the actor. */
export function resolveRecipients(bug: BugForRecipients, actorEmail: string, watchers: string[]): string[] {
  const seen = new Map<string, string>();
  const actorKey = actorEmail.toLowerCase();
  for (const email of [
    bug.reporterEmail,
    bug.component.defaultAssignee,
    bug.assigneeEmail,
    bug.qaContactEmail,
    ...bug.ccs.map((c) => c.email),
    ...watchers,
  ]) {
    if (!email) continue;
    const key = email.toLowerCase();
    if (key !== actorKey && !seen.has(key)) seen.set(key, email);
  }
  return [...seen.values()];
}
