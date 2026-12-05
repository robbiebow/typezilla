import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { WatchError } from '../../src/errors';
import {
  addWatch,
  getWatching,
  getWatchers,
  removeWatch,
} from '../../src/repositories/watchUserRepository';
import { createUser } from '../helpers/fixtures';

describe('watchUserRepository', () => {
  it("returns the watcher's email from getWatchers of the watched user", async () => {
    const a = await createUser({ email: 'a@x.io' });
    const b = await createUser({ email: 'b@x.io' });

    await addWatch(a.id, b.id);

    expect(await getWatchers(b.id)).toEqual(['a@x.io']);
  });

  it('rejects watching yourself with WatchError', async () => {
    const a = await createUser();

    await expect(addWatch(a.id, a.id)).rejects.toBeInstanceOf(WatchError);
    expect(await prisma.watchUser.count()).toBe(0);
  });

  it('is idempotent for a duplicate addWatch', async () => {
    const a = await createUser({ email: 'a@x.io' });
    const b = await createUser({ email: 'b@x.io' });
    await addWatch(a.id, b.id);

    await expect(addWatch(a.id, b.id)).resolves.not.toThrow();

    expect(await getWatchers(b.id)).toEqual(['a@x.io']);
  });

  it('removes a watch', async () => {
    const a = await createUser();
    const b = await createUser();
    await addWatch(a.id, b.id);

    await removeWatch(a.id, b.id);

    expect(await getWatchers(b.id)).toEqual([]);
  });

  it('returns [] for a user nobody watches', async () => {
    const a = await createUser();

    expect(await getWatchers(a.id)).toEqual([]);
  });

  it('getWatching lists the ids a user watches', async () => {
    const a = await createUser();
    const b = await createUser();

    expect(await getWatching(a.id)).toEqual([]);
    await addWatch(a.id, b.id);
    expect(await getWatching(a.id)).toEqual([b.id]);
  });
});
