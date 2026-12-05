/**
 * M1 gate 4, tester B (RED step): bugmail recipient visibility rules around
 * private changes.
 *
 * Contract for the builder:
 *
 * 1. An actor does NOT receive their own bugmail merely because the change
 *    set contains a private change. Ordinary own-change suppression (the
 *    actor is filtered out of the recipients) must stay consistent: private
 *    changes are not a reason to self-mail, not even for an insider actor.
 * 2. A change set mixing public and private items must still reach
 *    non-insiders — they receive the public change lines and the comment,
 *    never the private ones — rather than the whole mail being dropped
 *    because the set is not fully public.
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
  // The default assignee is the reporter, so the bug has exactly one
  // non-actor recipient: no unregistered addresses in the candidate set.
  component: { defaultAssignee: 'reporter@x.io' },
  product: { name: 'P' },
  ccs: [] as { email: string }[],
});

/** A mixed change set: one public line, one private (private attachment) line. */
const mixedChanges = () => [
  { field: 'severity', oldValue: 'major', newValue: 'critical', isPrivate: false },
  { field: 'attachment', oldValue: null, newValue: 'hush-secret.bin', isPrivate: true },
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

describe('actor own-mail suppression with private changes', () => {
  it('does not mail the actor their own change merely because the set contains a private change', async () => {
    // The actor is an INSIDER: they could see the private change, but seeing
    // it is not a reason to receive their own change mail. The reporter is a
    // non-insider who still receives the public line.
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'actor@x.io' },
    ];
    state.insiders = [2];

    await sendBugMail(5, 'actor@x.io', mixedChanges(), 'changed');

    // Only the reporter: the actor is suppressed like any own-change actor,
    // private change or not.
    expect(sentTo()).toEqual(['reporter@x.io']);
  });

  it('keeps own-change suppression consistent when the actor is a non-insider making a private change', async () => {
    // No insider among the candidates: the private line is invisible to
    // everyone, yet the public line still goes to the reporter — and the
    // non-insider actor receives nothing of their own change.
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 3, email: 'actor@x.io' },
    ];
    state.insiders = [];

    await sendBugMail(5, 'actor@x.io', mixedChanges(), 'changed');

    expect(sentTo()).toEqual(['reporter@x.io']);
    expect(textTo('actor@x.io')).toBeUndefined();
  });
});

describe('mixed public/private change sets', () => {
  it('still mails a non-insider the public change and comment instead of dropping the mail', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'actor@x.io' },
    ];
    state.insiders = [2];

    await sendBugMail(5, 'actor@x.io', mixedChanges(), 'COMMENT', 'the public comment');

    // The non-insider reporter receives the mail at all (not dropped because
    // the set is not fully public)…
    expect(sentTo()).toContain('reporter@x.io');
    const text = textTo('reporter@x.io');
    // …with the public change line and the comment…
    expect(text).toContain('critical');
    expect(text).toContain('the public comment');
    // …and without the private change line.
    expect(text).not.toContain('hush-secret.bin');
  });
});
