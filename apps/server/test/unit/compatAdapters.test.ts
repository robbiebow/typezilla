/**
 * Bugzilla REST v1 compat adapters (task 23): pure response/input mappings.
 *
 * These tests are the spec for apps/server/src/routes/compatAdapters.ts: named-array
 * wrappers and camelCase→snake_case bug mapping, `customFields` flattened to `cf_*`,
 * history/changes derived from BugActivity rows, and Bugzilla-style input aliases
 * (`assigned_to`, `cf_*`, ...) un-flattened for the existing repositories.
 */
import { describe, expect, it } from 'vitest';
import {
  applyFieldFilters,
  formatLastChangeTime,
  fromBugzillaBugInput,
  toBugzillaAttachment,
  toBugzillaBug,
  toBugzillaComment,
  toBugzillaField,
  toBugzillaHistory,
  toBugzillaProduct,
  toBugzillaUser,
  toChanges,
  wrapAttachments,
  wrapBugList,
  wrapBugs,
  wrapComments,
  wrapCreate,
  wrapFields,
  wrapProducts,
  wrapUpdate,
  wrapUsers,
} from '../../src/routes/compatAdapters';

const createdAt = new Date('2024-01-02T03:04:05.000Z');
const updatedAt = new Date('2024-02-02T03:04:05.000Z');

function fullBug() {
  return {
    id: 5,
    productId: 3,
    componentId: 2,
    versionId: 1,
    summary: 's',
    status: 'NEW',
    resolution: null,
    duplicateOfId: 9,
    severity: 'normal',
    priority: 'P3',
    hardware: 'PC',
    os: 'Linux',
    reporterEmail: 'r@x.io',
    assigneeEmail: 'a@x.io',
    qaContactEmail: null,
    alias: 'al',
    whiteboard: 'w',
    targetMilestoneId: 4,
    deadline: createdAt,
    everconfirmed: true,
    votesTotal: 7,
    myVote: 2,
    keywords: ['k1', 'k2'],
    customFields: { cf_foo: 'bar' },
    createdAt,
    updatedAt,
  };
}

describe('toBugzillaBug', () => {
  it('maps camelCase fields to Bugzilla snake_case names', () => {
    const out = toBugzillaBug(fullBug());

    expect(out).toMatchObject({
      id: 5,
      summary: 's',
      status: 'NEW',
      resolution: null,
      dupe_of: 9,
      severity: 'normal',
      priority: 'P3',
      platform: 'PC',
      op_sys: 'Linux',
      creator: 'r@x.io',
      assigned_to: 'a@x.io',
      qa_contact: null,
      alias: 'al',
      whiteboard: 'w',
      votes: 7,
      keywords: ['k1', 'k2'],
    });
    // ISO strings for timestamps
    expect(out.creation_time).toBe('2024-01-02T03:04:05.000Z');
    expect(out.last_change_time).toBe('2024-02-02T03:04:05.000Z');
    // No camelCase keys survive the mapping.
    for (const key of Object.keys(out)) expect(key).not.toMatch(/[A-Z]/);
  });

  it('flattens customFields into top-level cf_* keys', () => {
    const out = toBugzillaBug(fullBug());

    expect(out.cf_foo).toBe('bar');
    expect(out).not.toHaveProperty('customFields');
  });

  it('uses resolved names for product/component/version/target_milestone when given', () => {
    const out = toBugzillaBug(fullBug(), {
      product: 'P',
      component: 'C',
      version: 'V',
      target_milestone: 'M1',
    });

    expect(out).toMatchObject({
      product: 'P',
      component: 'C',
      version: 'V',
      target_milestone: 'M1',
    });
  });

  it('falls back to the numeric ids when no names are given', () => {
    const out = toBugzillaBug(fullBug());

    expect(out).toMatchObject({ product: 3, component: 2, version: 1, target_milestone: 4 });
  });

  it('maps list rows (column vocabulary) through the same names', () => {
    const out = toBugzillaBug({
      id: 1,
      summary: 'x',
      status: 'NEW',
      priority: 'P3',
      assignee: 'a@x.io',
      product: 'P',
    });

    expect(out).toEqual({
      id: 1,
      summary: 'x',
      status: 'NEW',
      priority: 'P3',
      assigned_to: 'a@x.io',
      product: 'P',
    });
  });
});

describe('toBugzillaComment', () => {
  it('maps a comment row to the Bugzilla comment shape', () => {
    const out = toBugzillaComment(
      { id: 11, bugId: 5, authorEmail: 'r@x.io', text: 'hello', isPrivate: true, createdAt },
      3,
    );

    expect(out).toEqual({
      id: 11,
      bug_id: 5,
      count: 3,
      text: 'hello',
      creator: 'r@x.io',
      time: '2024-01-02T03:04:05.000Z',
      is_private: true,
      attachment_id: null,
      creation_time: '2024-01-02T03:04:05.000Z',
    });
  });
});

