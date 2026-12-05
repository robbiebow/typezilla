/**
 * M2 task 24. Contract for the builder:
 * Repository `apps/server/src/repositories/fieldValueRepository.ts`:
 * - `listFieldValues(field, { onlyActive? })` -> rows `{ id, field, value, sortkey, isActive,
 *   visibilityValue }` ordered by (sortkey, value); `onlyActive: true` excludes inactive values.
 * - `createFieldValue(field, input)` -> row. Duplicate value in the same field -> ConflictError.
 *   A `visibilityValue` that does not name an existing value of the same field -> ValidationError.
 * - `updateFieldValue(field, id, patch)` -> row. Unknown id -> NotFoundError. Renaming to an
 *   existing value in the same field -> ConflictError. `patch` may change value, sortkey, isActive
 *   and visibilityValue (visibilityValue must again reference a same-field value).
 * - `deleteFieldValue(field, id)` -> void. Unknown id -> NotFoundError. In-use by a bug
 *   (status/resolution/severity/priority map directly; 'platform' checks Bug.hardware, 'os' checks
 *   Bug.os) or referenced as another value's visibilityValue -> ConflictError.
 * Admin routes (hidden from OpenAPI like the keyword routes; admin = member of the `admin` group):
 * - `GET /rest/field-value/:field` -> `{ data, total }` (any authenticated user; `?onlyActive=true`
 *   filters), `POST /rest/field-value/:field` -> 201 (non-admin 403, duplicate 409, invalid body
 *   400, unknown field 400), `PATCH /rest/field-value/:field/:id` -> 200 (non-admin 403, unknown id
 *   404), `DELETE /rest/field-value/:field/:id` -> 204 (non-admin 403, unknown id 404, in-use or
 *   referenced 409). Errors use the standard envelope `{ error: true, code, message }`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ConflictError, NotFoundError, ValidationError } from '../../src/errors';
import {
  createFieldValue,
  deleteFieldValue,
  listFieldValues,
  updateFieldValue,
} from '../../src/repositories/fieldValueRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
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

async function makeBug(overrides: Parameters<typeof insertBug>[1] = {}) {
  return insertBug(await createTaxonomy(), overrides);
}

const values = (field: string, onlyActive = false) =>
  listFieldValues(field, { onlyActive }).then((rows) => rows.map((r) => r.value));

describe('field value repository', () => {
  it('creates a value with the input attributes', async () => {
    const row = await createFieldValue('severity', {
      value: 'critical',
      sortkey: 100,
      isActive: true,
      visibilityValue: null,
    });

    expect(row).toMatchObject({ field: 'severity', value: 'critical', sortkey: 100 });
  });

  it('rejects a duplicate value in the same field with ConflictError', async () => {
    await createFieldValue('severity', { value: 'critical' });

    await expect(createFieldValue('severity', { value: 'critical' })).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('allows the same value text in a different field', async () => {
    await createFieldValue('severity', { value: 'normal' });

    await expect(createFieldValue('priority', { value: 'normal' })).resolves.toMatchObject({
      field: 'priority',
      value: 'normal',
    });
  });

  it('orders the listing by sortkey then value', async () => {
    await createFieldValue('priority', { value: 'P3', sortkey: 20 });
    await createFieldValue('priority', { value: 'P2', sortkey: 10 });
    await createFieldValue('priority', { value: 'P1', sortkey: 10 });

    expect(await values('priority')).toEqual(['P1', 'P2', 'P3']);
  });

  it('updates sortkey, active state and controlled visibility', async () => {
    const blocker = await createFieldValue('severity', { value: 'blocker' });
    const row = await createFieldValue('severity', { value: 'critical' });

    const updated = await updateFieldValue('severity', row.id, {
      sortkey: 42,
      isActive: false,
      visibilityValue: 'blocker',
    });

    expect(updated).toMatchObject({ id: row.id, sortkey: 42, isActive: false });
    expect(updated.visibilityValue).toBe(blocker.value);
  });

  it('rejects an update of an unknown id with NotFoundError', async () => {
    await expect(updateFieldValue('severity', 999999, { sortkey: 1 })).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('rejects renaming a value onto an existing value with ConflictError', async () => {
    await createFieldValue('severity', { value: 'major' });
    const row = await createFieldValue('severity', { value: 'minor' });

    await expect(updateFieldValue('severity', row.id, { value: 'major' })).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('rejects a visibilityValue from another field or an unknown value', async () => {
    await expect(
      createFieldValue('severity', { value: 'critical', visibilityValue: 'P1' }),
    ).rejects.toBeInstanceOf(ValidationError);

    await expect(
      createFieldValue('severity', { value: 'critical', visibilityValue: 'nonexistent' }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('deletes an unused, unreferenced value', async () => {
    const row = await createFieldValue('platform', { value: 'All' });

    await expect(deleteFieldValue('platform', row.id)).resolves.toBeUndefined();
    expect(await values('platform')).toEqual([]);
  });

  it('rejects deleting an unknown id with NotFoundError', async () => {
    await expect(deleteFieldValue('severity', 999999)).rejects.toBeInstanceOf(NotFoundError);
  });

  it.each([
    ['status', { status: 'IN_TEST' }, 'IN_TEST'],
    ['resolution', { status: 'RESOLVED', resolution: 'FIXED_LATER' }, 'FIXED_LATER'],
    ['severity', { severity: 'catastrophic' }, 'catastrophic'],
    ['priority', { priority: 'P9' }, 'P9'],
    ['platform', { hardware: 'SPARC' }, 'SPARC'],
    ['os', { os: 'BeOS' }, 'BeOS'],
  ])(
    'rejects deleting an in-use %s value with ConflictError',
    async (field, bugOverrides, value) => {
      const row = await createFieldValue(field, { value });
      await makeBug(bugOverrides as Parameters<typeof insertBug>[1]);

      await expect(deleteFieldValue(field, row.id)).rejects.toBeInstanceOf(ConflictError);
    },
  );

  it('rejects deleting a value another value depends on for visibility', async () => {
    const controller = await createFieldValue('severity', { value: 'blocker' });
    await createFieldValue('severity', { value: 'critical', visibilityValue: 'blocker' });

    await expect(deleteFieldValue('severity', controller.id)).rejects.toBeInstanceOf(ConflictError);
  });

  it('excludes an inactive value from onlyActive listings but keeps it in the full listing', async () => {
    await createFieldValue('status', { value: 'UNCONFIRMED' });
    await createFieldValue('status', { value: 'CLOSED', isActive: false });

    expect(await values('status', true)).toEqual(['UNCONFIRMED']);
    expect(await values('status')).toEqual(['UNCONFIRMED', 'CLOSED']);
  });

  it('keeps the value stable on existing bugs after deactivation instead of deletion', async () => {
    const row = await createFieldValue('status', { value: 'IN_TEST', sortkey: 7 });
    const bug = await makeBug({ status: 'IN_TEST' });

    await updateFieldValue('status', row.id, { isActive: false });

    // The bug still carries the deactivated value, and the row remains addressable.
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).toMatchObject({
      status: 'IN_TEST',
    });
    expect(await listFieldValues('status')).toMatchObject([
      expect.objectContaining({ value: 'IN_TEST', sortkey: 7, isActive: false }),
    ]);
    // Deactivation does NOT unlock deletion while a bug still uses the value.
    await expect(deleteFieldValue('status', row.id)).rejects.toBeInstanceOf(ConflictError);
  });
});

describe('field value admin routes', () => {
  it('lists values for any authenticated user, ordered by sortkey then value', async () => {
    await createFieldValue('os', { value: 'Windows', sortkey: 20 });
    await createFieldValue('os', { value: 'Linux', sortkey: 10 });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/field-value/os',
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().total).toBe(2);
    expect(res.json().data.map((r: { value: string }) => r.value)).toEqual(['Linux', 'Windows']);
  });

  it('filters the listing to active values with onlyActive=true', async () => {
    await createFieldValue('os', { value: 'Windows', isActive: false });
    await createFieldValue('os', { value: 'Linux' });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/field-value/os?onlyActive=true',
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.map((r: { value: string }) => r.value)).toEqual(['Linux']);
  });

  it('rejects a listing for an unknown field with 400 and the envelope', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/field-value/summary',
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('lets an admin create a value (201)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/field-value/severity',
      headers: await authed(true),
      payload: { value: 'critical', sortkey: 500 },
    });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ field: 'severity', value: 'critical', sortkey: 500 });
  });

  it('rejects creation by a non-admin with 403 and the envelope', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/field-value/severity',
      headers: await authed(false),
      payload: { value: 'critical' },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });

  it('rejects a duplicate value with 409 and the envelope', async () => {
    await createFieldValue('severity', { value: 'critical' });

    const res = await app.inject({
      method: 'POST',
      url: '/rest/field-value/severity',
      headers: await authed(true),
      payload: { value: 'critical' },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
  });

  it('rejects an invalid body with 400 and the envelope', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/rest/field-value/severity',
      headers: await authed(true),
      payload: { value: '' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('lets an admin update a value (200) and rejects a non-admin with 403', async () => {
    const row = await createFieldValue('priority', { value: 'P4' });

    const ok = await app.inject({
      method: 'PATCH',
      url: `/rest/field-value/priority/${row.id}`,
      headers: await authed(true),
      payload: { sortkey: 9, isActive: false },
    });
    const forbidden = await app.inject({
      method: 'PATCH',
      url: `/rest/field-value/priority/${row.id}`,
      headers: await authed(false),
      payload: { sortkey: 9 },
    });

    expect(ok.statusCode).toBe(200);
    expect(ok.json()).toMatchObject({ id: row.id, sortkey: 9, isActive: false });
    expect(forbidden.statusCode).toBe(403);
    expect(forbidden.json()).toEqual(envelope(403));
  });

  it('rejects an update of an unknown id with 404 and the envelope', async () => {
    const res = await app.inject({
      method: 'PATCH',
      url: '/rest/field-value/priority/999999',
      headers: await authed(true),
      payload: { sortkey: 1 },
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('lets an admin delete an unused value (204)', async () => {
    const row = await createFieldValue('platform', { value: 'DEC' });

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/field-value/platform/${row.id}`,
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(204);
    expect(await values('platform')).toEqual([]);
  });

  it('rejects deletion of an in-use value with 409 and the envelope', async () => {
    const row = await createFieldValue('priority', { value: 'P9' });
    await makeBug({ priority: 'P9' });

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/field-value/priority/${row.id}`,
      headers: await authed(true),
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
  });

  it('rejects deletion by a non-admin with 403 and the envelope', async () => {
    const row = await createFieldValue('priority', { value: 'P9' });

    const res = await app.inject({
      method: 'DELETE',
      url: `/rest/field-value/priority/${row.id}`,
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
  });
});
