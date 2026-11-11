/**
 * Whine mail builder (M4 Wave C, task 12). Pure: returns subject/body strings only,
 * no transport. `webUrl` defaults to the `WEB_URL` env var, then http://localhost:3000.
 */
/** Maximum number of bug rows shown in a whine mail body; the scheduler fetches exactly this many. */
export const MAIL_ROW_CAP = 20;

export interface WhineRow {
  id: number;
  status: string;
  priority: string;
  summary: string;
}

export interface BuildWhineMailInput {
  searchId: number;
  searchName: string;
  total: number;
  rows: WhineRow[];
  webUrl?: string;
  optOutUrl?: string;
}

export function buildWhineMail(input: BuildWhineMailInput): { subject: string; text: string } {
  const { searchId, searchName, total, rows, optOutUrl } = input;
  const webUrl = (input.webUrl ?? process.env.WEB_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
  const shown = rows.slice(0, MAIL_ROW_CAP);
  const subject = `[Whine] ${searchName} (${total} bugs)`;
  const lines = [
    `${total} bugs match your saved search "${searchName}".`,
    `Full list: ${webUrl}/saved-searches/${searchId}/run`,
    '',
    'id | status | priority | summary',
    ...shown.map((row) => `${row.id} | ${row.status} | ${row.priority} | ${row.summary}`),
  ];
  if (shown.length < total) {
    lines.push(`showing ${shown.length} of ${total}`);
  }
  lines.push(
    '',
    optOutUrl
      ? `To stop these emails, turn off WHINE notifications in your email preferences: ${optOutUrl}`
      : 'To stop these emails, turn off WHINE notifications in your email preferences (Profile -> preferences).',
  );
  return { subject, text: lines.join('\n') };
}
