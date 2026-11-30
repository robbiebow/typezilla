/**
 * pv3 M5 / task 83 (RED): Bugzilla 5.2 email_setting preferences.
 *
 * email_setting stores enabled (relationship, event) pairs. The relationship
 * codes are 0 assignee, 1 QA, 2 reporter, 3 CC, 5 global watcher and 100 any.
 * Positive events are 0..11 (including 8); negative events are 50 and 51.
 * New-user defaults enable everything except CHANGED_BY_ME (51), and CC (8)
 * is enabled only for the reporter. Global watchers bypass the matrix. The
 * global flag events 100/101 use REL_ANY and default to enabled.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendMail = vi.fn(async (_message: unknown) => ({}));

const state = vi.hoisted(() => ({
  bug: null as any,
  users: [] as { id: number; email: string; locale?: string }[],
  globalWatchers: '',
  settings: {} as Record<string, boolean>,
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
  getPreferencesForUsers: vi.fn(
    async (userIds: number[], events: number | readonly number[], relationship: number) => {
      const list = Array.isArray(events) ? events : [events];
      // The repository suppresses a user only when EVERY listed event is
      // disabled (Bugzilla 5.2 wants_mail: any enabled event mails).
      return new Set(
        userIds.filter(
          (userId) =>
            list.every((event) => state.settings[`${userId}:${relationship}:${event}`] === false),
        ),
      );
    },
  ),
}));
vi.mock('../../src/repositories/systemParameterRepository', () => ({
  getSystemParameter: vi.fn(async (name: string) =>
    name === 'globalwatchers' ? state.globalWatchers : null),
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
import { getPreferencesForUsers as getPreferencesForUsersMock } from '../../src/repositories/emailPreferenceRepository';

const getPreferencesForUsers = vi.mocked(getPreferencesForUsersMock);

const REL = { ASSIGNEE: 0, QA: 1, REPORTER: 2, CC: 3, GLOBAL_WATCHER: 5, ANY: 100 } as const;
const EVT = {
  OTHER: 0,
  ADDED_REMOVED: 1,
  COMMENT: 2,
  ATTACHMENT: 3,
  ATTACHMENT_DATA: 4,
  PROJ_MANAGEMENT: 5,
  OPENED_CLOSED: 6,
  KEYWORD: 7,
  CC: 8,
  DEPEND_BLOCK: 9,
  BUG_CREATED: 10,
  COMPONENT: 11,
  UNCONFIRMED: 50,
  CHANGED_BY_ME: 51,
  FLAG_REQUESTED: 100,
  REQUESTED_FLAG: 101,
} as const;

const roles = [
  ['assignee', REL.ASSIGNEE],
  ['QA contact', REL.QA],
  ['reporter', REL.REPORTER],
  ['CC', REL.CC],
  ['global watcher', REL.GLOBAL_WATCHER],
] as const;
const events = [
  ['other', EVT.OTHER],
  ['role added/removed', EVT.ADDED_REMOVED],
  ['comment', EVT.COMMENT],
  ['attachment created', EVT.ATTACHMENT],
  ['attachment data', EVT.ATTACHMENT_DATA],
  ['project management', EVT.PROJ_MANAGEMENT],
  ['opened/closed', EVT.OPENED_CLOSED],
  ['keywords', EVT.KEYWORD],
  ['CC list', EVT.CC],
  ['dependency/blocking', EVT.DEPEND_BLOCK],
  ['bug created', EVT.BUG_CREATED],
  ['product/component', EVT.COMPONENT],
  ['unconfirmed bug', EVT.UNCONFIRMED],
  ['changed by me', EVT.CHANGED_BY_ME],
] as const;

const recipient = 'recipient@x.io';
const actor = 'actor@x.io';
const addressFor = (relationship: number, event: number) =>
  relationship !== REL.GLOBAL_WATCHER && event === EVT.CHANGED_BY_ME ? recipient : actor;

function arrange(recipientRelationship: number, event: number, enabled: boolean) {
  state.users = [{ id: 1, email: recipient }];
  state.settings = { [`1:${recipientRelationship}:${event}`]: enabled };
  state.globalWatchers = recipientRelationship === REL.GLOBAL_WATCHER ? recipient : '';
  // The recipient holds the relationship under test; the actor is a different
  // person (addressFor) except for CHANGED_BY_ME, where the actor is the recipient.
  state.bug = {
    id: 5,
    productId: 1,
    summary: 'Summary',
    status: event === EVT.UNCONFIRMED ? 'UNCONFIRMED' : 'CONFIRMED',
    reporterEmail: recipientRelationship === REL.REPORTER ? recipient : actor,
    component: {
      name: 'Component',
      defaultAssignee: recipientRelationship === REL.ASSIGNEE ? recipient : actor,
    },
    product: { name: 'Product' },
    assigneeEmail: recipientRelationship === REL.ASSIGNEE ? recipient : actor,
    qaContactEmail: recipientRelationship === REL.QA ? recipient : actor,
    ccs: recipientRelationship === REL.CC ? [{ email: recipient }] : [],
    groups: [],
  };
}

/** The actor is the sole assignee and the only registered user: the shared
 * fixture for the recipient/actor identity cases (the actor holds a role and is
 * the one who made the change). */
