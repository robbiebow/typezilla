/**
 * M1 security gate, tester C (RED step, unit half).
 *
 * Contract for the builder:
 *
 * A. Importer (src/import/transform/bug.ts + writers/bugs.ts) — Bugzilla 5.2
 *    `bugs.reporter_accessible` and `bugs.cclist_accessible` are per-Bug
 *    tinyint columns:
 *      - mapped to `reporterAccessible` / `cclistAccessible` on the mapped bug
 *        (0 -> false, 1 -> true), defaulting to true when the source value is
 *        absent (the 5.2 columns default to 1);
 *      - preserved by `writeBugBatch` for group-restricted bugs, alongside the
 *        bug's BugGroup rows.
 *
 * B. Bugmail (src/notifications/bugmail.ts) — for a group-restricted bug, a
 *    candidate recipient whose address has no User record (unknown/unregistered)
 *    is DROPPED rather than treated as authorized; a registered recipient is
 *    kept exactly when they can see the bug per the per-bug semantics
 *    (reporter/CC overrides OR together). Unknown-recipient suppression now
 *    applies to every bug (M5 parity): a candidate whose address has no User
 *    record is dropped regardless of restriction, and for an unrestricted bug
 *    every remaining registered recipient is mailed.
 *
 * NOTE: the source-row fields below are typed loosely because `BugRow` gaining
 * `reporter_accessible` / `cclist_accessible` is the builder's deliverable; the
 * missing mapping is the specified RED, not a fixture error.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mapBug, type BugLookups } from '../../../src/import/transform/bug';
import { writeBugBatch } from '../../../src/import/writers/bugs';
import { ReportBuilder } from '../../../src/import/report';

/* ----------------------------- A1. mapBug ----------------------------- */

const lookups: BugLookups = {
  userEmail: (id) => (id === 11 ? 'reporter@x.io' : null),
  productId: () => 100,
  componentId: () => 200,
  versionId: () => 300,
  milestoneId: () => null,
};

const baseRow = () => ({
  bug_id: 42,
  assigned_to: null,
  bug_status: 'NEW',
  resolution: null,
  short_desc: 'Crash',
  op_sys: 'Linux',
  rep_platform: 'PC',
  priority: 'P2',
  bug_severity: 'major',
  product_id: 10,
  component_id: 20,
  version: '1.0',
  target_milestone: '---',
  reporter: 11,
  qa_contact: null,
  status_whiteboard: null,
  everconfirmed: 1,
  deadline: null,
  alias: null,
  creation_ts: new Date('2020-01-02T03:04:05Z'),
  delta_ts: new Date('2021-01-02T03:04:05Z'),
});

type LooseRow = ReturnType<typeof baseRow> & {
  reporter_accessible?: number;
  cclist_accessible?: number;
};

describe('mapBug: per-bug accessibility flags (Bugzilla 5.2)', () => {
  it('maps bugs.reporter_accessible=0 to reporterAccessible false and cclist_accessible=0 to cclistAccessible false', () => {
    const row: LooseRow = { ...baseRow(), reporter_accessible: 0, cclist_accessible: 0 };

    const mapped = mapBug(row as never, lookups);

    expect(mapped.reporterAccessible).toBe(false);
    expect(mapped.cclistAccessible).toBe(false);
  });

  it('maps bugs.reporter_accessible=1 and cclist_accessible=1 to true', () => {
    const row: LooseRow = { ...baseRow(), reporter_accessible: 1, cclist_accessible: 1 };

    const mapped = mapBug(row as never, lookups);

    expect(mapped.reporterAccessible).toBe(true);
    expect(mapped.cclistAccessible).toBe(true);
  });

  it('defaults both flags to true when the source columns are absent', () => {
    const mapped = mapBug(baseRow() as never, lookups);

    expect(mapped.reporterAccessible).toBe(true);
    expect(mapped.cclistAccessible).toBe(true);
  });

  it('defaults both flags to true when the source values are null', () => {
    const row: LooseRow = {
      ...baseRow(),
      reporter_accessible: null as never,
      cclist_accessible: null as never,
    };

    const mapped = mapBug(row as never, lookups);

    expect(mapped.reporterAccessible).toBe(true);
    expect(mapped.cclistAccessible).toBe(true);
  });
});

/* -------------------------- A2. writeBugBatch -------------------------- */

