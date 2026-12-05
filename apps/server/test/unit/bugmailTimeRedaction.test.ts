/**
 * M3 gate (RED): bugmail time redaction.
 *
 * Time-tracking change lines (estimatedTime/remainingTime/workTime and the
 * snake_case names an import may keep verbatim) reach a bugmail recipient only
 * when the recipient is a member of the `timetrackinggroup` group (strict
 * membership; an unresolvable group or non-member redacts). Private-change
 * filtering and own-change suppression are unchanged. A change set that
 * redacts to nothing for a recipient (and has no comment) must not produce an
 * empty bugmail.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendMail = vi.fn(async (_m: unknown) => ({}));
const state = vi.hoisted(() => ({
  bug: null as any,
  users: [] as { id: number; email: string }[],
  timeMembers: [] as number[],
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
      // Strict timetrackinggroup membership: the stored parameter names the
      // 'timers' group (id 77); state.timeMembers holds its direct members.
      groupMember: {
        findMany: vi.fn(async ({ where }: any) =>
          state.timeMembers.includes(where.userId) ? [{ groupId: 77 }] : [],
        ),
      },
      group: {
        findUnique: vi.fn(async ({ where }: any) => (where.name === 'timers' ? { id: 77 } : null)),
        findMany: vi.fn(async () => []),
      },
      groupInheritance: { findMany: vi.fn(async () => []) },
      productGroupControl: { findMany: vi.fn(async () => []) },
      systemParameter: {
        findUnique: vi.fn(async ({ where }: any) =>
          where.name === 'timetrackinggroup'
            ? { name: 'timetrackinggroup', value: 'timers' }
            : null,
        ),
      },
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
  reporterEmail: 'plain@x.io',
  productId: 1,
  groups: [] as { group: { id: number } }[],
  // The default assignee matches the reporter, so the recipients are the
  // reporter (non-member) and the CC (member), minus the actor.
  component: { defaultAssignee: 'plain@x.io' },
  product: { name: 'P' },
  ccs: [{ email: 'timer@x.io' }],
});

const change = (field: string, oldValue: string | null, newValue: string | null) => ({
  field,
  oldValue,
  newValue,
});

const sentTo = () => sendMail.mock.calls.map(([m]) => (m as { to: string }).to).sort();
const textTo = (to: string) =>
  (sendMail.mock.calls.find(([m]) => (m as { to: string }).to === to)?.[0] as { text: string })
    ?.text;

beforeEach(() => {
  sendMail.mockClear();
  state.bug = baseBug();
  state.users = [
    { id: 1, email: 'plain@x.io' },
    { id: 2, email: 'timer@x.io' },
    { id: 3, email: 'actor@x.io' },
  ];
  state.timeMembers = [2];
  state.watchers = [];
});

describe('bugmail time redaction', () => {
  it('mails time change lines only to timetrackinggroup members', async () => {
    await sendBugMail(
      5,
      'actor@x.io',
      [change('estimatedTime', '10.25', '9.00'), change('severity', 'major', 'critical')],
      'FIELD_CHANGE',
    );

    expect(sentTo()).toEqual(['plain@x.io', 'timer@x.io']);
    const plain = textTo('plain@x.io');
    expect(plain).not.toContain('9.00');
    expect(plain).not.toContain('10.25');
    expect(plain).toContain('critical');
    const timer = textTo('timer@x.io');
    expect(timer).toContain('10.25');
    expect(timer).toContain('9.00');
    expect(timer).toContain('critical');
  });

  it.each([
    ['remainingTime', '4.50', '2.00'],
    ['workTime', null, '1.50'],
    ['estimated_time', '7.25', '6.00'],
    ['remaining_time', '3.00', '1.25'],
    ['work_time', null, '0.75'],
  ])('redacts the %s line for a non-member recipient', async (field, oldValue, newValue) => {
    await sendBugMail(
      5,
      'actor@x.io',
      [change(field, oldValue, newValue), change('priority', 'P3', 'P1')],
      'FIELD_CHANGE',
    );

    const plain = textTo('plain@x.io');
    expect(plain).toContain('P1');
    expect(plain).not.toContain(String(newValue));
    expect(textTo('timer@x.io')).toContain(String(newValue));
  });

  it('sends no empty mail to a non-member when every change is a redacted time line', async () => {
    await sendBugMail(5, 'actor@x.io', [change('estimatedTime', '10.25', '9.00')], 'FIELD_CHANGE');

    expect(sentTo()).toEqual(['timer@x.io']);
  });
});
