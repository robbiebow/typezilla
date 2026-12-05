/**
 * M3 Wave A task 8. Contract for the builder (routes hidden from OpenAPI, like /rest/keyword):
 *   GET    /rest/field/custom[?includeInactive=1]       admin  -> 200 { data: CustomFieldView[], total }
 *   POST   /rest/field/custom                           admin  -> 201 CustomFieldView   body = customFieldInputSchema
 *   PUT    /rest/field/custom/:id                       admin  -> 200 CustomFieldView   body = mutable attrs; name/type -> 400
 *   DELETE /rest/field/custom/:id                       admin  -> 204 (409 in use, 404 unknown)
 *   POST   /rest/field/custom/:id/option                admin  -> 201 option row {id, fieldId, value, sortkey, isActive}
 *   PUT    /rest/field/custom/:id/option/:optionId      admin  -> 200 option row; `value` in body -> 400
 *   DELETE /rest/field/custom/:id/option/:optionId      admin  -> 204 (409 in use)
 *   GET    /rest/field/custom/applicable?productId=N    any authenticated user -> 200 { data, total }
 *        (active; global + scoped to N; 400 without productId; 404 for an unknown product or one
 *         the caller cannot see)
 * Anonymous -> 401 envelope, authenticated non-admin on admin routes -> 403 envelope, validation -> 400 envelope.
 * CustomFieldView is as documented in customFieldRepository.test-int.ts.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { invalidate } from '../../src/repositories/customFieldRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createProduct,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  invalidate();
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function authed(admin: boolean) {
  const user = await createUser();
  if (admin) {
    const group =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(user.id, group.id);
  }
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

const mk = (
  data: Partial<{ name: string; label: string; type: 'TEXT' | 'SELECT'; isActive: boolean }> = {},
) => prisma.customField.create({ data: { name: 'cf_note', label: 'Note', type: 'TEXT', ...data } });
const mkSelect = async () => {
  const f = await mk({ name: 'cf_team', label: 'Team', type: 'SELECT' });
  const o = await prisma.customFieldOption.create({ data: { fieldId: f.id, value: 'A' } });
  return { f, o };
};
async function useValue(fieldId: number, optionId?: number) {
  const bug = await insertBug(await createTaxonomy());
  await prisma.bugCustomValue.create({
    data: { bugId: bug.id, fieldId, optionId, valueText: optionId ? null : 'x' },
  });
}

describe('GET /rest/field/custom', () => {
  it('lists active fields by default, excluding inactive', async () => {
    await mk({ name: 'cf_on' });
    await mk({ name: 'cf_off', isActive: false });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/field/custom',
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().total).toBe(1);
    expect(res.json().data.map((f: { name: string }) => f.name)).toEqual(['cf_on']);
  });

  it('includes inactive fields with includeInactive=1', async () => {
    await mk({ name: 'cf_on' });
    await mk({ name: 'cf_off', isActive: false });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/field/custom?includeInactive=1',
      headers: await authed(true),
    });

    expect(
      res
        .json()
        .data.map((f: { name: string }) => f.name)
        .sort(),
    ).toEqual(['cf_off', 'cf_on']);
  });

  it('returns options and productIds on each field', async () => {
    const { f } = await mkSelect();
    const p = await createProduct('P1');
    await prisma.customFieldProduct.create({ data: { fieldId: f.id, productId: p.id } });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/field/custom',
      headers: await authed(true),
    });

    const field = res.json().data[0];
    expect(field.productIds).toEqual([p.id]);
    expect(field.options).toMatchObject([{ value: 'A', isActive: true }]);
  });

  it('rejects a non-admin with 403 and the envelope', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/field/custom',
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });

  it('rejects an anonymous request with 401 and the envelope', async () => {
    const res = await app.inject({ method: 'GET', url: '/rest/field/custom' });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });
});

describe('POST /rest/field/custom', () => {
  it('creates a select field with options and productIds (201)', async () => {
    const p = await createProduct('P1');

    const res = await app.inject({
      method: 'POST',
      url: '/rest/field/custom',
      headers: await authed(true),
      payload: {
        name: 'cf_team',
        label: 'Team',
        description: 'h',
        type: 'SELECT',
        sortkey: 2,
        isRequired: true,
        productIds: [p.id],
        options: [{ value: 'A' }, { value: 'B', sortkey: 1 }],
      },
    });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({
      name: 'cf_team',
      type: 'SELECT',
      description: 'h',
      sortkey: 2,
      isRequired: true,
      isActive: true,
      productIds: [p.id],
    });
    expect(
      res
        .json()
        .options.map((o: { value: string }) => o.value)
        .sort(),
    ).toEqual(['A', 'B']);
    expect(await prisma.customFieldOption.count()).toBe(2);
    expect(await prisma.customFieldProduct.count()).toBe(1);
  });

  it('creates a plain TEXT field (201)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/field/custom',
      headers: await authed(true),
      payload: { name: 'cf_note', label: 'Note', type: 'TEXT' },
    });

    expect(res.statusCode).toBe(201);
    expect(await prisma.customField.count()).toBe(1);
  });

  it('rejects a bad name with 400 and the envelope', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/field/custom',
      headers: await authed(true),
      payload: { name: 'Team', label: 'T', type: 'TEXT' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('rejects a select field without options with 400', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/field/custom',
      headers: await authed(true),
      payload: { name: 'cf_team', label: 'T', type: 'SELECT' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('rejects an unknown productId with 400', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/field/custom',
      headers: await authed(true),
      payload: { name: 'cf_note', label: 'N', type: 'TEXT', productIds: [999999] },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('rejects a duplicate name with 409', async () => {
    await mk();

    const res = await app.inject({
      method: 'POST',
      url: '/rest/field/custom',
      headers: await authed(true),
      payload: { name: 'cf_note', label: 'N', type: 'TEXT' },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
  });

  it('rejects a non-admin with 403 and creates nothing', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/field/custom',
      headers: await authed(false),
      payload: { name: 'cf_note', label: 'N', type: 'TEXT' },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect(await prisma.customField.count()).toBe(0);
  });

  it('rejects an anonymous request with 401', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/field/custom',
      payload: { name: 'cf_note', label: 'N', type: 'TEXT' },
    });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });
});

describe('PUT /rest/field/custom/:id', () => {
  it('updates the mutable attributes (200)', async () => {
    const f = await mk();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}`,
      headers: await authed(true),
      payload: { label: 'New', description: 'd', sortkey: 3, isRequired: true, isActive: false },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      label: 'New',
      description: 'd',
      sortkey: 3,
      isRequired: true,
      isActive: false,
    });
    expect((await prisma.customField.findUniqueOrThrow({ where: { id: f.id } })).label).toBe('New');
  });

  it('replaces the product scope', async () => {
    const f = await mk();
    const p = await createProduct('P1');

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}`,
      headers: await authed(true),
      payload: { productIds: [p.id] },
    });

    expect(res.json().productIds).toEqual([p.id]);
    expect(await prisma.customFieldProduct.count({ where: { fieldId: f.id } })).toBe(1);
  });

  it('rejects a name change with 400 and the envelope', async () => {
    const f = await mk();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}`,
      headers: await authed(true),
      payload: { name: 'cf_other' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect((await prisma.customField.findUniqueOrThrow({ where: { id: f.id } })).name).toBe(
      'cf_note',
    );
  });

  it('rejects a type change with 400 and the envelope', async () => {
    const f = await mk();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}`,
      headers: await authed(true),
      payload: { type: 'DATE' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('rejects an over-long label with 400', async () => {
    const f = await mk();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}`,
      headers: await authed(true),
      payload: { label: 'x'.repeat(101) },
    });

    expect(res.statusCode).toBe(400);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/field/custom/999999',
      headers: await authed(true),
      payload: { label: 'x' },
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('rejects a non-admin with 403', async () => {
    const f = await mk();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}`,
      headers: await authed(false),
      payload: { label: 'x' },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });

  it('rejects an anonymous request with 401', async () => {
    const f = await mk();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}`,
      payload: { label: 'x' },
    });

    expect(res.statusCode).toBe(401);
  });
});

describe('DELETE /rest/field/custom/:id', () => {
  it('deletes an unused field (204)', async () => {
    const f = await mk();

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/field/custom/${f.id}`,
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(204);
    expect(await prisma.customField.count()).toBe(0);
  });

  it('returns 409 when the field has values', async () => {
    const f = await mk();
    await useValue(f.id);

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/field/custom/${f.id}`,
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
    expect(await prisma.customField.count()).toBe(1);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await app.inject({
      method: 'DELETE',
      url: '/rest/field/custom/999999',
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(404);
  });

  it('rejects a non-admin with 403 and keeps the field', async () => {
    const f = await mk();

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/field/custom/${f.id}`,
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(403);
    expect(await prisma.customField.count()).toBe(1);
  });

  it('rejects an anonymous request with 401', async () => {
    const f = await mk();

    const res = await app.inject({ method: 'DELETE', url: `/rest/field/custom/${f.id}` });

    expect(res.statusCode).toBe(401);
  });
});

describe('option routes', () => {
  it('POST adds an option (201)', async () => {
    const { f } = await mkSelect();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/field/custom/${f.id}/option`,
      headers: await authed(true),
      payload: { value: 'B', sortkey: 4 },
    });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ fieldId: f.id, value: 'B', sortkey: 4, isActive: true });
    expect(await prisma.customFieldOption.count({ where: { fieldId: f.id } })).toBe(2);
  });

  it('POST rejects a duplicate value with 409', async () => {
    const { f } = await mkSelect();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/field/custom/${f.id}/option`,
      headers: await authed(true),
      payload: { value: 'A' },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
  });

  it('POST rejects an option on a TEXT field with 400', async () => {
    const f = await mk();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/field/custom/${f.id}/option`,
      headers: await authed(true),
      payload: { value: 'A' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('POST rejects a missing value with 400', async () => {
    const { f } = await mkSelect();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/field/custom/${f.id}/option`,
      headers: await authed(true),
      payload: {},
    });

    expect(res.statusCode).toBe(400);
  });

  it('POST rejects a non-admin with 403 and an anonymous request with 401', async () => {
    const { f } = await mkSelect();

    const forbidden = await app.inject({
      method: 'POST',
      url: `/rest/field/custom/${f.id}/option`,
      headers: await authed(false),
      payload: { value: 'B' },
    });
    const anon = await app.inject({
      method: 'POST',
      url: `/rest/field/custom/${f.id}/option`,
      payload: { value: 'B' },
    });

    expect([forbidden.statusCode, anon.statusCode]).toEqual([403, 401]);
  });

  it('PUT deactivates an option and changes its sortkey (200)', async () => {
    const { f, o } = await mkSelect();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}/option/${o.id}`,
      headers: await authed(true),
      payload: { isActive: false, sortkey: 8 },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: o.id, isActive: false, sortkey: 8, value: 'A' });
  });

  it('PUT rejects a value rename with 400 and the envelope', async () => {
    const { f, o } = await mkSelect();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}/option/${o.id}`,
      headers: await authed(true),
      payload: { value: 'Z' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect((await prisma.customFieldOption.findUniqueOrThrow({ where: { id: o.id } })).value).toBe(
      'A',
    );
  });

  it('PUT returns 404 for an unknown option', async () => {
    const { f } = await mkSelect();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}/option/999999`,
      headers: await authed(true),
      payload: { isActive: false },
    });

    expect(res.statusCode).toBe(404);
  });

  it('PUT rejects a non-admin with 403', async () => {
    const { f, o } = await mkSelect();

    const res = await app.inject({
      method: 'PUT',
      url: `/rest/field/custom/${f.id}/option/${o.id}`,
      headers: await authed(false),
      payload: { isActive: false },
    });

    expect(res.statusCode).toBe(403);
  });

  it('DELETE removes an unused option (204)', async () => {
    const { f, o } = await mkSelect();

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/field/custom/${f.id}/option/${o.id}`,
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(204);
    expect(await prisma.customFieldOption.count()).toBe(0);
  });

  it('DELETE returns 409 for an in-use option', async () => {
    const { f, o } = await mkSelect();
    await useValue(f.id, o.id);

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/field/custom/${f.id}/option/${o.id}`,
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
    expect(await prisma.customFieldOption.count()).toBe(1);
  });

  it('DELETE rejects a non-admin with 403 and keeps the option', async () => {
    const { f, o } = await mkSelect();

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/field/custom/${f.id}/option/${o.id}`,
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(403);
    expect(await prisma.customFieldOption.count()).toBe(1);
  });
});

describe('GET /rest/field/custom/applicable', () => {
  it('returns active global and product-scoped fields, excluding other products and inactive fields', async () => {
    const p1 = await createProduct('P1');
    const p2 = await createProduct('P2');
    await mk({ name: 'cf_global' });
    const scoped = await mk({ name: 'cf_p1' });
    const other = await mk({ name: 'cf_p2' });
    await mk({ name: 'cf_off', isActive: false });
    await prisma.customFieldProduct.create({ data: { fieldId: scoped.id, productId: p1.id } });
    await prisma.customFieldProduct.create({ data: { fieldId: other.id, productId: p2.id } });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/field/custom/applicable?productId=${p1.id}`,
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(200);
    expect(
      res
        .json()
        .data.map((f: { name: string }) => f.name)
        .sort(),
    ).toEqual(['cf_global', 'cf_p1']);
    expect(res.json().total).toBe(2);
  });

  it('includes options for select fields', async () => {
    const p = await createProduct('P1');
    await mkSelect();

    const res = await app.inject({
      method: 'GET',
      url: `/rest/field/custom/applicable?productId=${p.id}`,
      headers: await authed(false),
    });

    expect(res.json().data[0].options).toMatchObject([{ value: 'A' }]);
  });

  it('rejects a missing productId with 400 and the envelope', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/field/custom/applicable',
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('rejects a non-numeric productId with 400', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/field/custom/applicable?productId=abc',
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(400);
  });

  it('returns 404 when the caller cannot see the product', async () => {
    const group = await createGroupRow('secret');
    const hidden = await createProduct('Hidden');
    await setControl(hidden.id, group.id, { memberControl: 'Mandatory' });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/field/custom/applicable?productId=${hidden.id}`,
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('returns 404 for an unknown productId', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/field/custom/applicable?productId=999999',
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('rejects an anonymous request with 401', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/field/custom/applicable?productId=1',
    });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
  });
});
