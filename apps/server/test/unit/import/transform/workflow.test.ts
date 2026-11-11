import { describe, expect, it } from 'vitest';
import { BugStatus, Resolution } from '@typezilla/shared';
import { mapResolution, mapStatus } from '../../../../src/import/transform/workflow';
import { collectWarnings } from './helpers';

const ctx = { entity: 'bug', sourceId: 7 };

describe('mapStatus', () => {
  it.each([
    ['NEW', 'CONFIRMED'],
    ['ASSIGNED', 'IN_PROGRESS'],
  ])('maps Bugzilla %s to %s', (from, to) => {
    expect(mapStatus(from, ctx)).toBe(to);
  });

  // The BugStatus enum already has REOPENED and CLOSED (brief assumed it did not).
  it.each(Object.values(BugStatus))('keeps the Typezilla status %s unchanged', (s) => {
    expect(mapStatus(s, ctx)).toBe(s);
  });

  it('maps every output to a valid BugStatus', () => {
    const outs = ['NEW', 'ASSIGNED', 'REOPENED', 'CLOSED', 'RESOLVED'].map((s) => mapStatus(s, ctx));

    expect(outs.every((o) => Object.values(BugStatus).includes(o as never))).toBe(true);
  });

  it('keeps an unknown status verbatim and warns STATUS_UNKNOWN with the original value', () => {
    const { warnings, warn } = collectWarnings();

    const out = mapStatus('WEIRD', ctx, warn);

    expect(out).toBe('WEIRD');
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({ code: 'STATUS_UNKNOWN', entity: 'bug', sourceId: 7 });
    expect(warnings[0].message).toContain('WEIRD');
  });

  it('does not warn for a known status', () => {
    const { warnings, warn } = collectWarnings();
    mapStatus('NEW', ctx, warn);

    expect(warnings).toEqual([]);
  });
});

describe('mapResolution', () => {
  it.each(Object.values(Resolution))('keeps the known resolution %s unchanged without a warning', (r) => {
    const { warnings, warn } = collectWarnings();

    expect(mapResolution(r, ctx, warn)).toBe(r);
    expect(warnings).toEqual([]);
  });

  it.each(['LATER', 'REMIND', 'CUSTOMRES'])('maps %s to WONTFIX with RESOLUTION_MAPPED carrying the original', (r) => {
    const { warnings, warn } = collectWarnings();

    const out = mapResolution(r, ctx, warn);

    expect(out).toBe('WONTFIX');
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({ code: 'RESOLUTION_MAPPED', entity: 'bug', sourceId: 7 });
    expect(warnings[0].message).toContain(r);
  });

  it.each(['', null, undefined])('maps the empty resolution %j to null without a warning', (r) => {
    const { warnings, warn } = collectWarnings();

    expect(mapResolution(r, ctx, warn)).toBeNull();
    expect(warnings).toEqual([]);
  });
});
