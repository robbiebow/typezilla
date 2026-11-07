import { describe, expect, it } from 'vitest';
import { InMemoryImportMap } from '../../../src/import/importMap';

describe('InMemoryImportMap', () => {
  it('looks up an unrecorded id as null', async () => {
    expect(await new InMemoryImportMap().lookup('user', 1)).toBeNull();
  });

  it('looks up a recorded id as its targetId', async () => {
    const map = new InMemoryImportMap();
    await map.record('user', 1, 100);

    expect(await map.lookup('user', 1)).toBe(100);
  });

  it('reports has=false before and has=true after record', async () => {
    const map = new InMemoryImportMap();
    const before = await map.has('group', 5);
    await map.record('group', 5, 9);

    expect([before, await map.has('group', 5)]).toEqual([false, true]);
  });

  it('keeps entities separate for the same sourceId', async () => {
    const map = new InMemoryImportMap();
    await map.record('user', 1, 10);
    await map.record('group', 1, 20);

    expect([await map.lookup('user', 1), await map.lookup('group', 1)]).toEqual([10, 20]);
  });

  it('treats a targetId of 0 as present, not missing', async () => {
    const map = new InMemoryImportMap();
    await map.record('user', 1, 0);

    expect(await map.lookup('user', 1)).toBe(0);
    expect(await map.has('user', 1)).toBe(true);
  });

  it('loadAll returns a Map of sourceId to targetId for one entity', async () => {
    const map = new InMemoryImportMap();
    await map.record('user', 1, 10);
    await map.record('user', 2, 20);
    await map.record('group', 1, 99);

    const all = await map.loadAll('user');

    expect(all).toBeInstanceOf(Map);
    expect([...all.entries()].sort()).toEqual([
      [1, 10],
      [2, 20],
    ]);
  });

  it('loadAll returns an empty Map for an entity with no rows', async () => {
    expect((await new InMemoryImportMap().loadAll('bug')).size).toBe(0);
  });

  it('loadAll returns a copy: mutating it does not change the map', async () => {
    const map = new InMemoryImportMap();
    await map.record('user', 1, 10);
    (await map.loadAll('user')).set(2, 20);

    expect(await map.has('user', 2)).toBe(false);
  });
});