function arrangeSoleAssignee() {
  state.users = [{ id: 1, email: recipient }];
  state.settings = {};
  state.globalWatchers = '';
  state.bug = {
    id: 5,
    productId: 1,
    summary: 'Summary',
    status: 'CONFIRMED',
    reporterEmail: recipient,
    component: { name: 'Component', defaultAssignee: recipient },
    product: { name: 'Product' },
    assigneeEmail: recipient,
    qaContactEmail: null,
    ccs: [],
    groups: [],
  };
}

const sentTo = () => sendMail.mock.calls.map(([message]) => (message as { to: string }).to);

beforeEach(() => {
  sendMail.mockClear();
  getPreferencesForUsers.mockClear();
  state.settings = {};
  state.globalWatchers = '';
});

describe('email_setting preference lookup wiring and recipient identity', () => {
  // Wiring only. Each case asserts the call shape that reaches
  // getPreferencesForUsers (userIds, events, relationship) and who is mailed.
  // The Bugzilla 5.2 default matrix itself is covered in
  // packages/shared/test/emailSetting.test.ts and
  // test/integration/emailMatrixPrefs.test-int.ts — not verified here.
  it.each(roles.filter(([, relationship]) => relationship !== REL.GLOBAL_WATCHER))(
    'wires the %s relationship into the preference lookup',
    async (_roleName, relationship) => {
      arrange(relationship, EVT.COMMENT, true);

      await sendBugMail(5, addressFor(relationship, EVT.COMMENT), [], EVT.COMMENT as any);

      expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [EVT.COMMENT], relationship);
      expect(sentTo()).toEqual([recipient]);
    },
  );

  it.each(
    events.filter(([eventName]) => ['comment', 'attachment created'].includes(eventName)),
  )('wires a directly-passed %s event into the preference lookup', async (_eventName, event) => {
    arrange(REL.ASSIGNEE, event, true);

    await sendBugMail(5, addressFor(REL.ASSIGNEE, event), [], event as any);

    expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [event], REL.ASSIGNEE);
    expect(sentTo()).toEqual([recipient]);
  });

  it('bypasses the preference lookup for a global watcher', async () => {
    arrange(REL.GLOBAL_WATCHER, EVT.COMMENT, true);

    await sendBugMail(5, addressFor(REL.GLOBAL_WATCHER, EVT.COMMENT), [], EVT.COMMENT as any);

    expect(getPreferencesForUsers).not.toHaveBeenCalled();
    expect(sentTo()).toEqual([recipient]);
  });

  // Recipient/actor identity: same fixture and actor in both cases — only the
  // event differs. An ordinary event excludes the actor from the recipient set
  // even though they hold the assignee role; a CHANGED_BY_ME event mails the
  // actor their own change.
  it('excludes the actor from the recipient set for an ordinary event', async () => {
    arrangeSoleAssignee();

    await sendBugMail(5, recipient, [], EVT.COMMENT as any);

    expect(getPreferencesForUsers).not.toHaveBeenCalled();
    expect(sentTo()).toEqual([]);
  });

  it('mails the actor their own change when the event is CHANGED_BY_ME', async () => {
    arrangeSoleAssignee();

    await sendBugMail(5, recipient, [], EVT.CHANGED_BY_ME as any);

    expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [EVT.CHANGED_BY_ME], REL.ASSIGNEE);
    expect(sentTo()).toEqual([recipient]);
  });
});

