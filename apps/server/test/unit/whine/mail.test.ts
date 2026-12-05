/**
 * M4 Wave C1 (task 12): the whine mail builder.
 *
 * Contract (apps/server/src/whine/mail.ts):
 *   buildWhineMail({ searchId, searchName, total, rows, webUrl, optOutUrl? }) -> { subject, text }
 *     - subject: `[Whine] ${searchName} (${total} bugs)`
 *     - text: total line, the saved-search link `${webUrl}/saved-searches/${searchId}/run`,
 *       a table of up to 20 rows (`id | status | priority | summary`), a `showing 20 of ${total}`
 *       line when truncated, and an opt-out line mentioning preferences.
 */
import { describe, expect, it } from 'vitest';

const load = () => import(/* @vite-ignore */ '../../../src/whine/mail');

const rows = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    status: 'CONFIRMED',
    priority: 'P2',
    summary: `bug number ${i + 1}`,
  }));

const base = {
  searchId: 7,
  searchName: 'Open crashes',
  webUrl: 'https://bz.example.com',
};

describe('buildWhineMail', () => {
  it('puts the search name and bug count in the subject', async () => {
    const { buildWhineMail } = await load();
    expect(buildWhineMail({ ...base, total: 3, rows: rows(3) }).subject).toBe(
      '[Whine] Open crashes (3 bugs)',
    );
  });

  it('links to the saved search with the configured web URL', async () => {
    const { buildWhineMail } = await load();
    expect(buildWhineMail({ ...base, total: 1, rows: rows(1) }).text).toContain(
      'https://bz.example.com/saved-searches/7/run',
    );
  });

  it('lists the rows with id, status, priority and summary', async () => {
    const { buildWhineMail } = await load();
    const { text } = buildWhineMail({ ...base, total: 1, rows: rows(1) });
    expect(text).toMatch(/1\s*\|\s*CONFIRMED\s*\|\s*P2\s*\|\s*bug number 1/);
  });

  it('caps the body at 20 rows and says how many are shown', async () => {
    const { buildWhineMail } = await load();
    const { text } = buildWhineMail({ ...base, total: 45, rows: rows(20) });
    expect(text).toContain('showing 20 of 45');
    expect(text).not.toContain('bug number 21');
  });

  it('omits the truncation line when everything fits', async () => {
    const { buildWhineMail } = await load();
    expect(buildWhineMail({ ...base, total: 2, rows: rows(2) }).text).not.toMatch(/showing \d+ of/);
  });

  it('tells the recipient how to opt out', async () => {
    const { buildWhineMail } = await load();
    expect(buildWhineMail({ ...base, total: 1, rows: rows(1) }).text).toMatch(/preferences/i);
  });

  it('handles an empty result set', async () => {
    const { buildWhineMail } = await load();
    const mail = buildWhineMail({ ...base, total: 0, rows: [] });
    expect(mail.subject).toBe('[Whine] Open crashes (0 bugs)');
    expect(mail.text).toMatch(/0/);
  });
});
