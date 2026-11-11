import { canSeeComment } from '@typezilla/shared';
import { describe, expect, it } from 'vitest';

describe('canSeeComment', () => {
  it.each<[string, number[], boolean, number | null, boolean]>([
    ['public, no groups', [], false, 9, true],
    ['public, insider group absent', [], false, null, true],
    ['public, insider member', [9], false, 9, true],
    ['private, insider member', [1, 9], true, 9, true],
    ['private, non-insider', [1], true, 9, false],
    ['private, no groups', [], true, 9, false],
    ['private, insider group absent (null), member of others', [1, 9], true, null, false],
    ['private, insider group absent (null), no groups', [], true, null, false],
  ])('%s', (_name, groups, isPrivate, insiderGroupId, expected) => {
    expect(canSeeComment(groups, isPrivate, insiderGroupId)).toBe(expected);
  });
});