describe('global email_setting rows', () => {
  it.each([
    ['a flag requested of me', EVT.FLAG_REQUESTED],
    ['a flag I requested', EVT.REQUESTED_FLAG],
  ])('defaults %s to enabled under REL_ANY', async (_name, event) => {
    arrange(REL.REPORTER, EVT.OTHER, true);
    state.settings = { [`1:${REL.ANY}:${event}`]: true };

    await sendBugMail(5, actor, [], event as any);

    expect(sentTo()).toEqual([recipient]);
    expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [event], REL.ANY);
  });

  it.each([EVT.FLAG_REQUESTED, EVT.REQUESTED_FLAG])(
    'allows REL_ANY event %s to be disabled without changing role rows',
    async (event) => {
      arrange(REL.REPORTER, EVT.OTHER, true);
      state.settings = {
        [`1:${REL.REPORTER}:${EVT.OTHER}`]: true,
        [`1:${REL.ANY}:${event}`]: false,
      };

      await sendBugMail(5, actor, [], event as any);

      expect(sentTo()).toEqual([]);
      expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [event], REL.ANY);
    },
  );

  it('ignores stored global-watcher opt-outs just as Bugzilla 5.2 does', async () => {
    arrange(REL.GLOBAL_WATCHER, EVT.OTHER, false);

    await sendBugMail(5, actor, [], EVT.OTHER as any);

    expect(sentTo()).toEqual([recipient]);
    expect(getPreferencesForUsers).not.toHaveBeenCalled();
  });

  it.each([
    ['a field change on an UNCONFIRMED bug with the unconfirmed cell off', false, []],
    ['a field change on an UNCONFIRMED bug with the unconfirmed cell enabled', true, [recipient]],
  ])(
    'mails %s',
    async (_name, unconfirmedEnabled, expected) => {
      arrange(REL.REPORTER, EVT.OTHER, true);
      state.bug.status = 'UNCONFIRMED';
      state.settings = { [`1:${REL.REPORTER}:${EVT.OTHER}`]: true, [`1:${REL.REPORTER}:${EVT.UNCONFIRMED}`]: unconfirmedEnabled };

      await sendBugMail(5, actor, [{ field: 'summary', oldValue: 'a', newValue: 'b' }], 'FIELD_CHANGE');

      expect(sentTo()).toEqual(expected);
      // The main event check and the inverse-sense unconfirmed (50) gate.
      expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [EVT.OTHER], REL.REPORTER);
      expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [EVT.UNCONFIRMED], REL.REPORTER);
    },
  );

  it('does not gate a flag notification on the unconfirmed cell (REL_ANY bypasses)', async () => {
    arrange(REL.REPORTER, EVT.OTHER, true);
    state.bug.status = 'UNCONFIRMED';
    state.settings = {
      [`1:${REL.ANY}:${EVT.FLAG_REQUESTED}`]: true,
      [`1:${REL.ANY}:${EVT.UNCONFIRMED}`]: false,
    };

    await sendBugMail(5, actor, [], EVT.FLAG_REQUESTED as any);

    expect(sentTo()).toEqual([recipient]);
    expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [EVT.FLAG_REQUESTED], REL.ANY);
    expect(getPreferencesForUsers).not.toHaveBeenCalledWith([1], [EVT.UNCONFIRMED], REL.ANY);
  });
});

describe('recipient identity and field-to-event mapping', () => {
  it.each([
    ['summary', EVT.OTHER],
    ['assigned_to', EVT.OTHER],
    ['qa_contact', EVT.OTHER],
    ['attachments.description', EVT.ATTACHMENT_DATA],
    ['attachments.mimetype', EVT.ATTACHMENT_DATA],
    ['attachments.ispatch', EVT.ATTACHMENT_DATA],
    ['priority', EVT.PROJ_MANAGEMENT],
    ['bug_severity', EVT.PROJ_MANAGEMENT],
    ['bug_status', EVT.PROJ_MANAGEMENT],
    ['target_milestone', EVT.PROJ_MANAGEMENT],
    ['resolution', EVT.OPENED_CLOSED],
    ['keywords', EVT.KEYWORD],
    ['cc', EVT.CC],
    ['dependson', EVT.DEPEND_BLOCK],
    ['blocked', EVT.DEPEND_BLOCK],
    ['product', EVT.COMPONENT],
    ['component', EVT.COMPONENT],
  ])('classifies %s as email event %i', async (field, event) => {
    arrange(REL.REPORTER, event, true);

    await sendBugMail(
      5,
      actor,
      [{ field, oldValue: 'old', newValue: 'new' }],
      'FIELD_CHANGE',
    );

    expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [event], REL.REPORTER);
  });

  it('classifies an attachment notification as EVT_ATTACHMENT', async () => {
    arrange(REL.REPORTER, EVT.ATTACHMENT, true);

    await sendBugMail(5, actor, [], 'ATTACHMENT');

    expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [EVT.ATTACHMENT], REL.REPORTER);
  });

  it('classifies a comment notification as EVT_COMMENT', async () => {
    arrange(REL.REPORTER, EVT.COMMENT, true);

    await sendBugMail(5, actor, [], 'COMMENT', 'comment');

    expect(getPreferencesForUsers).toHaveBeenCalledWith([1], [EVT.COMMENT], REL.REPORTER);
  });

  it('omits an unknown address while still mailing registered recipients', async () => {
    arrange(REL.REPORTER, EVT.OTHER, true);
    state.users = [{ id: 2, email: 'known@x.io' }];
    state.bug.reporterEmail = 'unknown@x.io';
    state.bug.component.defaultAssignee = 'known@x.io';
    state.bug.assigneeEmail = 'known@x.io';

    await sendBugMail(5, actor, [], 'FIELD_CHANGE');

    expect(sentTo()).toEqual(['known@x.io']);
    expect(getPreferencesForUsers).toHaveBeenCalledWith([2], [EVT.OTHER], REL.ASSIGNEE);
  });
});
