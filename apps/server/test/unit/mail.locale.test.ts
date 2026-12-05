import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mail localization tests (Task 18, RED only).
//
// Spec: bugmail and whine subjects/bodies go through t() using each
// recipient's locale (User.locale, defaulting to 'en'), and the
// onMailBeforeSend hook can mutate or veto each message after body
// composition, before transport.
//
// t() is replaced with a deterministic stamping fake so the tests assert the
// exact key/params/locale the implementation must pass, independent of the
// current (mostly empty) catalog contents.

const { fakeT, stamp } = vi.hoisted(() => {
  const sorted = (p: Record<string, unknown> | undefined) =>
    JSON.stringify(p ?? {}, Object.keys(p ?? {}).sort());
  const fakeT = (key: string, params?: Record<string, unknown>, locale: string = 'en') =>
    `${locale}:${key}:${sorted(params)}`;
  return { fakeT, stamp: fakeT };
});

vi.mock('@typezilla/shared', async (importOriginal) => ({
  ...((await importOriginal()) as object),
  t: fakeT,
}));

vi.mock('../../src/notifications/transport', () => ({
  getTransport: () => ({
    sendMail: async (mail: { to: string; subject: string; text: string }) => {
      sent.push(mail);
    },
  }),
}));

const sent: { to: string; subject: string; text: string }[] = [];
const state = vi.hoisted(() => ({
  bug: null as any,
  users: [] as { id: number; email: string; locale?: string }[],
  prefs: {} as Record<number, Partial<Record<string, boolean>>>,
  watchers: [] as string[],
}));

vi.mock('../../src/repositories/watchUserRepository', () => ({
  getWatchers: vi.fn(async () => state.watchers),
}));
vi.mock('../../src/repositories/componentWatchRepository', () => ({
  getComponentWatchers: vi.fn(async () => []),
}));
vi.mock('../../src/repositories/emailPreferenceRepository', () => ({
  getPreferencesForUsers: vi.fn(
    async (userIds: number[], event: string) =>
      new Set(userIds.filter((id) => state.prefs[id]?.[event] === false)),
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
          where.email !== undefined ? find(where.email) : findById(where.id),
        ),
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

import { buildWhineMail } from '../../src/whine/mail';
import { sendBugMail } from '../../src/notifications/bugmail';
import { HookVetoError, hooks, resetHooks } from '../../src/extensions/registry';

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

const mailTo = (to: string) => sent.find((m) => m.to === to);

beforeEach(() => {
  sent.length = 0;
  resetHooks();
  state.bug = baseBug();
  state.users = [];
  state.prefs = {};
  state.watchers = [];
});

describe('sendBugMail localization', () => {
  it('localizes the subject and change lines to each recipient’s User.locale', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io', locale: 'no' },
      { id: 2, email: 'assignee@x.io', locale: 'en' },
    ];

    await sendBugMail(5, 'actor@x.io', [change('status', 'NEW', 'CONFIRMED')], 'FIELD_CHANGE');

    const expectedSubject = (locale: string) =>
      stamp(
        'mail.bugmail.subject',
        {
          bugId: '5',
          summary: 'Summary',
          event: stamp('mail.bugmail.event.FIELD_CHANGE', undefined, locale),
        },
        locale,
      );
    const expectedLine = (locale: string) =>
      stamp(
        'mail.bugmail.changeLine',
        { field: 'status', oldValue: 'NEW', newValue: 'CONFIRMED' },
        locale,
      );

    expect(mailTo('reporter@x.io')?.subject).toBe(expectedSubject('no'));
    expect(mailTo('reporter@x.io')?.text).toContain(expectedLine('no'));
    expect(mailTo('assignee@x.io')?.subject).toBe(expectedSubject('en'));
    expect(mailTo('assignee@x.io')?.text).toContain(expectedLine('en'));
  });

  it('renders a null change value as an empty string in the localized change line', async () => {
    state.users = [{ id: 1, email: 'reporter@x.io', locale: 'en' }];

    await sendBugMail(5, 'actor@x.io', [change('resolution', null, 'FIXED')], 'FIELD_CHANGE');

    expect(mailTo('reporter@x.io')?.text).toContain(
      stamp(
        'mail.bugmail.changeLine',
        { field: 'resolution', oldValue: '', newValue: 'FIXED' },
        'en',
      ),
    );
  });

  it('localizes the comment body per recipient locale', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io', locale: 'no' },
      { id: 2, email: 'assignee@x.io', locale: 'en' },
    ];

    await sendBugMail(5, 'actor@x.io', [], 'COMMENT', 'please retest');

    expect(mailTo('reporter@x.io')?.text).toContain(
      stamp('mail.bugmail.comment', { comment: 'please retest' }, 'no'),
    );
    expect(mailTo('assignee@x.io')?.text).toContain(
      stamp('mail.bugmail.comment', { comment: 'please retest' }, 'en'),
    );
  });

  it('defaults to en for a recipient with no locale', async () => {
    state.users = [
      { id: 1, email: 'reporter@x.io', locale: 'no' },
      { id: 3, email: 'cc@x.io' },
    ];
    state.bug = { ...baseBug(), ccs: [{ email: 'cc@x.io' }] };

    await sendBugMail(5, 'actor@x.io', [change('status', 'NEW', 'CONFIRMED')], 'FIELD_CHANGE');

    expect(mailTo('cc@x.io')?.subject).toBe(
      stamp(
        'mail.bugmail.subject',
        { bugId: '5', summary: 'Summary', event: stamp('mail.bugmail.event.FIELD_CHANGE') },
        'en',
      ),
    );
  });
});

