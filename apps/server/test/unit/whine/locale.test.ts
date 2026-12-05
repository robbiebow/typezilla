/**
 * Whine mail localization (pv2-018 task 22): whine sending resolves each
 * recipient's stored `User.locale` and builds that recipient's mail in it
 * (defaulting to 'en' when the user has no stored locale). Pinned with real
 * catalog strings so both the locale plumbing and the `mail.whine.*` strings
 * are covered.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const sent: { to: string; subject: string; text: string }[] = [];
const state = vi.hoisted(() => ({
  users: [] as { id: number; email: string; locale?: string }[],
  schedules: [] as unknown[],
}));

vi.mock('../../../src/db', () => ({
  prisma: {
    whineSchedulerState: {
      upsert: vi.fn(async () => ({})),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    whineSchedule: {
      findMany: vi.fn(async () => state.schedules),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    whineDelivery: {
      findMany: vi.fn(async () => []),
      upsert: vi.fn(async () => ({})),
    },
    savedSearch: { findUnique: vi.fn(async () => ({ id: 7, name: 'My Search' })) },
    user: {
      findMany: vi.fn(
        async ({
          where,
        }: {
          where: { OR?: { email?: { in: string[] }; id?: { in: number[] } }[] };
        }) =>
          state.users.filter((u) =>
            (where.OR ?? []).some(
              (o) => (o.email?.in ?? []).includes(u.email) || (o.id?.in ?? []).includes(u.id),
            ),
          ),
      ),
    },
  },
}));

vi.mock('../../../src/repositories/bugRepository', () => ({
  listBugs: vi.fn(async () => ({
    total: 2,
    bugs: [
      { id: 1, status: 'NEW', priority: 'high', summary: 'First' },
      { id: 2, status: 'CONFIRMED', priority: 'low', summary: 'Second' },
    ],
  })),
}));

vi.mock('../../../src/repositories/emailPreferenceRepository', () => ({
  getPreferencesForUsers: vi.fn(async () => new Set<number>()),
}));

vi.mock('../../../src/notifications/transport', () => ({
  getTransport: () => ({
    sendMail: async (mail: { to: string; subject: string; text: string }) => {
      sent.push(mail);
    },
  }),
}));

import { runDueWhines } from '../../../src/whine/scheduler';

const NOW = new Date('2026-06-01T12:00:00Z');

beforeEach(() => {
  sent.length = 0;
  state.users = [
    { id: 1, email: 'no@x.io', locale: 'no' },
    { id: 2, email: 'en@x.io', locale: 'en' },
    { id: 3, email: 'plain@x.io' },
  ];
  state.schedules = [
    {
      id: 1,
      savedSearchId: 7,
      createdByUserId: 1,
      cadence: 'daily',
      dayOfWeek: null,
      hourUtc: 0,
      lastRunAt: null,
      completedAt: null,
      mailtoGroupId: null,
      mailtoUser: null,
      event: null,
      recipients: [{ email: 'no@x.io' }, { email: 'en@x.io' }, { email: 'plain@x.io' }],
    },
  ];
});

describe('runDueWhines mail localization', () => {
  it('builds each recipient’s whine mail in their stored locale', async () => {
    await runDueWhines(NOW);

    expect(sent.map((m) => m.to).sort()).toEqual(['en@x.io', 'no@x.io', 'plain@x.io']);

    const noMail = sent.find((m) => m.to === 'no@x.io')!;
    expect(noMail.subject).toBe('[Mas] My Search (2 feil)');
    expect(noMail.text).toContain('2 feil samsvarer med ditt lagrede søk "My Search".');

    expect(sent.find((m) => m.to === 'en@x.io')!.subject).toBe('[Whine] My Search (2 bugs)');

    // A user with no stored locale falls back to en.
    expect(sent.find((m) => m.to === 'plain@x.io')!.subject).toBe('[Whine] My Search (2 bugs)');
  });
});
