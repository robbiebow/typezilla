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
    expect(resolveRecipients({ ...base, assigneeEmail: 'assignee@x.io' }, 'a@x.io', [])).toContain('assignee@x.io');
  });

  it('includes the bug qaContactEmail', () => {
    expect(resolveRecipients({ ...base, qaContactEmail: 'qa@x.io' }, 'a@x.io', [])).toContain('qa@x.io');
  });

  it('ignores null assignee and QA contact', () => {
    const out = resolveRecipients({ ...base, assigneeEmail: null, qaContactEmail: null }, 'a@x.io', []);
    expect(out).toEqual(['rep@x.io', 'own@x.io', 'cc@x.io']);
  });

  it('de-duplicates an assignee that is also a CC, case-insensitively', () => {
    const out = resolveRecipients({ ...base, assigneeEmail: 'CC@x.io' }, 'a@x.io', []);
    expect(out.filter((e) => e.toLowerCase() === 'cc@x.io')).toHaveLength(1);
  });
});
