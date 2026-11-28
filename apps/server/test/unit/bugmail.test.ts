import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendMail = vi.fn(async (_m: unknown) => ({}));
const state = vi.hoisted(() => ({
  bug: null as any,
  users: [] as { id: number; email: string }[],
  prefs: {} as Record<number, Partial<Record<string, boolean>>>,
  watchers: [] as string[],
}));

vi.mock('../../src/notifications/transport', () => ({ getTransport: () => ({ sendMail }) }));
vi.mock('../../src/repositories/watchUserRepository', () => ({
  getWatchers: vi.fn(async () => state.watchers),
}));
vi.mock('../../src/repositories/componentWatchRepository', () => ({
  getComponentWatchers: vi.fn(async () => []),
}));
vi.mock('../../src/repositories/emailPreferenceRepository', () => ({
  getPreferencesForUsers: vi.fn(
    async (userIds: number[], events: number | readonly number[], relationship: number) => {
      const list = Array.isArray(events) ? events : [events];
      // The repository suppresses a user only when EVERY listed event is
      // disabled for them (Bugzilla 5.2 wants_mail: any enabled event mails).
      return new Set(
        userIds.filter((id) =>
          list.every((event) => state.prefs[id]?.[`${relationship}:${event}`] === false),
        ),
      );
    },
  ),
}));
vi.mock('../../src/db', () => {
  const find = (email: string) =>
    state.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  const findById = (id: number) => state.users.find((u) => u.id === id) ?? null;
  return {
    prisma: {
      bug: { findUnique: vi.fn(async () => state.bug) },
      groupMember: { findMany: vi.fn(async () => []) },
      group: { findMany: vi.fn(async () => []) },
      groupInheritance: { findMany: vi.fn(async () => []) },
      productGroupControl: { findMany: vi.fn(async () => []) },
      // Parameter effects (permission checks) fall back to registry defaults.
      systemParameter: { findUnique: vi.fn(async () => null) },
      user: {
        findUnique: vi.fn(async ({ where }: any) =>
          where.email !== undefined ? find(where.email) : findById(where.id)),
        findFirst: vi.fn(async ({ where }: any) => find(where.email)),
        findMany: vi.fn(async ({ where }: any) =>
          state.users.filter((u) =>
            (where.email.in as string[]).some((e) => e.toLowerCase() === u.email.toLowerCase()),
          ),
        ),
      },
    },
  };
});

import { resolveRecipients, sendBugMail } from '../../src/notifications/bugmail';

const baseBug = () => ({
  id: 5,
  summary: 'Summary',
  reporterEmail: 'reporter@x.io',
  productId: 1,
  groups: [] as { group: { id: number } }[],
  component: { defaultAssignee: 'assignee@x.io' },
  product: { name: 'P' },
  ccs: [] as { email: string }[],
});

const change = (field: string, oldValue: string | null, newValue: string | null) => ({
  id: 1,
  bugId: 5,
  actorEmail: 'actor@x.io',
  field,
  oldValue,
  newValue,
  createdAt: new Date(),
});

const sentTo = () => sendMail.mock.calls.map(([m]) => (m as { to: string }).to).sort();

beforeEach(() => {
  sendMail.mockClear();
  state.bug = baseBug();
  state.users = [];
  state.prefs = {};
  state.watchers = [];
});

describe('resolveRecipients', () => {
  it('includes the reporter, default assignee, CCs and actor watchers', () => {
    const bug = { ...baseBug(), ccs: [{ email: 'cc@x.io' }] };

    const r = resolveRecipients(bug, 'actor@x.io', ['watcher@x.io']);

    expect([...r].sort()).toEqual(['assignee@x.io', 'cc@x.io', 'reporter@x.io', 'watcher@x.io']);
  });

  it('de-duplicates case-insensitively', () => {
    const bug = { ...baseBug(), ccs: [{ email: 'REPORTER@x.io' }, { email: 'cc@x.io' }] };

    const r = resolveRecipients(bug, 'actor@x.io', ['CC@X.IO']);

    expect(r.map((e) => e.toLowerCase()).sort()).toEqual(['assignee@x.io', 'cc@x.io', 'reporter@x.io']);
  });
});

