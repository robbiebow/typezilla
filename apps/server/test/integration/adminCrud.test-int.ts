/**
 * M2 task 26 (RED): Admin CRUD.
 *
 * Group 1 — classification CRUD (GET/POST/PUT/DELETE /rest/classification).
 * Group 2 — components, versions and milestones under a product, including
 *           default assignee/QA contact/CC list, sort key and active state.
 * Group 3 — product settings (allows-unconfirmed, default milestone, vote
 *           policy) and moving a product between classifications while its
 *           dependent values (components, versions, milestones) are preserved.
 *
 * Task 35 implements these in `S/src/routes/features/{classifications,components,versions,milestones}.ts`
 * and `S/src/routes/products.ts`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
} from '../helpers/fixtures';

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

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

describe('classification CRUD', () => {
  it('lists classifications with their sort keys and products', async () => {
    const t = await createTaxonomy('ClsList');
    const res = await app.inject({
      method: 'GET',
      url: '/rest/classification',
      headers: await authed(false),
    });
    expect(res.statusCode).toBe(200);
    const found = res.json().data.find((c: { id: number }) => c.id === t.product.classificationId);
    expect(found).toMatchObject({ name: expect.stringContaining('P'), sortKey: 0 });
    expect(found.products).toHaveLength(1);
  });

  it('lets an admin create a classification, defaulting sortKey to 0', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/classification',
      headers: await authed(true),
      payload: { name: 'E2E-Classification' },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ name: 'E2E-Classification', sortKey: 0 });
    await expect(
      prisma.classification.findUniqueOrThrow({ where: { name: 'E2E-Classification' } }),
    ).resolves.toBeTruthy();
  });

  it('lets an admin create a classification with an explicit sort key', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/classification',
      headers: await authed(true),
      payload: { name: 'E2E-Sorted', sortKey: 42 },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ sortKey: 42 });
  });

  it('rejects a non-admin create with 403', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/classification',
      headers: await authed(false),
      payload: { name: 'Nope' },
    });
    expect(res.statusCode).toBe(403);
  });

  it('rejects a duplicate classification name with 409', async () => {
    const headers = await authed(true);
    await app.inject({
      method: 'POST',
      url: '/rest/classification',
      headers,
      payload: { name: 'E2E-Dup' },
    });
    const res = await app.inject({
      method: 'POST',
      url: '/rest/classification',
      headers,
      payload: { name: 'E2E-Dup' },
    });
    expect(res.statusCode).toBe(409);
  });

  it('lets an admin rename a classification and change its sort key', async () => {
    const c = await prisma.classification.create({ data: { name: 'E2E-Rename' } });
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/classification/${c.id}`,
      headers: await authed(true),
      payload: { name: 'E2E-Renamed', sortKey: 7 },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: c.id, name: 'E2E-Renamed', sortKey: 7 });
    await expect(
      prisma.classification.findUniqueOrThrow({ where: { id: c.id } }),
    ).resolves.toMatchObject({ name: 'E2E-Renamed' });
  });

  it('rejects an update to an unknown classification with 404', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/classification/999999',
      headers: await authed(true),
      payload: { name: 'Ghost' },
    });
    expect(res.statusCode).toBe(404);
  });

  it('lets an admin delete an empty classification with 204', async () => {
    const c = await prisma.classification.create({ data: { name: 'E2E-Empty' } });
    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/classification/${c.id}`,
      headers: await authed(true),
    });
    expect(res.statusCode).toBe(204);
    await expect(prisma.classification.findUnique({ where: { id: c.id } })).resolves.toBeNull();
  });

  it('refuses to delete a classification that still has products with 409', async () => {
    const t = await createTaxonomy('ClsDel');
    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/classification/${t.product.classificationId}`,
      headers: await authed(true),
    });
    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
  });

  it('rejects a non-admin delete with 403', async () => {
    const c = await prisma.classification.create({ data: { name: 'E2E-NoDel' } });
    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/classification/${c.id}`,
      headers: await authed(false),
    });
    expect(res.statusCode).toBe(403);
    await expect(
      prisma.classification.findUniqueOrThrow({ where: { id: c.id } }),
    ).resolves.toBeTruthy();
  });
});

describe('component CRUD', () => {
  it('lets an admin create a component with default assignee, QA contact and CC list', async () => {
    const t = await createTaxonomy('CompCreate');
    const res = await app.inject({
      method: 'POST',
      url: `/rest/product/${t.product.id}/component`,
      headers: await authed(true),
      payload: {
        name: 'Backend',
        defaultAssignee: 'assignee@example.com',
        defaultQaContact: 'qa@example.com',
        ccList: ['watcher@example.com', 'second@example.com'],
        sortKey: 10,
        isActive: true,
      },
    });
    expect(res.statusCode).toBe(201);
    const componentId = res.json().id;
    await expect(
      prisma.component.findUniqueOrThrow({ where: { id: componentId } }),
    ).resolves.toMatchObject({
      name: 'Backend',
      productId: t.product.id,
      defaultAssignee: 'assignee@example.com',
    });
    await expect(
      prisma.componentCc.findMany({ where: { componentId }, orderBy: { email: 'asc' } }),
    ).resolves.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ email: 'watcher@example.com' }),
        expect.objectContaining({ email: 'second@example.com' }),
      ]),
    );
  });

  it('serializes the full component shape on the product listing', async () => {
    const t = await createTaxonomy('CompList');
    await app.inject({
      method: 'POST',
      url: `/rest/product/${t.product.id}/component`,
      headers: await authed(true),
      payload: {
        name: 'Serialized',
        defaultAssignee: 'a@example.com',
        defaultQaContact: 'q@example.com',
        ccList: ['cc@example.com'],
        sortKey: 5,
        isActive: true,
      },
    });
    const res = await app.inject({
      method: 'GET',
      url: '/rest/product',
      headers: await authed(false),
    });
    const found = res.json().data.find((p: { id: number }) => p.id === t.product.id);
    expect(found.components).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'Serialized',
          defaultAssignee: 'a@example.com',
          defaultQaContact: 'q@example.com',
          ccList: ['cc@example.com'],
          sortKey: 5,
          isActive: true,
        }),
      ]),
    );
  });

  it('rejects a non-admin create with 403', async () => {
    const t = await createTaxonomy('CompNo');
    const res = await app.inject({
      method: 'POST',
      url: `/rest/product/${t.product.id}/component`,
      headers: await authed(false),
      payload: {
        name: 'Nope',
        defaultAssignee: 'a@example.com',
        defaultQaContact: 'q@example.com',
        ccList: [],
        sortKey: 0,
        isActive: true,
      },
    });
    expect(res.statusCode).toBe(403);
  });

  it('rejects a duplicate component name within a product with 409', async () => {
    const t = await createTaxonomy('CompDup');
    const headers = await authed(true);
    const payload = {
      name: t.component.name,
      defaultAssignee: 'a@example.com',
      defaultQaContact: 'q@example.com',
      ccList: [],
      sortKey: 0,
      isActive: true,
    };
    const res = await app.inject({
      method: 'POST',
      url: `/rest/product/${t.product.id}/component`,
      headers,
      payload,
    });
    expect(res.statusCode).toBe(409);
  });

  it('lets an admin update a component including sort key and active state', async () => {
    const t = await createTaxonomy('CompUpd');
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}/component/${t.component.id}`,
      headers: await authed(true),
      payload: {
        name: t.component.name,
        defaultAssignee: 'new@example.com',
        defaultQaContact: 'newqa@example.com',
        ccList: ['fresh@example.com'],
        sortKey: 99,
        isActive: false,
      },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      sortKey: 99,
      isActive: false,
      defaultQaContact: 'newqa@example.com',
    });
    await expect(
      prisma.component.findUniqueOrThrow({ where: { id: t.component.id } }),
    ).resolves.toMatchObject({ defaultAssignee: 'new@example.com' });
    await expect(
      prisma.componentCc.findMany({ where: { componentId: t.component.id } }),
    ).resolves.toEqual([expect.objectContaining({ email: 'fresh@example.com' })]);
  });

  it('lets an admin delete a component and its CC list', async () => {
    const t = await createTaxonomy('CompDel');
    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/product/${t.product.id}/component/${t.component.id}`,
      headers: await authed(true),
    });
    expect(res.statusCode).toBe(204);
    await expect(
      prisma.component.findUnique({ where: { id: t.component.id } }),
    ).resolves.toBeNull();
    await expect(
      prisma.componentCc.findMany({ where: { componentId: t.component.id } }),
    ).resolves.toEqual([]);
  });

  it('rejects a component delete for an unknown product with 404', async () => {
    const res = await app.inject({
      method: 'DELETE',
      url: '/rest/product/999999/component/1',
      headers: await authed(true),
    });
    expect(res.statusCode).toBe(404);
  });
});

describe('version CRUD', () => {
  it('lets an admin create a version with sort key and active state, defaulting sensibly', async () => {
    const t = await createTaxonomy('VerCreate');
    const res = await app.inject({
      method: 'POST',
      url: `/rest/product/${t.product.id}/version`,
      headers: await authed(true),
      payload: { name: '1.0', sortKey: 20, isActive: true },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({
      name: '1.0',
      productId: t.product.id,
      sortKey: 20,
      isActive: true,
    });
  });

  it('lets an admin update a version sort key and deactivate it', async () => {
    const t = await createTaxonomy('VerUpd');
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}/version/${t.version.id}`,
      headers: await authed(true),
      payload: { sortKey: 3, isActive: false },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ sortKey: 3, isActive: false });
  });

  it('rejects a non-admin version create with 403', async () => {
    const t = await createTaxonomy('VerNo');
    const res = await app.inject({
      method: 'POST',
      url: `/rest/product/${t.product.id}/version`,
      headers: await authed(false),
      payload: { name: '2.0', sortKey: 0, isActive: true },
    });
    expect(res.statusCode).toBe(403);
  });

  it('rejects a duplicate version name within a product with 409', async () => {
    const t = await createTaxonomy('VerDup');
    const res = await app.inject({
      method: 'POST',
      url: `/rest/product/${t.product.id}/version`,
      headers: await authed(true),
      payload: { name: t.version.name, sortKey: 0, isActive: true },
    });
    expect(res.statusCode).toBe(409);
  });

  it('lets an admin delete a version', async () => {
    const t = await createTaxonomy('VerDel');
    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/product/${t.product.id}/version/${t.version.id}`,
      headers: await authed(true),
    });
    expect(res.statusCode).toBe(204);
    await expect(prisma.version.findUnique({ where: { id: t.version.id } })).resolves.toBeNull();
  });
});

describe('milestone CRUD', () => {
  it('lets an admin create a milestone with sort key and active state', async () => {
    const t = await createTaxonomy('MilCreate');
    const res = await app.inject({
      method: 'POST',
      url: `/rest/product/${t.product.id}/milestone`,
      headers: await authed(true),
      payload: { name: 'M1', sortKey: 15, isActive: true },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({
      name: 'M1',
      productId: t.product.id,
      sortKey: 15,
      isActive: true,
    });
  });

  it('lets an admin update a milestone sort key and deactivate it', async () => {
    const t = await createTaxonomy('MilUpd');
    const m = await prisma.milestone.create({ data: { name: 'M-old', productId: t.product.id } });
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}/milestone/${m.id}`,
      headers: await authed(true),
      payload: { sortKey: 8, isActive: false },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ sortKey: 8, isActive: false });
  });

  it('rejects a non-admin milestone create with 403', async () => {
    const t = await createTaxonomy('MilNo');
    const res = await app.inject({
      method: 'POST',
      url: `/rest/product/${t.product.id}/milestone`,
      headers: await authed(false),
      payload: { name: 'M-nope', sortKey: 0, isActive: true },
    });
    expect(res.statusCode).toBe(403);
  });

  it('lets an admin delete a milestone', async () => {
    const t = await createTaxonomy('MilDel');
    const m = await prisma.milestone.create({ data: { name: 'M-del', productId: t.product.id } });
    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/product/${t.product.id}/milestone/${m.id}`,
      headers: await authed(true),
    });
    expect(res.statusCode).toBe(204);
    await expect(prisma.milestone.findUnique({ where: { id: m.id } })).resolves.toBeNull();
  });
});

describe('product settings', () => {
  it('lets an admin set allows-unconfirmed, default milestone and vote policy in one update', async () => {
    const t = await createTaxonomy('SetAll');
    const headers = await authed(true);
    await app.inject({
      method: 'POST',
      url: `/rest/product/${t.product.id}/milestone`,
      headers,
      payload: { name: 'M-default', sortKey: 0, isActive: true },
    });
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers,
      payload: {
        allowsUnconfirmed: true,
        defaultMilestone: 'M-default',
        votesPerUser: 3,
        votesToConfirm: 2,
      },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      allowsUnconfirmed: true,
      defaultMilestone: 'M-default',
      votesPerUser: 3,
      votesToConfirm: 2,
    });
  });

  it('serializes allowsUnconfirmed and defaultMilestone on the product listing', async () => {
    const t = await createTaxonomy('SetList');
    const m = await prisma.milestone.create({
      data: { name: 'M-list-default', productId: t.product.id },
    });
    await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { allowsUnconfirmed: true, defaultMilestone: 'M-list-default' },
    });
    const res = await app.inject({
      method: 'GET',
      url: '/rest/product',
      headers: await authed(false),
    });
    const found = res.json().data.find((p: { id: number }) => p.id === t.product.id);
    expect(found).toMatchObject({ allowsUnconfirmed: true, defaultMilestone: 'M-list-default' });
    expect(m.id).toBeGreaterThan(0);
  });

  it('rejects a default milestone that does not belong to the product with 400', async () => {
    const t = await createTaxonomy('SetBad');
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { defaultMilestone: 'not-a-milestone' },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('rejects a non-admin settings update with 403', async () => {
    const t = await createTaxonomy('SetNo');
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(false),
      payload: { allowsUnconfirmed: true },
    });
    expect(res.statusCode).toBe(403);
  });
});

describe('moving a product between classifications', () => {
  it('moves a product to another classification preserving dependent values', async () => {
    const t = await createTaxonomy('MoveOk');
    await prisma.milestone.create({ data: { name: 'M-move', productId: t.product.id } });
    const target = await prisma.classification.create({ data: { name: 'E2E-MoveTarget' } });

    const put = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { classificationId: target.id },
    });
    expect(put.statusCode).toBe(200);
    await expect(
      prisma.product.findUniqueOrThrow({ where: { id: t.product.id } }),
    ).resolves.toMatchObject({ classificationId: target.id });

    // Dependent values survive the move.
    const list = await app.inject({
      method: 'GET',
      url: '/rest/product',
      headers: await authed(false),
    });
    const found = list.json().data.find((p: { id: number }) => p.id === t.product.id);
    expect(found.components.map((c: { name: string }) => c.name)).toContain(t.component.name);
    expect(found.versions.map((v: { name: string }) => v.name)).toContain(t.version.name);
    expect(found.milestones.map((m: { name: string }) => m.name)).toContain('M-move');

    // The classification listing shows the product under its new home.
    const cl = await app.inject({
      method: 'GET',
      url: '/rest/classification',
      headers: await authed(false),
    });
    const moved = cl.json().data.find((c: { id: number }) => c.id === target.id);
    expect(moved.products.map((p: { id: number }) => p.id)).toContain(t.product.id);
  });

  it('rejects a move to an unknown classification with 400', async () => {
    const t = await createTaxonomy('MoveBad');
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { classificationId: 999999 },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('rejects a non-admin move with 403', async () => {
    const t = await createTaxonomy('MoveNo');
    const target = await prisma.classification.create({ data: { name: 'E2E-MoveNo' } });
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(false),
      payload: { classificationId: target.id },
    });
    expect(res.statusCode).toBe(403);
    await expect(
      prisma.product.findUniqueOrThrow({ where: { id: t.product.id } }),
    ).resolves.toMatchObject({ classificationId: t.product.classificationId });
  });
});
