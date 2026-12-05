import {
  canConfirmBug,
  canEditBug,
  canEnterBug,
  type ProductGroupControlRecord,
} from '@typezilla/shared';
import { describe, expect, it } from 'vitest';

type Flag = 'entry' | 'canConfirm' | 'editBugs';

const row = (
  groupId: number,
  over: Partial<ProductGroupControlRecord> = {},
): ProductGroupControlRecord => ({
  groupId,
  memberControl: 'NA',
  otherControl: 'NA',
  entry: false,
  canConfirm: false,
  editBugs: false,
  ...over,
});

describe.each<[string, Flag, typeof canEnterBug]>([
  ['canEnterBug', 'entry', canEnterBug],
  ['canConfirmBug', 'canConfirm', canConfirmBug],
  ['canEditBug', 'editBugs', canEditBug],
])('%s', (_name, flag, fn) => {
  it('is true when there are no control rows', () => {
    expect(fn([], [])).toBe(true);
  });

  it('is true when the flag is false on every row', () => {
    expect(fn([], [row(1), row(2)])).toBe(true);
  });

  it('is true for a member of the group with the flag', () => {
    expect(fn([1], [row(1, { [flag]: true })])).toBe(true);
  });

  it('is false for a user not in the group with the flag', () => {
    expect(fn([2], [row(1, { [flag]: true })])).toBe(false);
  });

  it('is false for a user with no groups when a row has the flag', () => {
    expect(fn([], [row(1, { [flag]: true })])).toBe(false);
  });

  it('is true when the user is in any one of several flagged groups', () => {
    const controls = [row(1, { [flag]: true }), row(2, { [flag]: true })];
    expect(fn([2], controls)).toBe(true);
  });

  it('ignores membership in groups whose flag is false', () => {
    const controls = [row(1, { [flag]: true }), row(2)];
    expect(fn([2], controls)).toBe(false);
  });
});
