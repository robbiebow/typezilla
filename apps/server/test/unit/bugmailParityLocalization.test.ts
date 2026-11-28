/** pv3 M5 / task 83 (RED): recipient-local timezone and language rendering. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendMail = vi.fn(async (_message: unknown) => ({}));
const state = vi.hoisted(() => ({
  bug: null as any,
  users: [] as { id: number; email: string; locale?: string }[],
  settings: {} as Record<string, string>,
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
vi.mock('../../src/repositories/userPreferenceRepository', () => ({
  getUserPreference: vi.fn(async (userId: number, name: string) => ({
    value: state.settings[`${userId}:${name}`] ??
      (name === 'email_format' ? 'html' : name === 'timezone' ? 'UTC' : 'en'),
  })),
}));
vi.mock('../../src/repositories/systemParameterRepository', () => ({
  getSystemParameter: vi.fn(async (name: string) =>
    name === 'urlbase' ? 'https://bugs.example.test/' : ''),
  getSystemParameterValue: vi.fn(async () => null),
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
            : state.users.find((user) => user.id === where.id) ?? null,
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

const instant = new Date('2024-01-15T12:30:00.000Z');
const messageTo = (to: string) =>
  sendMail.mock.calls.find(([message]) => (message as { to: string }).to === to)?.[0] as any;
const header = (message: any, name: string) => {
  const key = Object.keys(message?.headers ?? {}).find(
    (candidate) => candidate.toLowerCase() === name.toLowerCase(),
  );
  return key ? message.headers[key] : undefined;
};

async function sendLocalizedMail() {
  await sendBugMail(
    5,
    'actor@x.io',
    [{ field: 'priority', oldValue: 'P2', newValue: 'P1', createdAt: instant }],
    'FIELD_CHANGE',
  );
}

beforeEach(() => {
  sendMail.mockClear();
  state.bug = {
    id: 5,
    productId: 1,
    summary: 'Summary',
    reporterEmail: 'norwegian@x.io',
    component: { name: 'Component', defaultAssignee: 'english@x.io' },
    product: { name: 'Product' },
    ccs: [],
    groups: [],
  };
  state.users = [
    { id: 1, email: 'norwegian@x.io', locale: 'no' },
    { id: 2, email: 'english@x.io', locale: 'en' },
  ];
  state.settings = {
    '1:lang': 'no',
    '1:timezone': 'Europe/Oslo',
    '1:email_format': 'html',
    '2:lang': 'en',
    '2:timezone': 'UTC',
    '2:email_format': 'html',
  };
});

describe('recipient timezone and locale isolation', () => {
  it('formats the activity instant in each recipient timezone in both alternatives', async () => {
    await sendLocalizedMail();

    const norwegian = messageTo('norwegian@x.io');
    const english = messageTo('english@x.io');
    expect(norwegian.text).toContain('2024-01-15 13:30:00 Europe/Oslo');
    expect(norwegian.html).toContain('2024-01-15 13:30:00 Europe/Oslo');
    expect(english.text).toContain('2024-01-15 12:30:00 UTC');
    expect(english.html).toContain('2024-01-15 12:30:00 UTC');
    expect(norwegian.text).not.toContain('2024-01-15 12:30:00 UTC');
    expect(english.text).not.toContain('Europe/Oslo');
  });

  it('localizes each message independently without leaking the previous recipient language', async () => {
    await sendLocalizedMail();

    const norwegian = messageTo('norwegian@x.io');
    const english = messageTo('english@x.io');
    expect(norwegian.subject).toBe('[Feil 5] Summary (endret)');
    expect(english.subject).toBe('[Bug 5] Summary (changed)');
    expect(norwegian.html).toContain('Feil 5');
    expect(norwegian.html).not.toContain('[Bug 5]');
    expect(english.html).toContain('Bug 5');
    expect(english.html).not.toContain('Feil 5');
  });

  it('keeps the RFC Date header at the same UTC instant for every recipient', async () => {
    await sendLocalizedMail();

    expect(header(messageTo('norwegian@x.io'), 'Date')).toBe(
      'Mon, 15 Jan 2024 12:30:00 +0000',
    );
    expect(header(messageTo('english@x.io'), 'Date')).toBe(
      'Mon, 15 Jan 2024 12:30:00 +0000',
    );
  });
});
