/** Task 2: old-assignee reassignment mail. resolveRecipients must accept an
 * optional pre-change bug snapshot and add previous assignee/QA contacts
 * only when those fields actually changed. EmailPreference opt-outs must
 * also be respected by the resolver. */
import { describe, expect, it } from 'vitest';
import { resolveRecipients } from '../../src/notifications/recipients';

const base = {
  reporterEmail: 'rep@x.io',
  component: { defaultAssignee: 'own@x.io' },
  ccs: [{ email: 'cc@x.io' }],
};

describe('resolveRecipients old-snapshot (reassignment)', () => {
  it('includes the previous assignee when the assignee changed', () => {
    const updated = { ...base, assigneeEmail: 'newAssignee@x.io' };
    const oldBug = { ...base, assigneeEmail: 'oldAssignee@x.io' };
    const out = resolveRecipients(updated, 'a@x.io', [], oldBug);
    expect(out).toContain('oldAssignee@x.io');
    expect(out).toContain('newAssignee@x.io');
  });

  it('includes the previous QA contact when the QA contact changed', () => {
    const updated = { ...base, qaContactEmail: 'newQa@x.io' };
    const oldBug = { ...base, qaContactEmail: 'oldQa@x.io' };
    const out = resolveRecipients(updated, 'a@x.io', [], oldBug);
    expect(out).toContain('oldQa@x.io');
    expect(out).toContain('newQa@x.io');
  });

  it('does not add the old assignee when the assignee is unchanged', () => {
    const bug = { ...base, assigneeEmail: 'assignee@x.io' };
    const out = resolveRecipients(bug, 'a@x.io', [], { ...bug });
    expect(out.filter((e) => e.toLowerCase() === 'assignee@x.io')).toHaveLength(1);
  });

  it('does not add the old QA contact when the QA contact is unchanged', () => {
    const bug = { ...base, qaContactEmail: 'qa@x.io' };
    const out = resolveRecipients(bug, 'a@x.io', [], { ...bug });
    expect(out.filter((e) => e.toLowerCase() === 'qa@x.io')).toHaveLength(1);
  });

  it('does not duplicate the old assignee when it equals the new assignee (case-insensitive)', () => {
    const updated = { ...base, assigneeEmail: 'Assignee@x.io' };
    const oldBug = { ...base, assigneeEmail: 'assignee@X.IO' };
    const out = resolveRecipients(updated, 'a@x.io', [], oldBug);
    expect(out.filter((e) => e.toLowerCase() === 'assignee@x.io')).toHaveLength(1);
  });

  it('ignores a null/absent old assignee and old QA contact', () => {
    const updated = { ...base, assigneeEmail: 'newAssignee@x.io' };
    const out = resolveRecipients(updated, 'a@x.io', [], {
      ...base,
      assigneeEmail: null,
      qaContactEmail: null,
    });
    expect(out).toEqual(['rep@x.io', 'own@x.io', 'newAssignee@x.io', 'cc@x.io']);
  });

  it('excludes EmailPreference opt-outs passed to the resolver', () => {
    const updated = { ...base, assigneeEmail: 'newAssignee@x.io' };
    const oldBug = { ...base, assigneeEmail: 'oldAssignee@x.io' };
    const out = resolveRecipients(updated, 'a@x.io', [], oldBug, [
      'oldAssignee@x.io',
      'cc@x.io',
    ]);
    expect(out).not.toContain('oldAssignee@x.io');
    expect(out).not.toContain('cc@x.io');
    expect(out).toContain('rep@x.io');
  });

  it('keeps existing behavior when no old snapshot or opt-outs are given', () => {
    expect(resolveRecipients(base, 'a@x.io', ['w@x.io'])).toEqual([
      'rep@x.io', 'own@x.io', 'cc@x.io', 'w@x.io',
    ]);
  });

  it('includes old and new component default assignees exactly once on a component move', () => {
    const updated = {
      ...base,
      component: { defaultAssignee: 'new-owner@x.io', ccs: [] },
    };
    const oldBug = {
      ...base,
      component: { defaultAssignee: 'old-owner@x.io', ccs: [] },
    };

    const out = resolveRecipients(updated, 'a@x.io', [], oldBug);

    expect(out).toContain('old-owner@x.io');
    expect(out).toContain('new-owner@x.io');
    expect(out.filter((email) => email.toLowerCase() === 'old-owner@x.io')).toHaveLength(1);
    expect(out.filter((email) => email.toLowerCase() === 'new-owner@x.io')).toHaveLength(1);
  });

  it('deduplicates old and new component CCs case-insensitively on a component move', () => {
    const updated = {
      ...base,
      component: {
        defaultAssignee: 'new-owner@x.io',
        ccs: [{ email: 'Shared@x.io' }, { email: 'new-component-cc@x.io' }],
      },
    };
    const oldBug = {
      ...base,
      component: {
        defaultAssignee: 'old-owner@x.io',
        ccs: [{ email: 'shared@X.IO' }, { email: 'old-component-cc@x.io' }],
      },
    };

    const out = resolveRecipients(updated, 'a@x.io', [], oldBug);

    expect(out).toContain('old-component-cc@x.io');
    expect(out).toContain('new-component-cc@x.io');
    expect(out.filter((email) => email.toLowerCase() === 'shared@x.io')).toHaveLength(1);
  });

  it('does not duplicate component defaults or CCs when the component is unchanged', () => {
    const bug = {
      ...base,
      component: {
        defaultAssignee: 'ComponentOwner@x.io',
        ccs: [{ email: 'ComponentCC@x.io' }],
      },
    };
    const oldBug = {
      ...base,
      component: {
        defaultAssignee: 'componentowner@X.IO',
        ccs: [{ email: 'componentcc@X.IO' }],
      },
    };

    const out = resolveRecipients(bug, 'a@x.io', [], oldBug);

    expect(out.filter((email) => email.toLowerCase() === 'componentowner@x.io')).toHaveLength(1);
    expect(out.filter((email) => email.toLowerCase() === 'componentcc@x.io')).toHaveLength(1);
  });
});
