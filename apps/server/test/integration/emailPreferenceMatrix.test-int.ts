import { describe, expect, it } from 'vitest';
import { getPreferencesForUsers, setPreference } from '../../src/repositories/emailPreferenceRepository';
import { prisma } from '../../src/db';
import { createUser } from '../helpers/fixtures';

async function userWithPreference(event: 'FIELD_CHANGE' | 'COMMENT' | 'ATTACHMENT' | 'FLAG' | string) {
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
});
