import { describe, expect, it } from 'vitest';
import {
  getPreferencesForUsers,
  setPreference,
} from '../../src/repositories/emailPreferenceRepository';
import { isDefaultEnabled } from '@typezilla/shared';
import { prisma } from '../../src/db';
import { createUser } from '../helpers/fixtures';

async function userWithPreference(
  event: 'FIELD_CHANGE' | 'COMMENT' | 'ATTACHMENT' | 'FLAG' | string,
) {
  const user = await createUser();
  await setPreference(user.id, event as 'FIELD_CHANGE', false);
  return user;
}

describe('Bugzilla preference persistence compatibility', () => {
  it.each([
    ['COMMENT', 2],
    ['ATTACHMENT', 3],
    ['ATTACHMENT', 4],
    ['FLAG', 100],
    ['FLAG', 101],
    ['FIELD_CHANGE', 0],
    ['FIELD_CHANGE', 8],
    ['FIELD_CHANGE', 10],
    ['FIELD_CHANGE', 50],
    ['FIELD_CHANGE', 51],
  ])('legacy %s opt-out suppresses numeric event %i', async (legacy, event) => {
    const user = await userWithPreference(legacy);
    expect(await getPreferencesForUsers([user.id], event, 2)).toEqual(new Set([user.id]));
  });

  it('honors a persisted composite relationship/event cell without requiring a legacy row', async () => {
    const user = await userWithPreference('2:5');
    expect(await getPreferencesForUsers([user.id], 5, 2)).toEqual(new Set([user.id]));
    expect(await getPreferencesForUsers([user.id], 5, 0)).toEqual(new Set());
  });

  it.each(
    [0, 1, 2, 3, 100].flatMap((rel) =>
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 50, 51, 100, 101].map((event) => [rel, event]),
    ),
  )(
    'falls back to the 5.2 matrix default for relationship %i / event %i when no row exists',
    async (rel, event) => {
      const user = await createUser();
      const out = await getPreferencesForUsers([user.id], event, rel);
      expect(out.has(user.id)).toBe(!isDefaultEnabled(rel, event));
    },
  );

  it('lets an explicit row override the matrix default in both directions', async () => {
    const user = await createUser();
    // Opt OUT of a default-enabled cell; opt IN to a default-disabled one.
    await setPreference(user.id, '2:2' as 'FIELD_CHANGE', false);
    await setPreference(user.id, '2:51' as 'FIELD_CHANGE', true);

    expect(await getPreferencesForUsers([user.id], 2, 2)).toEqual(new Set([user.id]));
    expect(await getPreferencesForUsers([user.id], 51, 2)).toEqual(new Set());
  });
});
