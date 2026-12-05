import { describe, expect, it } from 'vitest';
import {
  flattenGroups,
  mapControlValue,
  mapGroup,
  mapGroupName,
} from '../../../../src/import/transform/groups';
import { collectWarnings } from './helpers';

const ug = (user_id: number, group_id: number, isbless = 0, grant_type = 0) => ({
  user_id,
  group_id,
  isbless,
  grant_type,
});
const gg = (member_id: number, grantor_id: number, grant_type = 0) => ({
  member_id,
  grantor_id,
  grant_type,
});
const groupsOf = (m: Map<number, number[]>, user: number) =>
  [...(m.get(user) ?? [])].sort((a, b) => a - b);

describe('flattenGroups (returns Map<userId, sorted groupIds>)', () => {
  it('returns direct memberships', () => {
    const m = flattenGroups([ug(1, 10), ug(1, 11), ug(2, 10)], []);

    expect(groupsOf(m, 1)).toEqual([10, 11]);
    expect(groupsOf(m, 2)).toEqual([10]);
  });

  it('adds groups reached through group_group_map', () => {
    const m = flattenGroups([ug(1, 10)], [gg(10, 20)]);

    expect(groupsOf(m, 1)).toEqual([10, 20]);
  });

  it('follows group_group_map transitively', () => {
    const m = flattenGroups([ug(1, 10)], [gg(10, 20), gg(20, 30)]);

    expect(groupsOf(m, 1)).toEqual([10, 20, 30]);
  });

  it('terminates on a cycle and includes each group once', () => {
    const m = flattenGroups([ug(1, 10)], [gg(10, 20), gg(20, 10)]);

    expect(groupsOf(m, 1)).toEqual([10, 20]);
  });

  it('ignores group_group_map rows whose grant_type is not 0', () => {
    const m = flattenGroups([ug(1, 10)], [gg(10, 20, 1), gg(10, 30, 2)]);

    expect(groupsOf(m, 1)).toEqual([10]);
  });

  it('ignores user_group_map rows that are bless grants or not direct (grant_type != 0)', () => {
    const m = flattenGroups([ug(1, 10, 1, 0), ug(1, 11, 0, 1), ug(1, 12, 0, 2)], []);

    expect(groupsOf(m, 1)).toEqual([]);
  });

  it('does not grant a user groups they only relate to as a grantor', () => {
    const m = flattenGroups([ug(1, 20)], [gg(10, 20)]);

    expect(groupsOf(m, 1)).toEqual([20]);
  });
});

describe('mapGroupName', () => {
  it("renames the default 'insidergroup' to 'insider'", () => {
    expect(mapGroupName('insidergroup')).toBe('insider');
  });

  it('renames the configured insider group', () => {
    expect(mapGroupName('staff', 'staff')).toBe('insider');
  });

  it('does not rename the default name when another group is configured', () => {
    expect(mapGroupName('insidergroup', 'staff')).toBe('insidergroup');
  });

  it.each(['admin', 'editbugs', 'devs'])('passes %s through', (name) => {
    expect(mapGroupName(name)).toBe(name);
  });
});

describe('mapGroup', () => {
  const row = { id: 3, name: 'insidergroup', description: 'd', isbuggroup: 1, userregexp: '' };

  it('returns the source id and the mapped name', () => {
    expect(mapGroup(row, 'insidergroup')).toMatchObject({ sourceId: 3, name: 'insider' });
  });

  it('warns GROUP_REGEX_IGNORED when userregexp is set', () => {
    const { warnings, warn } = collectWarnings();

    mapGroup({ ...row, userregexp: '@example\\.com$' }, 'insidergroup', warn);

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({
      code: 'GROUP_REGEX_IGNORED',
      entity: 'group',
      sourceId: 3,
    });
  });

  it('does not warn when userregexp is empty', () => {
    const { warnings, warn } = collectWarnings();
    mapGroup(row, 'insidergroup', warn);

    expect(warnings).toEqual([]);
  });
});

describe('mapControlValue (VisibilityControl has Open, not Default)', () => {
  it.each([
    [0, 'NA'],
    [1, 'Shown'],
    [2, 'Open'],
    [3, 'Mandatory'],
  ])('maps %i to %s', (n, v) => {
    expect(mapControlValue(n, { entity: 'group_control', sourceId: 1 })).toBe(v);
  });

  it('maps an unknown value to Open and warns CONTROL_VALUE_UNKNOWN', () => {
    const { warnings, warn } = collectWarnings();

    const out = mapControlValue(9, { entity: 'group_control', sourceId: 5 }, warn);

    expect(out).toBe('Open');
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({
      code: 'CONTROL_VALUE_UNKNOWN',
      entity: 'group_control',
      sourceId: 5,
    });
  });
});
