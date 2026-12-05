import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACTIVITY_FIELD_NAMES, mapActivity } from '../../../../src/import/transform/activity';
import { UPDATABLE_FIELDS } from '../../../../src/repositories/bugRepository';
import { collectWarnings } from './helpers';

// bugs_activity.who is a userid and fieldid points at fielddefs, so both are lookups.
const fields: Record<number, string> = {
  1: 'bug_status',
  2: 'assigned_to',
  3: 'cc',
  4: 'short_desc',
  5: 'attachments.isobsolete',
  6: 'flagtypes.name',
  7: 'cf_custom',
  8: 'blocked',
};
const lookups = {
  userEmail: (id: number) => (id === 9 ? 'Actor@X.com' : null),
  fieldName: (id: number) => fields[id],
};
const row = (over: Record<string, unknown> = {}) => ({
  id: 1,
  bug_id: 42,
  attach_id: null,
  who: 9,
  bug_when: new Date('2020-01-01T00:00:00Z'),
  fieldid: 4,
  added: 'new',
  removed: 'old',
  ...over,
});

describe('mapActivity', () => {
  it('returns the BugActivity shape with folded actor and old/new from removed/added', () => {
    expect(mapActivity(row(), lookups)).toEqual({
      bugId: 42,
      actorEmail: 'actor@x.com',
      field: 'summary',
      oldValue: 'old',
      newValue: 'new',
      attachId: null,
      createdAt: new Date('2020-01-01T00:00:00Z'),
    });
  });

  it('keeps attach_id as attachId', () => {
    expect(mapActivity(row({ attach_id: 77 }), lookups).attachId).toBe(77);
  });

  it('maps empty added and removed strings to null', () => {
    expect(mapActivity(row({ added: '', removed: '' }), lookups)).toMatchObject({
      oldValue: null,
      newValue: null,
    });
  });

  it('maps bug_status to status', () => {
    expect(mapActivity(row({ fieldid: 1 }), lookups).field).toBe('status');
  });

  it('case-folds email values for assigned_to', () => {
    expect(
      mapActivity(row({ fieldid: 2, added: 'New@X.com', removed: ' Old@X.com' }), lookups),
    ).toMatchObject({ field: 'assigneeEmail', newValue: 'new@x.com', oldValue: 'old@x.com' });
  });

  it('case-folds email values for cc', () => {
    expect(mapActivity(row({ fieldid: 3, added: 'Cc@X.com', removed: '' }), lookups)).toMatchObject(
      { field: 'cc', newValue: 'cc@x.com', oldValue: null },
    );
  });

  it('does not fold the case of non-email fields', () => {
    expect(mapActivity(row({ added: 'MiXed' }), lookups).newValue).toBe('MiXed');
  });

  it('maps attachments.isobsolete to attachment.isobsolete and keeps the 0/1 values', () => {
    expect(
      mapActivity(row({ fieldid: 5, attach_id: 77, added: '1', removed: '0' }), lookups),
    ).toMatchObject({ field: 'attachment.isobsolete', newValue: '1', oldValue: '0', attachId: 77 });
  });

  it("maps flagtypes.name to the M1 'flag:<name>' convention with the status char as the value", () => {
    expect(
      mapActivity(row({ fieldid: 6, added: 'review+', removed: 'review?' }), lookups),
    ).toMatchObject({ field: 'flag:review', newValue: '+', oldValue: '?' });
  });

  it('drops a requestee from a flag value', () => {
    expect(
      mapActivity(row({ fieldid: 6, added: 'review?(Bob@x.com)', removed: '' }), lookups),
    ).toMatchObject({ field: 'flag:review', newValue: '?', oldValue: null });
  });

  it('keeps an unmapped field name verbatim and warns UNKNOWN_ACTIVITY_FIELD', () => {
    const { warnings, warn } = collectWarnings();

    const out = mapActivity(row({ id: 31, fieldid: 7 }), lookups, warn);

    expect(out.field).toBe('cf_custom');
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({
      code: 'UNKNOWN_ACTIVITY_FIELD',
      entity: 'bugs_activity',
      sourceId: 31,
    });
    expect(warnings[0].message).toContain('cf_custom');
  });

  it('does not warn for a mapped field', () => {
    const { warnings, warn } = collectWarnings();
    mapActivity(row(), lookups, warn);

    expect(warnings).toEqual([]);
  });
});

describe('ACTIVITY_FIELD_NAMES consistency with the M1 repositories', () => {
  const repo = (f: string) =>
    readFileSync(resolve(__dirname, '../../../../src/repositories', f), 'utf8');

  it('maps onto every field in the bug repository UPDATABLE_FIELDS', () => {
    const updatable: string[] = [...UPDATABLE_FIELDS];

    expect(updatable.length).toBeGreaterThan(5);
    expect(Object.values(ACTIVITY_FIELD_NAMES)).toEqual(expect.arrayContaining(updatable));
  });

  it.each([
    ['bug_status', 'status'],
    ['short_desc', 'summary'],
    ['bug_severity', 'severity'],
    ['priority', 'priority'],
    ['resolution', 'resolution'],
    ['dup_id', 'duplicateOfId'],
    ['assigned_to', 'assigneeEmail'],
    ['qa_contact', 'qaContactEmail'],
    ['status_whiteboard', 'whiteboard'],
    ['target_milestone', 'targetMilestoneId'],
    ['alias', 'alias'],
    ['deadline', 'deadline'],
    ['everconfirmed', 'everconfirmed'],
    ['keywords', 'keywords'],
    ['cc', 'cc'],
    ['dependson', 'dependson'],
    ['blocked', 'blocks'],
    ['attachments.isobsolete', 'attachment.isobsolete'],
  ])('maps %s to %s', (source, target) => {
    expect(ACTIVITY_FIELD_NAMES[source]).toBe(target);
  });

  // Quote-style-agnostic: the repos must write the literal activity field the
  // table targets, but which quote character wraps it is prettier's business.
  it.each([
    ['bugRepository.ts', '"everconfirmed"', /["']everconfirmed["']/],
    ['bugRepository.ts', '"keywords"', /["']keywords["']/],
    ['bugCcRepository.ts', "'cc'", /["']cc["']/],
    ['dependencyRepository.ts', "'blocks'", /["']blocks["']/],
    ['dependencyRepository.ts', "'dependson'", /["']dependson["']/],
    ['attachmentRepository.ts', '"attachment.isobsolete"', /["']attachment\.isobsolete["']/],
    ['flagRepository.ts', '`flag:${', /[`"']flag:\$\{/],
  ])('%s still writes the literal %s that the table targets', (file, literal, pattern) => {
    expect(repo(file)).toMatch(pattern);
  });
});
