import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import {
  getPreferences,
  getPreferencesForUsers,
  setPreference,
} from '../../src/repositories/emailPreferenceRepository';
import { createUser } from '../helpers/fixtures';

describe('emailPreferenceRepository', () => {
  it('returns all five events as true when no rows exist', async () => {
    const u = await createUser();

    expect(await getPreferences(u.id)).toEqual({
      COMMENT: true,
      FIELD_CHANGE: true,
      ATTACHMENT: true,
      FLAG: true,
      WHINE: true,
    });
  });

  it('turns off only the event that was set to false', async () => {
    const u = await createUser();

    await setPreference(u.id, 'COMMENT', false);

    expect(await getPreferences(u.id)).toEqual({
      COMMENT: false,
      FIELD_CHANGE: true,
      ATTACHMENT: true,
      FLAG: true,
      WHINE: true,
    });
  });

  it('upserts instead of duplicating when the same event is set again', async () => {
    const u = await createUser();
    await setPreference(u.id, 'COMMENT', false);

    await setPreference(u.id, 'COMMENT', true);

    expect((await getPreferences(u.id)).COMMENT).toBe(true);
    expect(await prisma.emailPreference.count({ where: { userId: u.id } })).toBe(1);
  });
});

describe('getPreferencesForUsers (M10b)', () => {
  it('returns only the ids of users who disabled the event', async () => {
    const a = await createUser();
    const b = await createUser();
    const c = await createUser();
    await setPreference(a.id, 'FLAG', false);
    await setPreference(b.id, 'COMMENT', false);

    const out = await getPreferencesForUsers([a.id, b.id, c.id], 'FLAG');

    expect([...out]).toEqual([a.id]);
  });
});
