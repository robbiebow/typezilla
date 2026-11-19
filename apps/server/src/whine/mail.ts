/**
 * Whine mail builder (M4 Wave C, task 12). Pure: returns subject/body strings only,
 * no transport. `webUrl` defaults to the `WEB_URL` env var, then http://localhost:3000.
 * Subjects/bodies go through `t()` in the recipient's `locale` (default 'en').
 */
import { t } from '@typezilla/shared';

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
  /** The recipient's locale (User.locale); defaults to 'en'. */
  locale?: string;
}

export function buildWhineMail(input: BuildWhineMailInput): { subject: string; text: string } {
  const { searchId, searchName, total, rows, optOutUrl, locale = 'en' } = input;
  const webUrl = (input.webUrl ?? process.env.WEB_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
  const shown = rows.slice(0, MAIL_ROW_CAP);
  const subject = t('mail.whine.subject', { searchName, total }, locale);
  const lines = [
    t('mail.whine.intro', { total, searchName }, locale),
    `Full list: ${webUrl}/saved-searches/${searchId}/run`,
    '',
    'id | status | priority | summary',
    ...shown.map((row) => t('mail.whine.row', { ...row }, locale)),
  ];
  if (shown.length < total) {
    lines.push(`showing ${shown.length} of ${total}`);
  }
  lines.push(
    '',
    optOutUrl
      ? t('mail.whine.optOut', { url: optOutUrl }, locale)
      : t('mail.whine.optOutNoUrl', undefined, locale),
  );
  return { subject, text: lines.join('\n') };
}
