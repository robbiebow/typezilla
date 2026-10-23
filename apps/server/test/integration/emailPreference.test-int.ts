import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { getPreferences, setPreference } from '../../src/repositories/emailPreferenceRepository';
import { createUser } from '../helpers/fixtures';

describe('emailPreferenceRepository', () => {
  it('returns all four events as true when no rows exist', async () => {
    const u = await createUser();

    expect(await getPreferences(u.id)).toEqual({
      COMMENT: true,
      FIELD_CHANGE: true,
      ATTACHMENT: true,
      FLAG: true,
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