/** Minimal in-memory stand-in for the Prisma delegates writeBugBatch touches. */
function fakeBugWriterDb() {
  const written: { bugs: Record<string, unknown>[]; bugGroups: Record<string, unknown>[] } = {
    bugs: [],
    bugGroups: [],
  };
  const maps: { entity: string; sourceId: number; targetId: number }[] = [
    { entity: 'group', sourceId: 2, targetId: 5 },
  ];
  const tx = {
    bug: {
      createMany: async ({ data }: { data: Record<string, unknown>[] }) => {
        written.bugs.push(...data);
        return { count: data.length };
      },
    },
    bugComment: { createMany: async () => ({ count: 0 }) },
    bugCc: { createMany: async () => ({ count: 0 }) },
    bugKeyword: { createMany: async () => ({ count: 0 }) },
    bugActivity: { createMany: async () => ({ count: 0 }) },
    bugCustomValue: { createMany: async () => ({ count: 0 }) },
    bugGroup: {
      createMany: async ({ data }: { data: Record<string, unknown>[] }) => {
        written.bugGroups.push(...data);
        return { count: data.length };
      },
    },
    importMap: { createMany: async () => ({ count: 0 }) },
  };
  const prismaStub = {
    importMap: {
      findMany: async ({ where }: { where: { entity: string } }) =>
        maps.filter((m) => m.entity === where.entity),
    },
    version: { findMany: async () => [] },
    milestone: { findMany: async () => [] },
    customField: { findMany: async () => [] },
    $transaction: async (fn: (t: typeof tx) => Promise<unknown>) => fn(tx),
  };
  return { prisma: prismaStub, written };
}

describe('writeBugBatch: preserves per-bug flags for restricted bugs', () => {
  it('writes the bug with its per-bug accessibility flags and its BugGroup row', async () => {
    const db = fakeBugWriterDb();
    const report = new ReportBuilder({ dryRun: false });
    const row: LooseRow = { ...baseRow(), bug_id: 1, reporter_accessible: 0, cclist_accessible: 0 };

    await writeBugBatch({ prisma: db.prisma as never, report } as never, {
      bugs: [row] as never,
      comments: [],
      cc: [],
      keywords: [],
      activity: [],
      bugGroups: [{ bug_id: 1, group_id: 2 }],
      lookups: { userEmail: () => 'reporter@x.io', fieldName: () => undefined },
    });

    expect(db.written.bugs).toHaveLength(1);
    expect(db.written.bugs[0]).toMatchObject({
      id: 1,
      reporterAccessible: false,
      cclistAccessible: false,
    });
    expect(db.written.bugGroups).toEqual([{ bugId: 1, groupId: 5 }]);
  });

  it('keeps the default (true) flags for a restricted bug whose source values were 1', async () => {
    const db = fakeBugWriterDb();
    const report = new ReportBuilder({ dryRun: false });
    const row: LooseRow = { ...baseRow(), bug_id: 1, reporter_accessible: 1, cclist_accessible: 1 };

    await writeBugBatch({ prisma: db.prisma as never, report } as never, {
      bugs: [row] as never,
      comments: [],
      cc: [],
      keywords: [],
      activity: [],
      bugGroups: [{ bug_id: 1, group_id: 2 }],
      lookups: { userEmail: () => 'reporter@x.io', fieldName: () => undefined },
    });

    expect(db.written.bugs[0]).toMatchObject({
      reporterAccessible: true,
      cclistAccessible: true,
    });
  });
});

/* ------------------------------ B. bugmail ------------------------------ */

const sendMail = vi.fn(async (_m: unknown) => ({}));
const state = vi.hoisted(() => ({
  bug: null as any,
  users: [] as { id: number; email: string }[],
  prefs: {} as Record<number, Partial<Record<string, boolean>>>,
  watchers: [] as string[],
  groupMembers: [] as { userId: number; groupId: number }[],
}));

