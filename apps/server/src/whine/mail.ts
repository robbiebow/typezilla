/**
 * Whine mail builder (M4 Wave C, task 12; M5: named sections per search). Pure:
 * returns subject/body strings only, no transport. `webUrl` defaults to the `WEB_URL`
 * env var, then http://localhost:3000. Subjects/bodies go through `t()` in the
 * recipient's `locale` (default 'en'). Each extra search (Bugzilla 5.2 whine query)
 * renders as its own named section after the primary search's.
 */
import { t } from '@typezilla/shared';

/** Maximum number of bug rows shown per search section; the scheduler fetches exactly this many. */
export const MAIL_ROW_CAP = 20;

export interface WhineRow {
  id: number;
  status: string;
  priority: string;
  summary: string;
}

export interface WhineSection {
  searchId: number;
  searchName: string;
  total: number;
  rows: WhineRow[];
}

export interface BuildWhineMailInput {
  searchId: number;
  searchName: string;
  total: number;
  rows: WhineRow[];
  /** Additional searches, each rendered as its own named section of the same mail. */
  extraSections?: WhineSection[];
  webUrl?: string;
  optOutUrl?: string;
  /** The recipient's locale (User.locale); defaults to 'en'. */
  locale?: string;
}

export function buildWhineMail(input: BuildWhineMailInput): { subject: string; text: string } {
  const { extraSections = [], optOutUrl, locale = 'en' } = input;
  const webUrl = (input.webUrl ?? process.env.WEB_URL ?? 'http://localhost:3000').replace(
    /\/+$/,
    '',
  );
  const sections: WhineSection[] = [
    {
      searchId: input.searchId,
      searchName: input.searchName,
      total: input.total,
      rows: input.rows,
    },
    ...extraSections,
  ];
  const total = sections.reduce((sum, s) => sum + s.total, 0);
  const subject = t(
    'mail.whine.subject',
    { searchName: sections.map((s) => s.searchName).join(', '), total },
    locale,
  );
  const lines: string[] = [];
  sections.forEach((section, i) => {
    if (i > 0) lines.push('');
    const shown = section.rows.slice(0, MAIL_ROW_CAP);
    lines.push(
      t('mail.whine.intro', { total: section.total, searchName: section.searchName }, locale),
      `Full list: ${webUrl}/saved-searches/${section.searchId}/run`,
      '',
      'id | status | priority | summary',
      ...shown.map((row) => t('mail.whine.row', { ...row }, locale)),
    );
    if (shown.length < section.total) {
      lines.push(`showing ${shown.length} of ${section.total}`);
    }
  });
  lines.push(
    '',
    optOutUrl
      ? t('mail.whine.optOut', { url: optOutUrl }, locale)
      : t('mail.whine.optOutNoUrl', undefined, locale),
  );
  return { subject, text: lines.join('\n') };
}
