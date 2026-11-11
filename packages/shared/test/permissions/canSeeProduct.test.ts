import { canSeeProduct, type ProductGroupControlRecord } from '@typezilla/shared';
import { describe, expect, it } from 'vitest';

const row = (over: Partial<ProductGroupControlRecord> = {}): ProductGroupControlRecord => ({
  groupId: 1,
  memberControl: 'NA',
  otherControl: 'NA',
  entry: false,
  canConfirm: false,
  editBugs: false,
  ...over,
});

describe('canSeeProduct', () => {
  it.each<[string, number[], ProductGroupControlRecord[], boolean]>([
    ['no controls', [1], [], true],
    ['no controls and no groups', [], [], true],
    ['all rows NA, member', [1], [row()], true],
    ['all rows NA, non-member', [2], [row()], true],
    ['all rows NA, empty groups', [], [row(), row({ groupId: 2 })], true],
    ['member, memberControl Open', [1], [row({ memberControl: 'Open' })], true],
    ['member, memberControl Shown', [1], [row({ memberControl: 'Shown' })], true],
    ['member, memberControl Mandatory', [1], [row({ memberControl: 'Mandatory' })], true],
    ['non-member, otherControl Open', [2], [row({ otherControl: 'Open' })], true],
    ['non-member, otherControl Shown', [2], [row({ otherControl: 'Shown' })], true],
    ['non-member, otherControl Mandatory', [2], [row({ otherControl: 'Mandatory' })], false],
    [
      'non-member, memberControl Mandatory (must be a member)',
      [2],
      [row({ memberControl: 'Mandatory' })],
      false,
    ],
    [
      // Simplified model: non-member is blocked if EITHER control is Mandatory.
      // Stock Bugzilla would allow this (otherControl=Open governs non-members);
      // we deliberately use the stricter rule — see permissions/index.ts.
      'non-member, memberControl Mandatory even though otherControl Open (simplified: blocked)',
      [2],
      [row({ memberControl: 'Mandatory', otherControl: 'Open' })],
      false,
    ],
    ['empty groups, memberControl Mandatory', [], [row({ memberControl: 'Mandatory' })], false],
    ['empty groups, otherControl Open', [], [row({ otherControl: 'Open' })], true],
    ['empty groups, otherControl Mandatory', [], [row({ otherControl: 'Mandatory' })], false],
    [
      'mixed: member of Mandatory group 1, other group 2 Open',
      [1],
      [row({ memberControl: 'Mandatory' }), row({ groupId: 2, otherControl: 'Open' })],
      true,
    ],
    [
      'mixed: member of group 1 only, group 2 Mandatory for members',
      [1],
      [row({ memberControl: 'Open' }), row({ groupId: 2, memberControl: 'Mandatory' })],
      false,
    ],
    [
      'mixed: member of both Mandatory groups',
      [1, 2],
      [row({ memberControl: 'Mandatory' }), row({ groupId: 2, memberControl: 'Mandatory' })],
      true,
    ],
    [
      'mixed: non-member, one Open and one Mandatory otherControl',
      [3],
      [row({ otherControl: 'Open' }), row({ groupId: 2, otherControl: 'Mandatory' })],
      false,
    ],
  ])('%s', (_name, groups, controls, expected) => {
    expect(canSeeProduct(groups, controls)).toBe(expected);
  });
});
