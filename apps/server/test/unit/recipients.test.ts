import { describe, expect, it } from 'vitest';
import { resolveRecipients } from '../../src/notifications/recipients';

const bug = {
  reporterEmail: 'rep@x.io',
  component: { defaultAssignee: 'own@x.io' },
  ccs: [{ email: 'cc@x.io' }],
};

describe('resolveRecipients (standalone module)', () => {
  it('returns reporter, assignee, CCs, then watchers', () => {
    expect(resolveRecipients(bug, 'a@x.io', ['w@x.io'])).toEqual([
      'rep@x.io', 'own@x.io', 'cc@x.io', 'w@x.io',
    ]);
  });
  it('de-duplicates case-insensitively, keeping the first spelling', () => {
    expect(resolveRecipients(bug, 'a@x.io', ['CC@X.IO', 'REP@x.io'])).toEqual([
      'rep@x.io', 'own@x.io', 'cc@x.io',
    ]);
  });
});
