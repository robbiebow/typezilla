/**
 * M5 component watching: `ComponentWatch` rows (legacy `component_watch`,
 * imported by the M5 writer) resolve to bugmail watchers per component.
 * - add is idempotent and re-adding updates the flag-requests-only preference.
 * - remove is idempotent.
 * - `getComponentWatchers` returns each watcher exactly once: the union over
 *   the requested components is de-duplicated case-insensitively by email,
 *   so a user watching two of the requested components appears once.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import {
  addComponentWatch,
  getComponentWatchers,
  listComponentWatches,
  removeComponentWatch,
} from '../../src/repositories/componentWatchRepository';
import { createProduct, createComponent, createUser } from '../helpers/fixtures';

beforeEach(async () => {
  await prisma.componentWatch.deleteMany();
});

describe('component watch repository (M5)', () => {
  it('adds a watch idempotently and updates the preference on re-add', async () => {
    const product = await createProduct('P');
    const component = await createComponent(product.id, 'C');
    const user = await createUser();

    await addComponentWatch(user.id, component.id, false);
    await addComponentWatch(user.id, component.id, false);
    await addComponentWatch(user.id, component.id, true);

    const rows = await prisma.componentWatch.findMany({ where: { componentId: component.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      userId: user.id,
      componentId: component.id,
      flagRequestsOnly: true,
    });

    await removeComponentWatch(user.id, component.id);
    await removeComponentWatch(user.id, component.id);
    expect(await prisma.componentWatch.findMany()).toHaveLength(0);
  });

  it("lists the user's watches with product and component names", async () => {
    const product = await createProduct('P');
    const first = await createComponent(product.id, 'C1');
    const second = await createComponent(product.id, 'C2');
    const user = await createUser();

    await addComponentWatch(user.id, second.id, true);
    await addComponentWatch(user.id, first.id, false);

    const watches = await listComponentWatches(user.id);
    expect(watches).toEqual([
      {
        componentId: first.id,
        flagRequestsOnly: false,
        component: { id: first.id, name: 'C1' },
        product: { id: product.id, name: 'P' },
      },
      {
        componentId: second.id,
        flagRequestsOnly: true,
        component: { id: second.id, name: 'C2' },
        product: { id: product.id, name: 'P' },
      },
    ]);

    // Other users\' watches never leak into the listing.
    const other = await createUser();
    await addComponentWatch(other.id, first.id, false);
    expect((await listComponentWatches(user.id)).map((w) => w.componentId)).toEqual([
      first.id,
      second.id,
    ]);
  });

  it('resolves watchers with their flag-requests-only preference', async () => {
    const product = await createProduct('P');
    const component = await createComponent(product.id, 'C');
    const full = await createUser({ email: 'full@x.io' });
    const flagsOnly = await createUser({ email: 'flags@x.io' });

    await addComponentWatch(full.id, component.id, false);
    await addComponentWatch(flagsOnly.id, component.id, true);

    expect(await getComponentWatchers([component.id])).toEqual([
      { email: 'full@x.io', flagRequestsOnly: false },
      { email: 'flags@x.io', flagRequestsOnly: true },
    ]);
  });

  it('de-duplicates watchers case-insensitively across the requested components', async () => {
    const product = await createProduct('P');
    const first = await createComponent(product.id, 'C1');
    const second = await createComponent(product.id, 'C2');
    // One user watches both components, another watches only the second.
    const both = await createUser({ email: 'both@x.io' });
    const secondOnly = await createUser({ email: 'second@x.io' });

    await addComponentWatch(both.id, first.id, false);
    await addComponentWatch(both.id, second.id, false);
    await addComponentWatch(secondOnly.id, second.id, false);

    // The union must list `both@x.io` exactly once, with no duplicate emails.
    const watchers = await getComponentWatchers([first.id, second.id]);
    expect(watchers).toEqual([
      { email: 'both@x.io', flagRequestsOnly: false },
      { email: 'second@x.io', flagRequestsOnly: false },
    ]);
    const keys = watchers.map((w) => w.email.toLowerCase());
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('resolves nothing for an unknown component', async () => {
    expect(await getComponentWatchers([999_999])).toEqual([]);
  });
});
