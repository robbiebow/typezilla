import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sendMail = vi.fn(async (_message: unknown) => ({}));
const state = vi.hoisted(() => ({
  bugs: new Map<number, any>(),
  users: [] as { id: number; email: string; disabledText?: string; locale?: string }[],
  delivery: {} as Record<number, 'immediate' | 'digest'>,
  emailFormat: {} as Record<number, string>,
  insiders: new Set<number>(),
  // timetrackinggroup parameter set + direct members of its 'timers' group (id 77).
  timeGroup: false,
  timeMembers: [] as number[],
  // In-memory stand-in for the durable PendingDigestEntry table.
  digestRows: [] as {
    id: number;
    userId: number;
    entry: any;
    claimToken: string | null;
    claimedAt: Date | null;
    deliveredAt: Date | null;
  }[],
  digestSeq: 0,
}));

vi.mock('../../src/notifications/transport', () => ({
  getTransport: () => ({ sendMail }),
}));
vi.mock('../../src/repositories/watchUserRepository', () => ({
  getWatchers: vi.fn(async () => []),
}));
vi.mock('../../src/repositories/componentWatchRepository', () => ({
  getComponentWatchers: vi.fn(async () => []),
}));
vi.mock('../../src/repositories/emailPreferenceRepository', () => ({
  getPreferencesForUsers: vi.fn(async () => new Set<number>()),
}));
vi.mock('../../src/repositories/systemParameterRepository', () => ({
  getSystemParameter: vi.fn(async () => null),
  // Registry-backed getter: '' mimics an unset text parameter (registry default);
  // the timetrackinggroup names its 'timers' group (id 77) while state.timeGroup.
  getSystemParameterValue: vi.fn(async (name: string) =>
    name === 'timetrackinggroup' && state.timeGroup ? 'timers' : '',
  ),
}));
vi.mock('../../src/repositories/userPreferenceRepository', () => ({
  getUserPreference: vi.fn(async (userId: number, name: string) => ({
    value:
      name === 'bugmail_delivery'
        ? (state.delivery[userId] ?? 'immediate')
        : name === 'email_format'
          ? (state.emailFormat[userId] ?? 'text_only')
          : 'UTC',
  })),
}));
vi.mock('../../src/db', () => {
  const find = (email: string) =>
    state.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
  // Matches the where shapes bugmail.ts issues: a per-user claimable claim
  // (deliveredAt null + OR on claimedAt) or a claimToken-scoped update.
  const digestWhere = (where: any, row: (typeof state.digestRows)[number]) => {
    if (where.userId !== undefined && row.userId !== where.userId) return false;
    if (where.claimToken !== undefined && row.claimToken !== where.claimToken) return false;
    if (where.deliveredAt !== undefined && row.deliveredAt !== where.deliveredAt) return false;
    if (where.OR) {
      const claimedOk =
        row.claimedAt === null ||
        where.OR.some(
          (o: any) => o.claimedAt?.lt && row.claimedAt !== null && row.claimedAt < o.claimedAt.lt,
        );
      if (!claimedOk) return false;
    }
    return true;
  };
  return {
    prisma: {
      pendingDigestEntry: {
        create: vi.fn(async ({ data }: any) => {
          const row = {
            id: ++state.digestSeq,
            userId: data.userId,
            entry: data.entry,
            claimToken: null,
            claimedAt: null,
            deliveredAt: null,
          };
          state.digestRows.push(row);
          return row;
        }),
        groupBy: vi.fn(async () =>
          [
            ...new Set(state.digestRows.filter((r) => r.deliveredAt === null).map((r) => r.userId)),
          ].map((userId) => ({ userId })),
        ),
        updateMany: vi.fn(async ({ where, data }: any) => {
          let count = 0;
          for (const row of state.digestRows) {
            if (!digestWhere(where, row)) continue;
            Object.assign(row, data);
            count++;
          }
          return { count };
        }),
        findMany: vi.fn(async ({ where }: any) =>
          state.digestRows.filter((row) => digestWhere(where, row)),
        ),
      },
      bug: {
        findUnique: vi.fn(
          async ({ where }: { where: { id: number } }) => state.bugs.get(where.id) ?? null,
        ),
      },
      groupMember: {
        // Timetrackinggroup membership (direct memberships only in this mock).
        findMany: vi.fn(async ({ where }: any) =>
          state.timeMembers.includes(where.userId) ? [{ groupId: 77 }] : [],
        ),
        findFirst: vi.fn(async ({ where }: any) =>
          state.insiders.has(where.userId) ? { id: 1, userId: where.userId } : null,
        ),
      },
      group: {
        findUnique: vi.fn(async ({ where }: any) => (where.name === 'timers' ? { id: 77 } : null)),
        findMany: vi.fn(async () => []),
      },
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

import * as bugmail from '../../src/notifications/bugmail';
import { getUserPreference } from '../../src/repositories/userPreferenceRepository';

const { sendBugMail } = bugmail;
const digestApi = bugmail as typeof bugmail & {
  flushBugDigests?: () => Promise<void>;
};
const getUserPreferenceMock = vi.mocked(getUserPreference);

const actor = 'actor@x.io';
const digestUser = 'digest@x.io';
const immediateUser = 'immediate@x.io';
const secondDigestUser = 'second-digest@x.io';
const htmlUser = 'html@x.io';

function arrangeBug(id: number, summary = `Bug ${id}`) {
  state.bugs.set(id, {
    id,
    summary,
    reporterEmail: digestUser,
    productId: 1,
    component: { name: 'Component', defaultAssignee: actor },
    product: { name: 'Product' },
    ccs: [],
    groups: [],
  });
}

function change(field: string, newValue: string, createdAt: Date) {
  return { field, oldValue: 'old', newValue, createdAt };
}

const messagesTo = (email: string) =>
  sendMail.mock.calls
    .map(
      ([message]) =>
        message as {
          to: string;
          text: string;
          subject?: string;
          html?: string;
          headers?: Record<string, string>;
        },
    )
    .filter((message) => message.to.toLowerCase() === email.toLowerCase());

async function flushDigests() {
  await digestApi.flushBugDigests!();
}

beforeEach(() => {
  sendMail.mockClear();
  getUserPreferenceMock.mockClear();
  state.bugs = new Map();
  state.users = [
    { id: 1, email: digestUser },
    { id: 2, email: immediateUser },
    { id: 3, email: actor },
    { id: 4, email: htmlUser, locale: 'no' },
  ];
  state.delivery = { 1: 'digest', 2: 'immediate' };
  state.emailFormat = {};
  state.insiders = new Set();
  state.timeGroup = false;
  state.timeMembers = [];
  state.digestRows.length = 0;
  state.digestSeq = 0;
});

afterEach(async () => {
  // Do not let a failed test leave queued mail for the next specification.
  if (digestApi.flushBugDigests) await digestApi.flushBugDigests();
  sendMail.mockReset();
  sendMail.mockImplementation(async (_message: unknown) => ({}));
});

describe('per-user bugmail digest delivery', () => {
  it('exposes flushBugDigests to release queued per-user digests', () => {
    expect(digestApi.flushBugDigests).toBeTypeOf('function');
  });

  it('buffers a digest recipient while preserving immediate delivery for other recipients', async () => {
    arrangeBug(1);
    state.bugs.get(1).ccs = [{ email: immediateUser }];

    await sendBugMail(
      1,
      actor,
      [change('summary', 'new-summary', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );

    expect(messagesTo(immediateUser)).toHaveLength(1);
    expect(messagesTo(digestUser)).toHaveLength(0);
  });

  it('flushes multiple bug changes as one mail ordered by activity time', async () => {
    arrangeBug(1, 'Later bug');
    arrangeBug(2, 'Earlier bug');

    await sendBugMail(
      1,
      actor,
      [change('summary', 'later-change', new Date('2026-01-01T11:00:00Z'))],
      'FIELD_CHANGE',
    );
    await sendBugMail(
      2,
      actor,
      [change('severity', 'earlier-change', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    await flushDigests();

    const messages = messagesTo(digestUser);
    expect(messages).toHaveLength(1);
    expect(messages[0].text).toContain('Later bug');
    expect(messages[0].text).toContain('Earlier bug');
    expect(messages[0].text.indexOf('earlier-change')).toBeLessThan(
      messages[0].text.indexOf('later-change'),
    );
  });

  it('applies per-recipient change visibility before adding an entry to the digest', async () => {
    arrangeBug(1);

    await sendBugMail(
      1,
      actor,
      [
        { field: 'summary', oldValue: 'old', newValue: 'public-change', isPrivate: false },
        { field: 'attachment', oldValue: null, newValue: 'secret-name', isPrivate: true },
      ],
      'FIELD_CHANGE',
    );
    await flushDigests();

    const messages = messagesTo(digestUser);
    expect(messages).toHaveLength(1);
    expect(messages[0].text).toContain('public-change');
    expect(messages[0].text).not.toContain('secret-name');
  });

  it('does not duplicate a digest recipient who holds several roles across the batch', async () => {
    arrangeBug(1);
    arrangeBug(2);
    state.bugs.get(1).ccs = [{ email: digestUser }];
    state.bugs.get(2).component.defaultAssignee = digestUser;

    await sendBugMail(
      1,
      actor,
      [change('summary', 'first', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    await sendBugMail(
      2,
      actor,
      [change('summary', 'second', new Date('2026-01-01T11:00:00Z'))],
      'FIELD_CHANGE',
    );
    await flushDigests();

    expect(messagesTo(digestUser)).toHaveLength(1);
  });

  it.each([100, 101])(
    'sends flag event %s immediately instead of digesting it',
    async (eventType) => {
      arrangeBug(1);

      await sendBugMail(1, actor, [], eventType);

      expect(getUserPreferenceMock).toHaveBeenCalledWith(1, 'bugmail_delivery');
      expect(messagesTo(digestUser)).toHaveLength(1);
      await flushDigests();
      expect(messagesTo(digestUser)).toHaveLength(1);
    },
  );
});

describe('flush failure isolation', () => {
  it('still sends the second user when the first user send fails, requeueing the failed entries', async () => {
    state.users.push({ id: 5, email: secondDigestUser });
    state.delivery[5] = 'digest';
    arrangeBug(1);
    state.bugs.get(1).ccs = [{ email: secondDigestUser }];

    await sendBugMail(
      1,
      actor,
      [change('summary', 'shared-change', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    expect(sendMail).not.toHaveBeenCalled();

    // A failed send must not count as delivered; track successes only.
    const delivered: string[] = [];
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    sendMail.mockImplementation(async (message: any) => {
      if (message.to.toLowerCase() === digestUser) throw new Error('smtp down');
      delivered.push(message.to);
      return {};
    });

    await flushDigests(); // a per-user send failure must not escape the flush

    expect(delivered).toHaveLength(1);
    expect(delivered[0].toLowerCase()).toBe(secondDigestUser);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();

    // The failed user's entries are requeued: the next flush redelivers only to them.
    delivered.length = 0;
    sendMail.mockImplementation(async (message: any) => {
      delivered.push(message.to);
      return {};
    });
    await flushDigests();

    expect(delivered).toHaveLength(1);
    expect(delivered[0].toLowerCase()).toBe(digestUser);
  });
});

describe('flush-time visibility re-checks', () => {
  it('drops an entry whose bug became group-restricted before flush (no summary or change leak)', async () => {
    arrangeBug(1);

    await sendBugMail(
      1,
      actor,
      [change('summary', 'restricted-later', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    state.bugs.get(1).groups = [{ group: { id: 99 } }];

    await flushDigests();

    expect(messagesTo(digestUser)).toHaveLength(0);
  });

  it('sends only the still-visible entries of a partially hidden digest', async () => {
    arrangeBug(1, 'Still visible');
    arrangeBug(2, 'Hidden now');

    await sendBugMail(
      1,
      actor,
      [change('summary', 'still-visible', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    await sendBugMail(
      2,
      actor,
      [change('summary', 'hidden-now', new Date('2026-01-01T11:00:00Z'))],
      'FIELD_CHANGE',
    );
    state.bugs.get(2).groups = [{ group: { id: 99 } }];

    await flushDigests();

    const messages = messagesTo(digestUser);
    expect(messages).toHaveLength(1);
    expect(messages[0].text).toContain('still-visible');
    expect(messages[0].text).not.toContain('hidden-now');
    expect(messages[0].text).not.toContain('Hidden now');
  });

  it('drops an entry whose bug was deleted before flush', async () => {
    arrangeBug(1, 'Gone bug');

    await sendBugMail(
      1,
      actor,
      [change('summary', 'gone-change', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    state.bugs.delete(1);

    await flushDigests();

    expect(messagesTo(digestUser)).toHaveLength(0);
  });

  it('withholds private change lines at flush once the recipient is no longer an insider', async () => {
    state.insiders = new Set([1]);
    arrangeBug(1);

    await sendBugMail(
      1,
      actor,
      [
        { field: 'attachment', oldValue: null, newValue: 'secret-file', isPrivate: true },
        { field: 'summary', oldValue: 'old', newValue: 'public-change' },
      ],
      'FIELD_CHANGE',
    );
    state.insiders = new Set();

    await flushDigests();

    const messages = messagesTo(digestUser);
    expect(messages).toHaveLength(1);
    expect(messages[0].text).toContain('public-change');
    expect(messages[0].text).not.toContain('secret-file');
  });

  it('sends nothing when the recipient lost insider access and only private changes were queued', async () => {
    state.insiders = new Set([1]);
    arrangeBug(1);

    await sendBugMail(
      1,
      actor,
      [{ field: 'attachment', oldValue: null, newValue: 'secret-file', isPrivate: true }],
      'FIELD_CHANGE',
    );
    state.insiders = new Set();

    await flushDigests();

    expect(messagesTo(digestUser)).toHaveLength(0);
  });

  it('withholds a private comment queued while the recipient was an insider once they are not', async () => {
    state.insiders = new Set([1]);
    arrangeBug(1);

    await sendBugMail(
      1,
      actor,
      [{ field: 'longdescs.isprivate', oldValue: '0', newValue: '1', isPrivate: true }],
      'COMMENT',
      'secret note',
    );
    state.insiders = new Set();

    await flushDigests();

    expect(messagesTo(digestUser)).toHaveLength(0);
  });

  it('withholds time lines at flush once the recipient is no longer a timetracking member', async () => {
    state.timeGroup = true;
    state.timeMembers = [1]; // digestUser is a member at queue time
    arrangeBug(1);

    await sendBugMail(
      1,
      actor,
      [
        change('estimatedTime', '9.00', new Date('2026-01-01T10:00:00Z')),
        change('summary', 'public-change', new Date('2026-01-01T11:00:00Z')),
      ],
      'FIELD_CHANGE',
    );
    state.timeMembers = []; // membership is lost before the flush

    await flushDigests();

    const messages = messagesTo(digestUser);
    expect(messages).toHaveLength(1);
    expect(messages[0].text).toContain('public-change');
    expect(messages[0].text).not.toContain('9.00');
    // The redacted field must not leak through the changed-fields header either.
    expect(messages[0].headers?.['X-Bugzilla-Changed-Fields']).toBe('summary');
  });

  it('sends nothing when the recipient lost timetracking access and only time lines were queued', async () => {
    state.timeGroup = true;
    state.timeMembers = [1];
    arrangeBug(1);

    await sendBugMail(
      1,
      actor,
      [change('estimatedTime', '9.00', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    state.timeMembers = [];

    await flushDigests();

    expect(messagesTo(digestUser)).toHaveLength(0);
  });
});

describe('digest composition', () => {
  it('uses the English subject with the recipient locale for a single entry', async () => {
    arrangeBug(1);

    await sendBugMail(
      1,
      actor,
      [change('summary', 'only-change', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    await flushDigests();

    expect(messagesTo(digestUser)[0].subject).toBe('Bug digest (1 update)');
  });

  it('localizes the digest subject for the recipient locale', async () => {
    state.delivery[4] = 'digest';
    state.emailFormat[4] = 'html';
    arrangeBug(1);
    state.bugs.get(1).ccs = [{ email: htmlUser }];

    await sendBugMail(
      1,
      actor,
      [change('summary', 'no-change', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    await flushDigests();

    expect(messagesTo(htmlUser)[0].subject).toBe('Feil-digest (1 endring)');
  });

  it('adds an HTML alternative for recipients who do not prefer text-only mail', async () => {
    state.delivery[4] = 'digest';
    state.emailFormat[4] = 'html';
    arrangeBug(1);
    state.bugs.get(1).ccs = [{ email: htmlUser }];

    await sendBugMail(
      1,
      actor,
      [change('summary', 'html-change', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    await flushDigests();

    const message = messagesTo(htmlUser)[0];
    expect(message.html).toBeDefined();
    expect(message.html).toContain('html-change');
    // The text-only recipient keeps plain text without an HTML part.
    expect(messagesTo(digestUser)[0]).not.toHaveProperty('html');
  });

  it('adds X-Bugzilla headers when the digest covers a single bug', async () => {
    arrangeBug(1);

    await sendBugMail(
      1,
      actor,
      [change('summary', 'header-change', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    await flushDigests();

    const message = messagesTo(digestUser)[0];
    expect(message.headers?.['X-Bugzilla-ID']).toBe('1');
    expect(message.headers?.['X-Bugzilla-Who']).toBe(actor);
    expect(message.headers?.['X-Bugzilla-Changed-Fields']).toBe('summary');
  });

  it('omits per-bug X-Bugzilla headers for a multi-bug digest', async () => {
    arrangeBug(1);
    arrangeBug(2);

    await sendBugMail(
      1,
      actor,
      [change('summary', 'one', new Date('2026-01-01T10:00:00Z'))],
      'FIELD_CHANGE',
    );
    await sendBugMail(
      2,
      actor,
      [change('summary', 'two', new Date('2026-01-01T11:00:00Z'))],
      'FIELD_CHANGE',
    );
    await flushDigests();

    const message = messagesTo(digestUser)[0];
    expect(message.headers?.['X-Bugzilla-ID']).toBeUndefined();
  });
});