describe('toBugzillaAttachment', () => {
  it('maps attachment metadata to the Bugzilla attachment shape', () => {
    const out = toBugzillaAttachment({
      id: 8,
      bugId: 5,
      authorEmail: 'r@x.io',
      filename: 'a.txt',
      mimeType: 'text/plain',
      size: 12,
      isObsolete: true,
      createdAt,
    });

    expect(out).toEqual({
      id: 8,
      bug_id: 5,
      creator: 'r@x.io',
      file_name: 'a.txt',
      content_type: 'text/plain',
      size: 12,
      is_obsolete: true,
      summary: '',
      creation_time: '2024-01-02T03:04:05.000Z',
    });
  });
});

describe('toChanges / toBugzillaHistory', () => {
  const rows = [
    {
      field: 'summary',
      oldValue: 'old',
      newValue: 'new',
      actorEmail: 'a@x.io',
      createdAt,
      attachId: null,
    },
    {
      field: 'assigneeEmail',
      oldValue: 'x@x.io',
      newValue: 'y@x.io',
      actorEmail: 'a@x.io',
      createdAt,
      attachId: null,
    },
    {
      field: 'cf_foo',
      oldValue: null,
      newValue: 'v',
      actorEmail: 'a@x.io',
      createdAt: new Date(createdAt.getTime() + 500),
      attachId: null,
    },
  ];

  it('derives the Bugzilla changes object keyed by field name', () => {
    expect(toChanges(rows)).toEqual({
      summary: { removed: 'old', added: 'new' },
      assigned_to: { removed: 'x@x.io', added: 'y@x.io' },
      cf_foo: { removed: '', added: 'v' },
    });
  });

  it('groups activity rows into Bugzilla history entries by time and actor', () => {
    const history = toBugzillaHistory(5, rows);

    expect(history).toEqual({
      id: 5,
      alias: [],
      history: [
        {
          when: '2024-01-02T03:04:05.000Z',
          who: 'a@x.io',
          changes: [
            { field_name: 'summary', removed: 'old', added: 'new', attach_id: null },
            { field_name: 'assigned_to', removed: 'x@x.io', added: 'y@x.io', attach_id: null },
            { field_name: 'cf_foo', removed: '', added: 'v', attach_id: null },
          ],
        },
      ],
    });
  });

  it('keeps a new actor or a later time in a separate history entry', () => {
    const later = [
      ...rows,
      {
        field: 'status',
        oldValue: 'NEW',
        newValue: 'ASSIGNED',
        actorEmail: 'b@x.io',
        createdAt: new Date(createdAt.getTime() + 60_000),
        attachId: 7,
      },
    ];

    const { history } = toBugzillaHistory(5, later);

    expect(history).toHaveLength(2);
    expect(history[1]).toEqual({
      when: new Date(createdAt.getTime() + 60_000).toISOString(),
      who: 'b@x.io',
      changes: [{ field_name: 'status', removed: 'NEW', added: 'ASSIGNED', attach_id: 7 }],
    });
  });
});

describe('named-array wrappers', () => {
  it('wraps a bug list with total_matches', () => {
    expect(wrapBugList([{ id: 1 }, { id: 2 }], 9)).toEqual({
      bugs: [{ id: 1 }, { id: 2 }],
      total_matches: 9,
    });
  });

  it('wraps a single bug as a one-element bugs array', () => {
    expect(wrapBugs([{ id: 1 }])).toEqual({ bugs: [{ id: 1 }] });
  });

  it('wraps create results as {id}', () => {
    expect(wrapCreate(4)).toEqual({ id: 4 });
  });

  it('wraps update results as {bugs:[{id,last_change_time,changes,alias}]}', () => {
    expect(
      wrapUpdate(
        4,
        { summary: { removed: 'a', added: 'b' } },
        { last_change_time: 't', alias: [] },
      ),
    ).toEqual({
      bugs: [
        {
          id: 4,
          last_change_time: 't',
          changes: { summary: { removed: 'a', added: 'b' } },
          alias: [],
        },
      ],
    });
  });

  it('keys comments by bug id', () => {
    expect(wrapComments(5, [{ id: 1 }])).toEqual({
      bugs: { '5': { comments: [{ id: 1 }] } },
      comments: {},
    });
  });

  it('keys attachment lists by bug id', () => {
    expect(wrapAttachments(5, [{ id: 8 }])).toEqual({ bugs: { '5': [{ id: 8 }] } });
  });

  it('wraps users, products and fields in their named arrays', () => {
    expect(wrapUsers({ id: 1 })).toEqual({ users: [{ id: 1 }] });
    expect(wrapProducts([{ id: 1 }])).toEqual({ products: [{ id: 1 }] });
    expect(wrapFields([{ id: 1 }])).toEqual({ fields: [{ id: 1 }] });
  });
});

