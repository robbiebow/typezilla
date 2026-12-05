/**
 * PV1 M1 wave B, tasks 3 and 6 (create side).
 * Contract for the builder:
 * - `createBug` copies `Component.defaultAssignee` into `assigneeEmail` when none is given.
 * - Explicit assigneeEmail / qaContactEmail / alias / targetMilestoneId are persisted.
 * - A case-insensitive duplicate alias throws `ConflictError` (REST: 409 envelope).
 * - `everconfirmed` = (status !== 'UNCONFIRMED').
 * - A targetMilestoneId from another product is a 400 over REST (`ValidationError`, not
 *   `InvalidReferenceError`, which has no HTTP mapping today).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ConflictError } from '../../src/errors';
import { createBug } from '../../src/repositories/bugRepository';
import {
  createApiKeyFor,
  createTaxonomy,
  createUser,
  insertBug,
  type Taxonomy,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

function input(t: Taxonomy, extra: Record<string, unknown> = {}) {
  return {
    summary: 'S',
    productId: t.product.id,
    componentId: t.component.id,
    versionId: t.version.id,
    reporterEmail: 'r@x.io',
    ...extra,
  };
}

const milestone = (productId: number, name = 'M1') =>
  prisma.milestone.create({ data: { name, productId } });
const reload = (id: number) => prisma.bug.findUniqueOrThrow({ where: { id } });

async function authHeaders() {
  const { key } = await createApiKeyFor(await createUser());
  return { authorization: `ApiKey ${key}` };
}

describe('createBug defaults (task 3)', () => {
  it("uses the component's defaultAssignee when assigneeEmail is omitted", async () => {
    const t = await createTaxonomy();

    const bug = await createBug(input(t));

    expect((await reload(bug.id)).assigneeEmail).toBe(t.component.defaultAssignee);
  });

  it('persists an explicit assigneeEmail instead of the component default', async () => {
    const t = await createTaxonomy();

    const bug = await createBug(input(t, { assigneeEmail: 'dev@x.io' }));

    expect((await reload(bug.id)).assigneeEmail).toBe('dev@x.io');
  });

  it('persists an explicit qaContactEmail', async () => {
    const t = await createTaxonomy();

    const bug = await createBug(input(t, { qaContactEmail: 'qa@x.io' }));

    expect((await reload(bug.id)).qaContactEmail).toBe('qa@x.io');
  });

  it('persists an explicit alias', async () => {
    const t = await createTaxonomy();

    const bug = await createBug(input(t, { alias: 'my-alias' }));

    expect((await reload(bug.id)).alias).toBe('my-alias');
  });

  it('rejects a duplicate alias with ConflictError', async () => {
    const t = await createTaxonomy();
    await createBug(input(t, { alias: 'taken' }));

    await expect(createBug(input(t, { alias: 'taken' }))).rejects.toBeInstanceOf(ConflictError);
  });

  it('treats alias uniqueness as case-insensitive', async () => {
    const t = await createTaxonomy();
    await createBug(input(t, { alias: 'Taken' }));

    await expect(createBug(input(t, { alias: 'tAKEN' }))).rejects.toBeInstanceOf(ConflictError);
    expect(await prisma.bug.count()).toBe(1);
  });

  it('returns 409 with the envelope over REST for a duplicate alias', async () => {
    const t = await createTaxonomy();
    await insertBug(t);
    await createBug(input(t, { alias: 'taken' }));

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: await authHeaders(),
      payload: input(t, { alias: 'TAKEN' }),
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
  });

  it('sets everconfirmed=false for a bug created UNCONFIRMED', async () => {
    const t = await createTaxonomy();

    const bug = await createBug(input(t, { status: 'UNCONFIRMED' }));

    expect((await reload(bug.id)).everconfirmed).toBe(false);
  });

  it('sets everconfirmed=true for a bug created CONFIRMED', async () => {
    const t = await createTaxonomy();

    const bug = await createBug(input(t, { status: 'CONFIRMED' }));

    expect((await reload(bug.id)).everconfirmed).toBe(true);
  });
});

describe('createBug milestone validation (task 6)', () => {
  it('persists a targetMilestoneId that belongs to the same product', async () => {
    const t = await createTaxonomy();
    const m = await milestone(t.product.id);

    const bug = await createBug(input(t, { targetMilestoneId: m.id }));

    expect((await reload(bug.id)).targetMilestoneId).toBe(m.id);
  });

  it('returns 400 over REST for a milestone from another product and creates no bug', async () => {
    const t1 = await createTaxonomy('1');
    const t2 = await createTaxonomy('2');
    const foreign = await milestone(t2.product.id);

    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers: await authHeaders(),
      payload: input(t1, { targetMilestoneId: foreign.id }),
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(await prisma.bug.count()).toBe(0);
  });
});
