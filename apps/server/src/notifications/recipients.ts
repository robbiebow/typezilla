export interface BugForRecipients {
  reporterEmail: string;
  component: { defaultAssignee: string };
  ccs: { email: string }[];
}

/** Reporter, default assignee, CCs and watchers, de-duplicated case-insensitively (first spelling wins). */
export function resolveRecipients(bug: BugForRecipients, _actorEmail: string, watchers: string[]): string[] {
  const seen = new Map<string, string>();
  for (const email of [
    bug.reporterEmail,
    bug.component.defaultAssignee,
    ...bug.ccs.map((c) => c.email),
    ...watchers,
  ]) {
    const key = email.toLowerCase();
    if (!seen.has(key)) seen.set(key, email);
  }
  return [...seen.values()];
}