describe('sendBugMail filtering', () => {
  it('does not mail the actor, compared case-insensitively', async () => {
    state.bug = { ...baseBug(), reporterEmail: 'Actor@X.io' };
    state.users = [{ id: 2, email: 'assignee@x.io' }];

    await sendBugMail(5, 'actor@x.io', [change('status', 'A', 'B')], 'FIELD_CHANGE');

    expect(sentTo()).toEqual(['assignee@x.io']);
  });

  it('skips a user who disabled the event', async () => {
    // The reporter (relationship 2) disabled the PROJ_MANAGEMENT (5) cell that a
    // status change maps to: `relationship:event`.
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];
    state.prefs = { 1: { '2:5': false } };

    await sendBugMail(5, 'actor@x.io', [change('status', 'A', 'B')], 'FIELD_CHANGE');

    expect(sentTo()).toEqual(['assignee@x.io']);
  });

  it('keeps a user who disabled a different event', async () => {
    // The reporter disabled the COMMENT cell (`2:2`), not the status-change cell.
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];
    state.prefs = { 1: { '2:2': false } };

    await sendBugMail(5, 'actor@x.io', [change('status', 'A', 'B')], 'FIELD_CHANGE');

    expect(sentTo()).toEqual(['assignee@x.io', 'reporter@x.io']);
  });

  it('mails a user when ANY changed field maps to an enabled event, not just the first', async () => {
    // The reporter disabled PROJ_MANAGEMENT (`2:5`, the first change's event)
    // but kept OPENED_CLOSED (`2:6`, the second change's event).
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];
    state.prefs = { 1: { '2:5': false } };

    await sendBugMail(
      5,
      'actor@x.io',
      [change('status', 'A', 'B'), change('resolution', null, 'FIXED')],
      'FIELD_CHANGE',
    );

    expect(sentTo()).toEqual(['assignee@x.io', 'reporter@x.io']);
  });

  it('suppresses a user only when EVERY changed field maps to a disabled event', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];
    state.prefs = { 1: { '2:5': false, '2:6': false } };

    await sendBugMail(
      5,
      'actor@x.io',
      [change('status', 'A', 'B'), change('resolution', null, 'FIXED')],
      'FIELD_CHANGE',
    );

    expect(sentTo()).toEqual(['assignee@x.io']);
  });

  it('keeps a user with no preference row', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];

    await sendBugMail(5, 'actor@x.io', [change('status', 'A', 'B')], 'FIELD_CHANGE');

    expect(sentTo()).toEqual(['assignee@x.io', 'reporter@x.io']);
  });

  it('suppresses an unregistered (unknown) recipient', async () => {
    await sendBugMail(5, 'actor@x.io', [change('status', 'A', 'B')], 'FIELD_CHANGE');

    expect(sentTo()).toEqual([]);
  });

  it("includes the actor's watchers when the actor is a user", async () => {
    state.users = [
      { id: 9, email: 'actor@x.io' },
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
      { id: 3, email: 'watcher@x.io' },
    ];
    state.watchers = ['watcher@x.io'];

    await sendBugMail(5, 'actor@x.io', [change('status', 'A', 'B')], 'FIELD_CHANGE');

    expect(sentTo()).toEqual(['assignee@x.io', 'reporter@x.io', 'watcher@x.io']);
  });

  it('skips watchers when the actor has no User row', async () => {
    state.watchers = ['watcher@x.io'];

    await sendBugMail(5, 'actor@x.io', [change('status', 'A', 'B')], 'FIELD_CHANGE');

    expect(sentTo()).not.toContain('watcher@x.io');
  });
});

describe('sendBugMail composition', () => {
  it('uses "(changed)" in the subject for FIELD_CHANGE', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];

    await sendBugMail(5, 'actor@x.io', [change('status', 'A', 'B')], 'FIELD_CHANGE');

    expect(sendMail.mock.calls[0][0]).toMatchObject({ subject: '[Bug 5] Summary (changed)' });
  });

  it('uses "(comment)" in the subject for COMMENT', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];

    await sendBugMail(5, 'actor@x.io', [], 'COMMENT', 'hi');

    expect(sendMail.mock.calls[0][0]).toMatchObject({ subject: '[Bug 5] Summary (comment)' });
  });

  it('writes one "Field: old → new" line per activity row', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];

    await sendBugMail(
      5,
      'actor@x.io',
      [change('status', 'NEW', 'CONFIRMED'), change('severity', 'minor', 'major')],
      'FIELD_CHANGE',
    );

    const { text } = sendMail.mock.calls[0][0] as { text: string };
    expect(text).toContain('status: NEW → CONFIRMED');
    expect(text).toContain('severity: minor → major');
  });

  it('renders a null value as an empty string', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];

    await sendBugMail(5, 'actor@x.io', [change('resolution', null, 'FIXED')], 'FIELD_CHANGE');

    const { text } = sendMail.mock.calls[0][0] as { text: string };
    expect(text).toContain('resolution:  → FIXED');
    expect(text).not.toContain('null');
  });

  it('includes the comment text in a COMMENT body', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];

    await sendBugMail(5, 'actor@x.io', [], 'COMMENT', 'please retest');

    expect((sendMail.mock.calls[0][0] as { text: string }).text).toContain('please retest');
  });

  it('sends one message per recipient with a single "to"', async () => {
    state.bug = { ...baseBug(), ccs: [{ email: 'cc@x.io' }] };
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
      { id: 3, email: 'cc@x.io' },
    ];

    await sendBugMail(5, 'actor@x.io', [change('status', 'A', 'B')], 'FIELD_CHANGE');

    expect(sendMail).toHaveBeenCalledTimes(3);
    expect(sentTo()).toEqual(['assignee@x.io', 'cc@x.io', 'reporter@x.io']);
  });

  it('does not send when there are no recipients', async () => {
    state.bug = { ...baseBug(), reporterEmail: 'actor@x.io', component: { defaultAssignee: 'actor@x.io' } };

    await sendBugMail(5, 'actor@x.io', [change('status', 'A', 'B')], 'FIELD_CHANGE');

    expect(sendMail).not.toHaveBeenCalled();
  });
});
