/** PV1 M1 wave C, task 11: assignee and QA contact join recipient resolution. */
import { describe, expect, it } from 'vitest';
import { resolveRecipients } from '../../src/notifications/recipients';

const base = {
  reporterEmail: 'rep@x.io',
  component: { defaultAssignee: 'own@x.io' },
  ccs: [{ email: 'cc@x.io' }],
};

describe('resolveRecipients parity fields', () => {
  it('includes the bug assigneeEmail', () => {
    expect(resolveRecipients({ ...base, assigneeEmail: 'assignee@x.io' }, 'a@x.io', [])).toContain(
      'assignee@x.io',
    );
  });

  it('includes the bug qaContactEmail', () => {
    expect(resolveRecipients({ ...base, qaContactEmail: 'qa@x.io' }, 'a@x.io', [])).toContain(
      'qa@x.io',
    );
  });

  it('ignores null assignee and QA contact', () => {
    const out = resolveRecipients(
      { ...base, assigneeEmail: null, qaContactEmail: null },
      'a@x.io',
      [],
    );
    expect(out).toEqual(['rep@x.io', 'own@x.io', 'cc@x.io']);
  });

  it('de-duplicates an assignee that is also a CC, case-insensitively', () => {
    const out = resolveRecipients({ ...base, assigneeEmail: 'CC@x.io' }, 'a@x.io', []);
    expect(out.filter((e) => e.toLowerCase() === 'cc@x.io')).toHaveLength(1);
  });
});

// The two claims below were lifted from test/unit/recipients.test.ts (deleted):
// they are the only assertions that pin exact recipient ordering (watchers last)
// and first-spelling retention in the case-insensitive dedup. Consolidated into
// this file so resolveRecipients' ordering/dedup claims are not duplicated
// across recipients.test.ts, bugmail.test.ts and this file. (The role-overlap
// dedup above and the spelling dedup below are distinct scenarios.)
describe('resolveRecipients ordering and case-insensitive dedup', () => {
  it('returns reporter, assignee, CCs, then watchers, in that order', () => {
    expect(resolveRecipients(base, 'a@x.io', ['w@x.io'])).toEqual([
      'rep@x.io',
      'own@x.io',
      'cc@x.io',
      'w@x.io',
    ]);
  });

  it('de-duplicates case-insensitively, keeping the first spelling', () => {
    expect(resolveRecipients(base, 'a@x.io', ['CC@X.IO', 'REP@x.io'])).toEqual([
      'rep@x.io',
      'own@x.io',
      'cc@x.io',
    ]);
  });
});
