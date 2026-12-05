/** pv3 M5 / task 83 (RED): Bugzilla 5.2 bugmail headers and threading. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendMail = vi.fn(async (_message: unknown) => ({}));
const state = vi.hoisted(() => ({
  bug: null as any,
  users: [] as { id: number; email: string; locale?: string }[],
  watchers: [] as string[],
  globalWatchers: '',
}));

vi.mock('../../src/notifications/transport', () => ({
  getTransport: () => ({ sendMail }),
}));
vi.mock('../../src/repositories/watchUserRepository', () => ({
  getWatchers: vi.fn(async () => state.watchers),
}));
vi.mock('../../src/repositories/componentWatchRepository', () => ({
  getComponentWatchers: vi.fn(async () => []),
}));
vi.mock('../../src/repositories/emailPreferenceRepository', () => ({
  getPreferencesForUsers: vi.fn(async () => new Set<number>()),
}));
vi.mock('../../src/repositories/systemParameterRepository', () => ({
  getSystemParameter: vi.fn(async (name: string) => {
    if (name === 'globalwatchers') return state.globalWatchers;
    if (name === 'urlbase') return 'https://bugs.example.test/';
    if (name === 'useclassification' || name === 'usetargetmilestone') return '1';
    return null;
  }),
  getSystemParameterValue: vi.fn(async (name: string) => {
    if (name === 'useclassification' || name === 'usetargetmilestone') return '1';
    return null;
  }),
}));
vi.mock('../../src/db', () => {
  const find = (email: string) =>
    state.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
  return {
    prisma: {
      bug: { findUnique: vi.fn(async () => state.bug) },
      groupMember: { findMany: vi.fn(async () => []), findFirst: vi.fn(async () => null) },
      group: { findMany: vi.fn(async () => []) },
      groupInheritance: { findMany: vi.fn(async () => []) },
      productGroupControl: { findMany: vi.fn(async () => []) },
      systemParameter: { findUnique: vi.fn(async () => null) },
      user: {
        findUnique: vi.fn(async ({ where }: any) =>
          where.email !== undefined
            ? find(where.email)
            : (state.users.find((user) => user.id === where.id) ?? null),
        ),
        findMany: vi.fn(async ({ where }: any) =>
          state.users.filter((user) =>
            (where.email.in as string[]).some(
              (email) => email.toLowerCase() === user.email.toLowerCase(),
            ),
          ),
        ),
      },
    },
  };
});

import { sendBugMail } from '../../src/notifications/bugmail';

// Production shapes: the classification is the product's Classification row,
// keywords are BugKeyword join rows with a keyword relation, and flags are Flag
// rows with a flagType relation (attachmentId null = a bug-level flag).
const baseBug = () => ({
  id: 5,
  productId: 1,
  summary: 'Summary',
  product: { name: 'Product', classification: { name: 'Class' } },
  component: { name: 'Component', defaultAssignee: 'assignee@x.io' },
  version: '2.0',
  keywords: [{ keyword: { name: 'alpha' } }, { keyword: { name: 'beta' } }],
  severity: 'critical',
  status: 'CONFIRMED',
  resolution: '',
  priority: 'P1',
  targetMilestone: 'M1',
  reporterEmail: 'reporter@x.io',
  assigneeEmail: 'assignee@x.io',
  qaContactEmail: 'qa@x.io',
  ccs: [] as { email: string }[],
  flags: [{ flagType: { name: 'review' }, status: '+', attachmentId: null }],
  groups: [],
});

const messageTo = (to: string) =>
  sendMail.mock.calls.find(([message]) => (message as { to: string }).to === to)?.[0] as any;
const header = (message: any, name: string) => {
  const key = Object.keys(message?.headers ?? {}).find(
    (candidate) => candidate.toLowerCase() === name.toLowerCase(),
  );
  return key ? message.headers[key] : undefined;
};

beforeEach(() => {
  sendMail.mockClear();
  state.bug = baseBug();
  state.users = [
    { id: 1, email: 'assignee@x.io' },
    { id: 2, email: 'reporter@x.io' },
    { id: 3, email: 'qa@x.io' },
    { id: 4, email: 'actor@x.io' },
  ];
  state.watchers = [];
  state.globalWatchers = '';
});

describe('X-Bugzilla headers', () => {
  it('includes the common 5.2 bug metadata and actor headers', async () => {
    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'priority', oldValue: 'P2', newValue: 'P1' }],
      'FIELD_CHANGE',
    );

    const message = messageTo('assignee@x.io');
    expect(
      Object.fromEntries(
        [
          'X-Bugzilla-Classification',
          'X-Bugzilla-Product',
          'X-Bugzilla-Component',
          'X-Bugzilla-Version',
          'X-Bugzilla-Keywords',
          'X-Bugzilla-Severity',
          'X-Bugzilla-ID',
          'X-Bugzilla-Who',
          'X-Bugzilla-Status',
          'X-Bugzilla-Resolution',
          'X-Bugzilla-Priority',
          'X-Bugzilla-Assigned-To',
          'X-Bugzilla-Target-Milestone',
          'X-Bugzilla-Flags',
          'X-Bugzilla-URL',
          'Auto-Submitted',
        ].map((name) => [name, header(message, name)]),
      ),
    ).toEqual({
      'X-Bugzilla-Classification': 'Class',
      'X-Bugzilla-Product': 'Product',
      'X-Bugzilla-Component': 'Component',
      'X-Bugzilla-Version': '2.0',
      'X-Bugzilla-Keywords': 'alpha, beta',
      'X-Bugzilla-Severity': 'critical',
      'X-Bugzilla-ID': '5',
      'X-Bugzilla-Who': 'actor@x.io',
      'X-Bugzilla-Status': 'CONFIRMED',
      'X-Bugzilla-Resolution': '',
      'X-Bugzilla-Priority': 'P1',
      'X-Bugzilla-Assigned-To': 'assignee@x.io',
      'X-Bugzilla-Target-Milestone': 'M1',
      'X-Bugzilla-Flags': ' review+',
      'X-Bugzilla-URL': 'https://bugs.example.test/',
      'Auto-Submitted': 'auto-generated',
    });
  });

  it('lists only bug-level flags, so flags set on attachments never leak', async () => {
    // The attachment flag would expose the existence (and status) of a
    // private attachment to recipients who cannot see the attachment.
    state.bug = {
      ...baseBug(),
      flags: [
        { flagType: { name: 'approved' }, status: '+', attachmentId: null },
        { flagType: { name: 'review' }, status: '?', attachmentId: 9 },
      ],
    };

    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'priority', oldValue: 'P2', newValue: 'P1' }],
      'FIELD_CHANGE',
    );

    expect(header(messageTo('assignee@x.io'), 'X-Bugzilla-Flags')).toBe(' approved+');
  });

  it('reports direct reasons per recipient and no watch reason for direct mail', async () => {
    await sendBugMail(5, 'actor@x.io', [], 'COMMENT', 'hello');

    expect(header(messageTo('assignee@x.io'), 'X-Bugzilla-Reason')).toBe('AssignedTo');
    expect(header(messageTo('reporter@x.io'), 'X-Bugzilla-Reason')).toBe('Reporter');
    expect(header(messageTo('qa@x.io'), 'X-Bugzilla-Reason')).toBe('QAcontact');
    expect(header(messageTo('assignee@x.io'), 'X-Bugzilla-Watch-Reason')).toBe('None');
  });

  it('lists CC and global-watcher reasons using the 5.2 labels', async () => {
    state.bug = { ...baseBug(), ccs: [{ email: 'cc@x.io' }] };
    state.users.push({ id: 5, email: 'cc@x.io' }, { id: 6, email: 'global@x.io' });
    state.globalWatchers = 'global@x.io';

    await sendBugMail(5, 'actor@x.io', [], 'COMMENT', 'hello');

    expect(header(messageTo('cc@x.io'), 'X-Bugzilla-Reason')).toBe('CC');
    expect(header(messageTo('global@x.io'), 'X-Bugzilla-Reason')).toBe('GlobalWatcher');
  });

  it('marks ordinary updates changed and lists only recipient-visible changed fields', async () => {
    await sendBugMail(
      5,
      'actor@x.io',
      [
        { field: 'priority', oldValue: 'P2', newValue: 'P1' },
        { field: 'bug_status', oldValue: 'NEW', newValue: 'CONFIRMED' },
      ],
      'FIELD_CHANGE',
    );

    const message = messageTo('assignee@x.io');
    expect(header(message, 'X-Bugzilla-Type')).toBe('changed');
    expect(header(message, 'X-Bugzilla-Changed-Fields')).toBe('priority bug_status');
  });

  it('marks bug-creation mail new', async () => {
    await sendBugMail(5, 'actor@x.io', [], 10 as any);

    expect(header(messageTo('assignee@x.io'), 'X-Bugzilla-Type')).toBe('new');
  });
});

describe('per-recipient threading headers', () => {
  it('uses the stable bug/user/site root as Message-ID for new bugmail', async () => {
    await sendBugMail(5, 'actor@x.io', [], 10 as any);

    const message = messageTo('assignee@x.io');
    expect(header(message, 'Message-ID')).toBe('<bug-5-1@https.bugs.example.test/>');
    expect(header(message, 'In-Reply-To')).toBeUndefined();
    expect(header(message, 'References')).toBeUndefined();
  });

  it('threads changed mail to the same stable root with a distinct Message-ID', async () => {
    await sendBugMail(5, 'actor@x.io', [], 'COMMENT', 'first');

    const message = messageTo('assignee@x.io');
    const root = '<bug-5-1@https.bugs.example.test/>';
    expect(header(message, 'Message-ID')).toMatch(/^<bug-5-1-.+@https\.bugs\.example\.test\/>$/);
    expect(header(message, 'Message-ID')).not.toBe(root);
    expect(header(message, 'In-Reply-To')).toBe(root);
    expect(header(message, 'References')).toBe(root);
  });

  it('keeps thread roots stable across sends and isolates recipients by user id', async () => {
    await sendBugMail(5, 'actor@x.io', [], 'COMMENT', 'first');
    const firstAssigneeRoot = header(messageTo('assignee@x.io'), 'In-Reply-To');
    const firstReporterRoot = header(messageTo('reporter@x.io'), 'In-Reply-To');

    sendMail.mockClear();
    await sendBugMail(5, 'actor@x.io', [], 'COMMENT', 'second');

    expect(header(messageTo('assignee@x.io'), 'In-Reply-To')).toBe(firstAssigneeRoot);
    expect(header(messageTo('reporter@x.io'), 'In-Reply-To')).toBe(firstReporterRoot);
    expect(firstAssigneeRoot).not.toBe(firstReporterRoot);
  });
});
