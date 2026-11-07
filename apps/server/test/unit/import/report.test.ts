import { describe, expect, it } from 'vitest';
import { ReportBuilder } from '../../../src/import/report';

const warning = (code: string, sourceId = 1, entity = 'bug') => ({
  code,
  entity,
  sourceId,
  message: `${code} on ${entity} ${sourceId}`,
});

describe('ReportBuilder', () => {
  it('builds an empty report that records dryRun=false', () => {
    const report = new ReportBuilder({ dryRun: false }).build();

    expect(report).toEqual({ dryRun: false, entities: {}, warnings: [], warningCounts: {} });
  });

  it('records dryRun=true', () => {
    expect(new ReportBuilder({ dryRun: true }).build().dryRun).toBe(true);
  });

  it('counts read rows for one call as 1 by default', () => {
    const rb = new ReportBuilder({ dryRun: false });
    rb.read('bug');

    expect(rb.build().entities.bug).toEqual({ read: 1, written: 0, skipped: 0 });
  });

  it('adds an explicit count to read, written and skipped', () => {
    const rb = new ReportBuilder({ dryRun: false });
    rb.read('bug', 10);
    rb.written('bug', 7);
    rb.skipped('bug', 3);

    expect(rb.build().entities.bug).toEqual({ read: 10, written: 7, skipped: 3 });
  });

  it('accumulates repeated calls', () => {
    const rb = new ReportBuilder({ dryRun: false });
    rb.written('user');
    rb.written('user');
    rb.written('user', 5);

    expect(rb.build().entities.user!.written).toBe(7);
  });

  it('keeps counters of different entities separate', () => {
    const rb = new ReportBuilder({ dryRun: false });
    rb.read('bug', 2);
    rb.read('comment', 9);

    const { entities } = rb.build();
    expect(entities.bug!.read).toBe(2);
    expect(entities.comment!.read).toBe(9);
  });

  it('appends a warning with code, entity, sourceId and message', () => {
    const rb = new ReportBuilder({ dryRun: false });
    const w = warning('ORPHAN_ROW', 42, 'dependency');
    rb.warn(w);

    expect(rb.build().warnings).toEqual([w]);
  });

  it('keeps warnings in insertion order', () => {
    const rb = new ReportBuilder({ dryRun: false });
    rb.warn(warning('A', 1));
    rb.warn(warning('B', 2));
    rb.warn(warning('A', 3));

    expect(rb.build().warnings.map((w) => w.sourceId)).toEqual([1, 2, 3]);
  });

  it('aggregates warningCounts by code', () => {
    const rb = new ReportBuilder({ dryRun: false });
    rb.warn(warning('ORPHAN_ROW', 1));
    rb.warn(warning('RESOLUTION_MAPPED', 2));
    rb.warn(warning('ORPHAN_ROW', 3));

    expect(rb.build().warningCounts).toEqual({ ORPHAN_ROW: 2, RESOLUTION_MAPPED: 1 });
  });

  it('does not alias internal state: a later write does not change an earlier build', () => {
    const rb = new ReportBuilder({ dryRun: false });
    rb.written('bug');
    const first = rb.build();
    rb.written('bug');

    expect(first.entities.bug!.written).toBe(1);
  });
});
