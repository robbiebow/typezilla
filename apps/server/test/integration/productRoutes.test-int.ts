/** M9 admin API: GET/POST /rest/product, GET/PUT /rest/product/:id/group. Admin = member of the `admin` group. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { addToGroup, createApiKeyFor, createGroupRow, createTaxonomy, createUser } from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

async function authed(admin: boolean) {
  const user = await createUser();
  if (admin) await addToGroup(user.id, (await createGroupRow('admin')).id);
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

describe('products', () => {
  it('lists products with components and versions', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({ method: 'GET', url: '/rest/product', headers: await authed(false) });
    expect(res.statusCode).toBe(200);
    const found = res.json().data.find((p: { id: number }) => p.id === t.product.id);
    expect(found.components).toHaveLength(1);
    expect(found.versions).toHaveLength(1);
  });

  it('lists a product\'s milestones', async () => {
    const t = await createTaxonomy();
    await prisma.milestone.create({ data: { name: 'M-list', productId: t.product.id } });
    const res = await app.inject({ method: 'GET', url: '/rest/product', headers: await authed(false) });
    const found = res.json().data.find((p: { id: number }) => p.id === t.product.id);
    expect(found.milestones).toMatchObject([{ name: 'M-list' }]);
  });

  it('lets an admin create a product', async () => {
    const headers = await authed(true);
    const res = await app.inject({ method: 'POST', url: '/rest/product', headers, payload: { name: 'New' } });
    expect(res.statusCode).toBe(201);
    expect(res.json().name).toBe('New');
  });

  it('rejects a non-admin with 403', async () => {
    const res = await app.inject({
      method: 'POST', url: '/rest/product', headers: await authed(false), payload: { name: 'Nope' },
    });
    expect(res.statusCode).toBe(403);
  });

  it('rejects a duplicate name with 409', async () => {
    const headers = await authed(true);
    await app.inject({ method: 'POST', url: '/rest/product', headers, payload: { name: 'Dup' } });
    const res = await app.inject({ method: 'POST', url: '/rest/product', headers, payload: { name: 'Dup' } });
    expect(res.statusCode).toBe(409);
  });
});

describe('product group controls', () => {
  it('lists every group with its control, and an admin can update one', async () => {
    const t = await createTaxonomy();
    const group = await createGroupRow('secret');
    const headers = await authed(true);
    const put = await app.inject({
      method: 'PUT', url: `/rest/product/${t.product.id}/group/${group.id}`, headers,
      payload: { memberControl: 'Mandatory', otherControl: 'NA', entry: true, canConfirm: false, editBugs: true },
    });
    expect(put.statusCode).toBe(200);
    const res = await app.inject({ method: 'GET', url: `/rest/product/${t.product.id}/group`, headers });
    const row = res.json().data.find((g: { groupId: number }) => g.groupId === group.id);
    expect(row).toMatchObject({ name: 'secret', memberControl: 'Mandatory', entry: true, editBugs: true });
  });

  it('rejects a non-admin update with 403', async () => {
    const t = await createTaxonomy();
    const group = await createGroupRow('g2');
    const res = await app.inject({
      method: 'PUT', url: `/rest/product/${t.product.id}/group/${group.id}`, headers: await authed(false),
      payload: { memberControl: 'Shown', otherControl: 'NA', entry: false, canConfirm: false, editBugs: false },
    });
    expect(res.statusCode).toBe(403);
  });
});