describe('onMailBeforeSend hooks', () => {
  it('runs after body composition and applies subject and text mutations before transport', async () => {
    state.users = [{ id: 1, email: 'reporter@x.io', locale: 'en' }];
    hooks.onMailBeforeSend((ctx: { to: string; subject: string; text: string }) => {
      ctx.subject = `${ctx.subject} [mutated]`;
      ctx.text = `${ctx.text}\nmutated body`;
    });

    await sendBugMail(5, 'actor@x.io', [change('status', 'NEW', 'CONFIRMED')], 'FIELD_CHANGE');

    expect(mailTo('reporter@x.io')?.subject).toContain('[mutated]');
    expect(mailTo('reporter@x.io')?.text).toContain('mutated body');
  });

  it('skips only the recipient whose hook throws HookVetoError', async () => {
    state.users = [{ id: 1, email: 'reporter@x.io', locale: 'en' }];
    hooks.onMailBeforeSend((ctx: { to: string }) => {
      if (ctx.to === 'assignee@x.io') throw new HookVetoError('no mail to assignee');
    });

    await sendBugMail(5, 'actor@x.io', [change('status', 'NEW', 'CONFIRMED')], 'FIELD_CHANGE');

    expect(mailTo('assignee@x.io')).toBeUndefined();
    expect(mailTo('reporter@x.io')).toBeDefined();
  });
});

describe('buildWhineMail localization', () => {
  const input = {
    searchId: 7,
    searchName: 'My Search',
    total: 2,
    rows: [
      { id: 1, status: 'NEW', priority: 'high', summary: 'First' },
      { id: 2, status: 'CONFIRMED', priority: 'low', summary: 'Second' },
    ],
    optOutUrl: 'https://x.io/prefs',
  };

  it('localizes the whine subject and body with the given locale', () => {
    const { subject, text } = buildWhineMail({ ...input, locale: 'no' });

    expect(subject).toBe(stamp('mail.whine.subject', { searchName: 'My Search', total: 2 }, 'no'));
    expect(text).toContain(stamp('mail.whine.intro', { total: 2, searchName: 'My Search' }, 'no'));
    expect(text).toContain(
      stamp('mail.whine.row', { id: 1, status: 'NEW', priority: 'high', summary: 'First' }, 'no'),
    );
    expect(text).toContain(stamp('mail.whine.optOut', { url: 'https://x.io/prefs' }, 'no'));
  });

  it('defaults to en when no locale is given', () => {
    const { subject } = buildWhineMail(input);

    expect(subject).toBe(stamp('mail.whine.subject', { searchName: 'My Search', total: 2 }, 'en'));
  });
});
