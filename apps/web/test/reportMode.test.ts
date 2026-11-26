/**
 * Contract: the /reports page defaults to the grouped-count report (M4 Wave B
 * behavior); the cross-tab is reachable only via an explicit `reportType=table`.
 */
import { describe, expect, it } from 'vitest';
import { resolveReportMode } from '../src/lib/reportMode';

describe('resolveReportMode', () => {
  it('defaults to count when no reportType is given', () => {
    expect(resolveReportMode({})).toBe('count');
    expect(resolveReportMode({ reportType: undefined })).toBe('count');
  });

  it('keeps legacy groupBy links on the count report', () => {
    expect(resolveReportMode({ groupBy: 'status' })).toBe('count');
  });

  it('honours an explicit count mode', () => {
    expect(resolveReportMode({ reportType: 'count' })).toBe('count');
    expect(resolveReportMode({ reportType: 'count', groupBy: 'status' })).toBe('count');
  });

  it('honours an explicit table mode', () => {
    expect(resolveReportMode({ reportType: 'table' })).toBe('table');
  });

  it('treats unknown values as count', () => {
    expect(resolveReportMode({ reportType: 'bogus' })).toBe('count');
  });
});