vi.mock('../../../src/notifications/transport', () => ({ getTransport: () => ({ sendMail }) }));
vi.mock('../../../src/repositories/watchUserRepository', () => ({
  getWatchers: vi.fn(async () => state.watchers),
}));
vi.mock('../../../src/repositories/componentWatchRepository', () => ({
  getComponentWatchers: vi.fn(async () => []),
}));
vi.mock('../../../src/repositories/emailPreferenceRepository', () => ({
  getPreferencesForUsers: vi.fn(
    async (userIds: number[], event: string) =>
      new Set(userIds.filter((id) => state.prefs[id]?.[event] === false)),
  ),
}));
vi.mock('../../../src/db', () => {
  const find = (email: string) =>
    state.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  // getUserGroupIds looks users up by id; mail recipients by email.
  const findById = (id: number) => state.users.find((u) => u.id === id) ?? null;
  return {
    prisma: {
      bug: { findUnique: vi.fn(async () => state.bug) },
      groupMember: { findMany: vi.fn(async () => state.groupMembers) },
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

import { sendBugMail } from '../../../src/notifications/bugmail';

/** A group-restricted bug; `groups` non-empty makes it restricted. */
const restrictedBug = (over: Record<string, unknown> = {}) => ({
  id: 5,
  summary: 'Summary',
  reporterEmail: 'reporter@x.io',
  productId: 1,
  groups: [{ group: { id: 1, reporterAccessible: false, ccAccessible: false } }],
  reporterAccessible: false,
  cclistAccessible: false,
  component: { defaultAssignee: 'assignee@x.io' },
  product: { name: 'P' },
  ccs: [] as { email: string }[],
  ...over,
});

const sentTo = () => sendMail.mock.calls.map(([m]) => (m as { to: string }).to).sort();

beforeEach(() => {
  sendMail.mockClear();
  state.bug = restrictedBug();
  state.users = [];
  state.prefs = {};
  state.watchers = [];
  state.groupMembers = [];
});

describe('sendBugMail: group-restricted bugs drop unknown/unregistered addresses', () => {
  it('drops a recipient address with no User record instead of treating it as authorized', async () => {
    // No User rows at all: every candidate is unknown/unregistered.
    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'status', oldValue: 'A', newValue: 'B' }],
      'FIELD_CHANGE',
    );

    expect(sendMail).not.toHaveBeenCalled();
  });

  it('drops a registered non-member and the unregistered assignee — nothing is sent', async () => {
    state.users = [{ id: 1, email: 'reporter@x.io' }];
    state.bug = restrictedBug({ reporterAccessible: false, cclistAccessible: false });

    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'status', oldValue: 'A', newValue: 'B' }],
      'FIELD_CHANGE',
    );

    // Gate-2 correction of a contradictory expectation: the unregistered
    // default assignee must receive NO restricted bugmail either — EVERY
    // unregistered recipient is dropped for a group-restricted bug, not just
    // those holding reporter/CC roles. With the registered non-member
    // reporter also dropped, nothing is sent at all.
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('keeps the registered reporter when the bug is reporter_accessible', async () => {
    state.users = [{ id: 1, email: 'reporter@x.io' }];
    state.bug = restrictedBug({ reporterAccessible: true, cclistAccessible: false });

    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'status', oldValue: 'A', newValue: 'B' }],
      'FIELD_CHANGE',
    );

    expect(sentTo()).toContain('reporter@x.io');
  });

  it('keeps a user who is both reporter and CC when either per-bug flag is true', async () => {
    state.users = [{ id: 1, email: 'reporter@x.io' }];
    state.bug = restrictedBug({
      reporterAccessible: false,
      cclistAccessible: true,
      ccs: [{ email: 'reporter@x.io' }],
    });

    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'status', oldValue: 'A', newValue: 'B' }],
      'FIELD_CHANGE',
    );

    expect(sentTo()).toContain('reporter@x.io');
  });

  it('keeps a registered group member as a recipient for a restricted bug', async () => {
    // Positive access: a registered group member still gets bugmail for a restricted bug.
    state.users = [{ id: 1, email: 'assignee@x.io' }];
    state.groupMembers = [{ userId: 1, groupId: 1 }];

    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'status', oldValue: 'A', newValue: 'B' }],
      'FIELD_CHANGE',
    );

    expect(sentTo()).toEqual(['assignee@x.io']);
  });
});

describe('sendBugMail: unrestricted bugs mail every registered recipient', () => {
  it('suppresses unregistered addresses even for a bug without groups', async () => {
    state.bug = restrictedBug({ groups: [] });

    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'status', oldValue: 'A', newValue: 'B' }],
      'FIELD_CHANGE',
    );

    expect(sendMail).not.toHaveBeenCalled();
  });

  it('mails every registered recipient for a bug without groups', async () => {
    state.bug = restrictedBug({ groups: [] });
    state.users = [
      { id: 1, email: 'reporter@x.io' },
      { id: 2, email: 'assignee@x.io' },
    ];

    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'status', oldValue: 'A', newValue: 'B' }],
      'FIELD_CHANGE',
    );

    expect(sentTo()).toEqual(['assignee@x.io', 'reporter@x.io']);
  });
});