describe('toBugzillaUser / toBugzillaProduct / toBugzillaField', () => {
  it('maps a user to {id, name, email, can_login}', () => {
    expect(
      toBugzillaUser({ id: 1, email: 'u@x.io', locale: 'en', isActive: true, createdAt }),
    ).toEqual({ id: 1, name: 'u@x.io', email: 'u@x.io', can_login: true });
  });

  it('maps a product with its component/version/milestone name lists', () => {
    expect(
      toBugzillaProduct({
        id: 3,
        name: 'P',
        classificationId: 1,
        votesPerUser: 2,
        votesToConfirm: 3,
        components: [{ id: 2, name: 'C', productId: 3, defaultAssignee: 'd@x.io' }],
        versions: [{ id: 1, name: 'V', productId: 3 }],
        milestones: [{ id: 4, name: 'M', productId: 3 }],
      }),
    ).toEqual({
      id: 3,
      name: 'P',
      votes_per_user: 2,
      votes_to_confirm: 3,
      components: [{ id: 2, name: 'C' }],
      versions: [{ id: 1, name: 'V' }],
      milestones: [{ id: 4, name: 'M' }],
    });
  });

  it('maps a custom field to a Bugzilla field entry', () => {
    expect(
      toBugzillaField({
        id: 6,
        name: 'cf_foo',
        label: 'Foo',
        description: 'd',
        type: 'TEXT',
        sortkey: 1,
        isRequired: false,
        isActive: true,
        productIds: [],
        options: [],
      }),
    ).toEqual({
      id: 6,
      name: 'cf_foo',
      display_name: 'Foo',
      description: 'd',
      type: 'TEXT',
      is_custom: true,
      is_active: true,
      values: [],
    });
  });
});

describe('fromBugzillaBugInput', () => {
  it('maps Bugzilla field aliases onto the camelCase patch keys', () => {
    const { patch, names } = fromBugzillaBugInput({
      summary: 's',
      assigned_to: 'a@x.io',
      qa_contact: 'q@x.io',
      dupe_of: 9,
      target_milestone: 4,
      status: 'NEW',
    });

    expect(patch).toMatchObject({
      summary: 's',
      assigneeEmail: 'a@x.io',
      qaContactEmail: 'q@x.io',
      duplicateOfId: 9,
      targetMilestoneId: 4,
      status: 'NEW',
    });
    expect(names).toEqual({});
  });

  it('un-flattens top-level cf_* keys into customFields', () => {
    const { patch } = fromBugzillaBugInput({ cf_foo: 'bar', cf_baz: 1 });

    expect(patch).toEqual({ customFields: { cf_foo: 'bar', cf_baz: 1 } });
  });

  it('collects product/component/version names for route-side resolution', () => {
    const { patch, names } = fromBugzillaBugInput({ product: 'P', component: 'C', version: 'V' });

    expect(names).toEqual({ product: 'P', component: 'C', version: 'V' });
    expect(patch).not.toHaveProperty('productId');
  });

  it('accepts numeric ids for product/component/version directly', () => {
    const { patch, names } = fromBugzillaBugInput({ product: '3', component: 2, version: '1' });

    expect(patch).toMatchObject({ productId: 3, componentId: 2, versionId: 1 });
    expect(names).toEqual({});
  });

  it('drops unknown keys instead of forwarding them to the repositories', () => {
    const { patch } = fromBugzillaBugInput({ estimated_time: 4, foo: 'bar' });

    expect(patch).toEqual({});
  });
});

describe('formatLastChangeTime', () => {
  it('formats a UTC timestamp as YYYY-MM-DD HH:MM:SS (no milliseconds)', () => {
    expect(formatLastChangeTime(new Date('2024-02-02T03:04:05.678Z'))).toBe('2024-02-02 03:04:05');
  });

  it('truncates (does not round) sub-second precision', () => {
    expect(formatLastChangeTime(new Date('2024-02-02T03:04:05.999Z'))).toBe('2024-02-02 03:04:05');
  });
});

describe('applyFieldFilters', () => {
  const bug = { id: 5, summary: 's', status: 'NEW', alias: 'al' };

  it('projects to exactly the include_fields when given', () => {
    expect(applyFieldFilters(bug, ['id', 'summary'], undefined)).toEqual({ id: 5, summary: 's' });
  });

  it('treats _all and * as the full object', () => {
    expect(applyFieldFilters(bug, ['_all'], undefined)).toEqual(bug);
    expect(applyFieldFilters(bug, ['*'], undefined)).toEqual(bug);
    expect(applyFieldFilters(bug, undefined, undefined)).toEqual(bug);
  });

  it('drops exclude_fields from the full object', () => {
    expect(applyFieldFilters(bug, undefined, ['summary', 'alias'])).toEqual({
      id: 5,
      status: 'NEW',
    });
  });

  it('applies exclude_fields after include_fields', () => {
    expect(applyFieldFilters(bug, ['id', 'summary', 'status'], ['status'])).toEqual({
      id: 5,
      summary: 's',
    });
  });
});
