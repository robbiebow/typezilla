import { describe, expect, it, vi } from 'vitest';
import { mapBug } from '../../../../src/import/transform/bug';
import { collectWarnings } from './helpers';

// Bugzilla stores assigned_to/reporter/qa_contact as profiles.userid, so mapBug takes a
// userEmail(userid) lookup. product/component are source ids; version and milestone are value
// strings resolved within the TARGET product id.
const users: Record<number, string> = { 1: 'Rep@X.com', 2: ' Assignee@X.COM', 3: 'QA@x.com' };
const makeLookups = () => ({
  userEmail: (id: number) => users[id] ?? null,
  productId: (src: number) => (src === 10 ? 100 : null),
  componentId: (src: number) => (src === 20 ? 200 : null),
  versionId: (productId: number, value: string) =>
    productId === 100 && value === '1.0' ? 300 : null,
  milestoneId: (productId: number, name: string) =>
    productId === 100 && name === 'M1' ? 400 : null,
});

const row = {
  bug_id: 42,
  assigned_to: 2,
  bug_status: 'NEW',
  resolution: '',
  short_desc: 'Crash on save',
  op_sys: 'Linux',
  rep_platform: 'PC',
  priority: 'P2',
  bug_severity: 'major',
  product_id: 10,
  component_id: 20,
  version: '1.0',
  target_milestone: 'M1',
  reporter: 1,
  qa_contact: 3,
  status_whiteboard: 'wb',
  everconfirmed: 1,
  deadline: new Date('2026-03-04T00:00:00Z'),
  alias: 'crashy',
  creation_ts: new Date('2020-01-02T03:04:05Z'),
  delta_ts: new Date('2021-01-02T03:04:05Z'),
};

describe('mapBug', () => {
  it('preserves bug_id as the explicit id', () => {
    expect(mapBug(row, makeLookups()).id).toBe(42);
  });

  it('maps short_desc to summary', () => {
    expect(mapBug(row, makeLookups()).summary).toBe('Crash on save');
  });

  it('maps op_sys to os and rep_platform to hardware', () => {
    expect(mapBug(row, makeLookups())).toMatchObject({ os: 'Linux', hardware: 'PC' });
  });

  it('maps bug_severity to severity and keeps priority', () => {
    expect(mapBug(row, makeLookups())).toMatchObject({ severity: 'major', priority: 'P2' });
  });

  it('resolves reporter, assignee and qa contact userids to folded emails', () => {
    expect(mapBug(row, makeLookups())).toMatchObject({
      reporterEmail: 'rep@x.com',
      assigneeEmail: 'assignee@x.com',
      qaContactEmail: 'qa@x.com',
    });
  });

  it('maps a null qa_contact to a null qaContactEmail', () => {
    expect(mapBug({ ...row, qa_contact: null }, makeLookups()).qaContactEmail).toBeNull();
  });

  it('maps status through mapStatus (NEW to CONFIRMED)', () => {
    expect(mapBug(row, makeLookups()).status).toBe('CONFIRMED');
  });

  it('maps resolution through mapResolution and warns RESOLUTION_MAPPED for LATER', () => {
    const { warnings, warn } = collectWarnings();

    const bug = mapBug(
      { ...row, bug_status: 'RESOLVED', resolution: 'LATER' },
      makeLookups(),
      warn,
    );

    expect(bug.resolution).toBe('WONTFIX');
    expect(warnings).toMatchObject([{ code: 'RESOLUTION_MAPPED', entity: 'bug', sourceId: 42 }]);
  });

  it('maps an empty resolution to null', () => {
    expect(mapBug(row, makeLookups()).resolution).toBeNull();
  });

  it('resolves product, component and version ids through the lookups', () => {
    expect(mapBug(row, makeLookups())).toMatchObject({
      productId: 100,
      componentId: 200,
      versionId: 300,
    });
  });

  it('warns VERSION_UNKNOWN and returns a null versionId for an unknown version', () => {
    const { warnings, warn } = collectWarnings();

    const bug = mapBug({ ...row, version: 'nope' }, makeLookups(), warn);

    expect(bug.versionId).toBeNull();
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({ code: 'VERSION_UNKNOWN', entity: 'bug', sourceId: 42 });
    expect(warnings[0].message).toContain('nope');
  });

  it('resolves target_milestone by (product, name)', () => {
    expect(mapBug(row, makeLookups()).targetMilestoneId).toBe(400);
  });

  it("maps the Bugzilla default milestone '---' to null without a lookup", () => {
    const lookups = makeLookups();
    lookups.milestoneId = vi.fn(() => 1) as unknown as typeof lookups.milestoneId;

    const bug = mapBug({ ...row, target_milestone: '---' }, lookups);

    expect(bug.targetMilestoneId).toBeNull();
    expect(lookups.milestoneId).not.toHaveBeenCalled();
  });

  it('maps status_whiteboard to whiteboard and an empty one to null', () => {
    expect(mapBug(row, makeLookups()).whiteboard).toBe('wb');
    expect(mapBug({ ...row, status_whiteboard: '' }, makeLookups()).whiteboard).toBeNull();
  });

  it('keeps a Date deadline and maps a null deadline to null', () => {
    expect(mapBug(row, makeLookups()).deadline).toEqual(new Date('2026-03-04T00:00:00Z'));
    expect(mapBug({ ...row, deadline: null }, makeLookups()).deadline).toBeNull();
  });

  it('maps everconfirmed 0/1 to a boolean', () => {
    expect(mapBug(row, makeLookups()).everconfirmed).toBe(true);
    expect(mapBug({ ...row, everconfirmed: 0 }, makeLookups()).everconfirmed).toBe(false);
  });

  it('maps an empty alias to null and keeps a set one', () => {
    expect(mapBug(row, makeLookups()).alias).toBe('crashy');
    expect(mapBug({ ...row, alias: '' }, makeLookups()).alias).toBeNull();
  });

  it('maps creation_ts to createdAt and delta_ts to updatedAt', () => {
    expect(mapBug(row, makeLookups())).toMatchObject({
      createdAt: row.creation_ts,
      updatedAt: row.delta_ts,
    });
  });

  it('ignores cf_* columns (they never appear in the output)', () => {
    const bug = mapBug({ ...row, cf_foo: 'x', cf_bar: 1 } as typeof row, makeLookups());

    expect(Object.keys(bug).filter((k) => k.startsWith('cf_'))).toEqual([]);
    expect(JSON.stringify(bug)).not.toContain('"x"');
  });
});
