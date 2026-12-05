/** M9 admin API: GET/POST /rest/product, GET/PUT /rest/product/:id/group. Admin = member of the `admin` group. M5 Wave 4 adds the hidden admin PUT /rest/product/:id vote policy. */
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

describe('products', () => {
  it('lists products with components and versions', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'GET',
      url: '/rest/product',
      headers: await authed(false),
    });
    expect(res.statusCode).toBe(200);
    const found = res.json().data.find((p: { id: number }) => p.id === t.product.id);
    expect(found.components).toHaveLength(1);
    expect(found.versions).toHaveLength(1);
  });

  it("lists a product's milestones", async () => {
    const t = await createTaxonomy();
    await prisma.milestone.create({ data: { name: 'M-list', productId: t.product.id } });
    const res = await app.inject({
      method: 'GET',
      url: '/rest/product',
      headers: await authed(false),
    });
    const found = res.json().data.find((p: { id: number }) => p.id === t.product.id);
    expect(found.milestones).toMatchObject([{ name: 'M-list' }]);
  });

  it('lets an admin create a product', async () => {
    const headers = await authed(true);
    const res = await app.inject({
      method: 'POST',
      url: '/rest/product',
      headers,
      payload: { name: 'New' },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().name).toBe('New');
  });

  it('rejects a non-admin with 403', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/product',
      headers: await authed(false),
      payload: { name: 'Nope' },
    });
    expect(res.statusCode).toBe(403);
  });

  it('rejects a duplicate name with 409', async () => {
    const headers = await authed(true);
    await app.inject({ method: 'POST', url: '/rest/product', headers, payload: { name: 'Dup' } });
    const res = await app.inject({
      method: 'POST',
      url: '/rest/product',
      headers,
      payload: { name: 'Dup' },
    });
    expect(res.statusCode).toBe(409);
  });
});

describe('product group controls', () => {
  it('lists every group with its control, and an admin can update one', async () => {
    const t = await createTaxonomy();
    const group = await createGroupRow('secret');
    const headers = await authed(true);
    const put = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}/group/${group.id}`,
      headers,
      payload: {
        memberControl: 'Mandatory',
        otherControl: 'NA',
        entry: true,
        canConfirm: false,
        editBugs: true,
      },
    });
    expect(put.statusCode).toBe(200);
    const res = await app.inject({
      method: 'GET',
      url: `/rest/product/${t.product.id}/group`,
      headers,
    });
    const row = res.json().data.find((g: { groupId: number }) => g.groupId === group.id);
    expect(row).toMatchObject({
      name: 'secret',
      memberControl: 'Mandatory',
      entry: true,
      editBugs: true,
    });
  });

  it('rejects a non-admin update with 403', async () => {
    const t = await createTaxonomy();
    const group = await createGroupRow('g2');
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}/group/${group.id}`,
      headers: await authed(false),
      payload: {
        memberControl: 'Shown',
        otherControl: 'NA',
        entry: false,
        canConfirm: false,
        editBugs: false,
      },
    });
    expect(res.statusCode).toBe(403);
  });
});

