/**
 * M1 gate 3, tester (RED step): private-only change sets must not produce
 * empty bugmail for non-insiders.
 *
 * Contract for the builder:
 *
 * A change set in which EVERY change is private (e.g. a private attachment's
 * creation/description edits, or private comment markers) contains nothing a
 * non-insider is allowed to see. Mailing such a recipient yields an empty body
 * — "empty bugmail" — which must not be sent at all:
 *
 * - A non-insider recipient (reporter, CC, watcher, …) receives NO message when
 *   every change in the set is private.
 * - The actor who authored the private change receives nothing either when they
 *   are not an insider (they would otherwise get an empty copy of their own
 *   change).
 * - Insiders still receive the message, with the private change lines included.
 * - When no recipient is an insider, no mail is sent at all (fail closed).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendMail = vi.fn(async (_m: unknown) => ({}));
const state = vi.hoisted(() => ({
  bug: null as any,
  users: [] as { id: number; email: string }[],
  insiders: [] as number[],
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
  getPreferencesForUsers: vi.fn(async () => new Set<number>()),
}));
vi.mock('../../src/db', () => {
  const find = (email: string) =>
    state.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  const findById = (id: number) => state.users.find((u) => u.id === id) ?? null;
  return {
    prisma: {
      bug: { findUnique: vi.fn(async () => state.bug) },
      // isInsider(userId): a groupMember row iff the user is in `state.insiders`.
      groupMember: {
        findMany: vi.fn(async () => []),
        findFirst: vi.fn(async ({ where }: any) =>
          state.insiders.includes(where.userId) ? { id: 1 } : null,
        ),
      },
      group: { findMany: vi.fn(async () => []) },
      groupInheritance: { findMany: vi.fn(async () => []) },
      productGroupControl: { findMany: vi.fn(async () => []) },
      // Parameter effects (permission checks) fall back to registry defaults.
      systemParameter: { findUnique: vi.fn(async () => null) },
      user: {
        findUnique: vi.fn(async ({ where }: any) =>
          where.email !== undefined ? find(where.email) : findById(where.id),
        ),
        findMany: vi.fn(async ({ where }: any) =>
          state.users.filter((u) =>
            (where.email.in as string[]).some((e) => e.toLowerCase() === u.email.toLowerCase()),
          ),
        ),
      },
    },
  };
});

import { sendBugMail } from '../../src/notifications/bugmail';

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

/** A private attachment change set: creation plus a description edit, all private. */
const privateChanges = () => [
  {
    field: 'attachment',
    oldValue: null,
    newValue: 'hush-secret.bin',
    isPrivate: true,
  },
  {
    field: 'attachment.description',
    oldValue: null,
    newValue: 'insider-only notes',
    isPrivate: true,
  },
];

const sentTo = () => sendMail.mock.calls.map(([m]) => (m as { to: string }).to).sort();
const textTo = (to: string) =>
  (sendMail.mock.calls.find(([m]) => (m as { to: string }).to === to)?.[0] as { text: string })
    ?.text;

beforeEach(() => {
  sendMail.mockClear();
  state.bug = baseBug();
  state.users = [];
  state.insiders = [];
  state.watchers = [];
});

describe('private-only change sets: no empty bugmail to non-insiders', () => {
  it('sends no message to a non-insider recipient when every change is private', async () => {
    // Reporter (non-insider) and default assignee (insider); the actor is a
    // registered non-insider as well.
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
      { id: 3, email: 'actor@x.io' },
    ];
    state.insiders = [2];

    await sendBugMail(5, 'actor@x.io', privateChanges(), 'changed');

    expect(sentTo()).toEqual(['assignee@x.io']);
  });

  it('does not send the non-insider actor an empty copy of their own private change', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 3, email: 'actor@x.io' },
    ];
    state.insiders = [];

    await sendBugMail(5, 'actor@x.io', privateChanges(), 'changed');

    expect(sentTo()).toEqual([]);
  });

  it('sends no mail at all when no recipient is an insider (fail closed)', async () => {
    state.users = [{ id: 1, email: 'reporter@x.io' }];

    await sendBugMail(5, 'actor@x.io', privateChanges(), 'changed');

    expect(sendMail).not.toHaveBeenCalled();
  });
});

describe('private-only change sets: insiders still receive the mail', () => {
  it('mails an insider with the private change lines included', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];
    state.insiders = [2];

    await sendBugMail(5, 'actor@x.io', privateChanges(), 'changed');

    expect(sentTo()).toEqual(['assignee@x.io']);
    expect(textTo('assignee@x.io')).toContain('hush-secret.bin');
    expect(textTo('assignee@x.io')).toContain('insider-only notes');
  });

  it('mails an insider on COMMENT events whose change set is entirely private', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];
    state.insiders = [2];

    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'comment_tag', oldValue: null, newValue: 'insider-only', isPrivate: true }],
      'COMMENT',
      'insider discussion',
    );

    expect(sentTo()).toEqual(['assignee@x.io']);
    expect(textTo('assignee@x.io')).toContain('insider discussion');
  });
});