describe('product vote policy (hidden admin PUT /rest/product/:id)', () => {
  it('lets an admin update votesPerUser and votesToConfirm', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { votesPerUser: 5, votesToConfirm: 3 },
    });
    expect(res.statusCode).toBe(200);
    await expect(
      prisma.product.findUniqueOrThrow({ where: { id: t.product.id } }),
    ).resolves.toMatchObject({ votesPerUser: 5, votesToConfirm: 3 });
  });

  // M5 follow-up (item 8): the PUT response is the serialized product schema —
  // exactly the product fields with the UPDATED values, never a raw
  // Prisma object that could leak future columns. M2 adds allowsUnconfirmed
  // and defaultMilestone to the serialized product schema.
  it('returns exactly the product schema fields for an admin update', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { votesPerUser: 5, votesToConfirm: 3 },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      id: t.product.id,
      name: t.product.name,
      classificationId: t.product.classificationId,
      allowsUnconfirmed: true,
      defaultMilestone: null,
      votesPerUser: 5,
      votesToConfirm: 3,
    });
  });

  it('rejects a non-admin update with 403', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(false),
      payload: { votesPerUser: 5, votesToConfirm: 3 },
    });
    expect(res.statusCode).toBe(403);
    expect(await prisma.product.findUniqueOrThrow({ where: { id: t.product.id } })).toMatchObject({
      votesPerUser: 0,
      votesToConfirm: 0,
    });
  });

  it('rejects a negative votesPerUser with 400', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { votesPerUser: -1 },
    });
    expect(res.statusCode).toBe(400);
    expect(
      (await prisma.product.findUniqueOrThrow({ where: { id: t.product.id } })).votesPerUser,
    ).toBe(0);
  });

  it('rejects a negative votesToConfirm with 400', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { votesToConfirm: -2 },
    });
    expect(res.statusCode).toBe(400);
  });

  it('rejects an update to an unknown product with 404', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/product/999999',
      headers: await authed(true),
      payload: { votesPerUser: 1 },
    });
    expect(res.statusCode).toBe(404);
  });

  it('returns 400 with the envelope for a PUT votesPerUser above the 32-bit integer limit', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { votesPerUser: 2147483648 },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 400 with the envelope for a PUT votesToConfirm above the 32-bit integer limit', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { votesToConfirm: 2147483648 },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 400 with the envelope for an empty PUT policy', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: {},
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 400 with the envelope for a PUT with an unknown policy key', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { votesPerUser: 1, bogus: 2 },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(
      (await prisma.product.findUniqueOrThrow({ where: { id: t.product.id } })).votesPerUser,
    ).toBe(0);
  });

  it('returns 400 with the envelope for a PUT with only unknown policy keys', async () => {
    const t = await createTaxonomy();
    const res = await app.inject({
      method: 'PUT',
      url: `/rest/product/${t.product.id}`,
      headers: await authed(true),
      payload: { bogus: 2 },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 400 with the envelope for a POST with a votesPerUser above the 32-bit integer limit', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/product',
      headers: await authed(true),
      payload: { name: 'M5-Overflow', votesPerUser: 2147483648 },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 400 with the envelope for a POST with a votesToConfirm above the 32-bit integer limit', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/product',
      headers: await authed(true),
      payload: { name: 'M5-OverflowConfirm', votesToConfirm: 2147483648 },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('returns 400 with the envelope for a POST with an unknown policy key', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/product',
      headers: await authed(true),
      payload: { name: 'M5-UnknownKey', bogus: 1 },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('serializes votesPerUser and votesToConfirm on the product listing', async () => {
    const t = await createTaxonomy();
    await prisma.product.update({
      where: { id: t.product.id },
      data: { votesPerUser: 4, votesToConfirm: 2 },
    });
    const res = await app.inject({
      method: 'GET',
      url: '/rest/product',
      headers: await authed(false),
    });
    const found = res.json().data.find((p: { id: number }) => p.id === t.product.id);
    expect(found).toMatchObject({ votesPerUser: 4, votesToConfirm: 2 });
  });

  it('lets an admin set vote policy on product create, defaulting omitted fields to zero', async () => {
    const headers = await authed(true);

    const withPolicy = await app.inject({
      method: 'POST',
      url: '/rest/product',
      headers,
      payload: { name: 'M5-WithPolicy', votesPerUser: 3, votesToConfirm: 2 },
    });
    expect(withPolicy.statusCode).toBe(201);
    await expect(
      prisma.product.findUniqueOrThrow({ where: { name: 'M5-WithPolicy' } }),
    ).resolves.toMatchObject({ votesPerUser: 3, votesToConfirm: 2 });

    const withoutPolicy = await app.inject({
      method: 'POST',
      url: '/rest/product',
      headers,
      payload: { name: 'M5-NoPolicy' },
    });
    expect(withoutPolicy.statusCode).toBe(201);
    await expect(
      prisma.product.findUniqueOrThrow({ where: { name: 'M5-NoPolicy' } }),
    ).resolves.toMatchObject({ votesPerUser: 0, votesToConfirm: 0 });
  });
});
