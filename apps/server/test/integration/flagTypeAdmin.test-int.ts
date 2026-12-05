/**
 * M2 task 28. Contract for the builder (task 37; files `src/repositories/flagRepository.ts`,
 * `src/routes/features/flagTypes.ts`):
 * Repository additions on top of the M5 flag repository:
 * - `updateFlagType(id, patch)` -> row. Unknown id -> `NotFoundError`. `patch` may change
 *   `sortkey` (int), `ccList` (string, comma-separated emails, default ''), `grantGroupId`
 *   (group id or null), `requestGroupId` (group id or null) and `isRequesteeEnabled`
 *   (boolean, default true — preserves the M5 behavior where a requestee may accompany '?').
 * - `addFlagInclusion(flagTypeId, target)` / `addFlagExclusion(flagTypeId, target)` -> row.
 *   `target` is `'Product'` (whole product) or `'Product/Component'`. A duplicate target for
 *   the same type and list -> `ConflictError`. Unknown flag type id -> `NotFoundError`.
 * - `removeFlagInclusion(flagTypeId, target)` / `removeFlagExclusion(flagTypeId, target)` -> void.
 *   Missing row -> `NotFoundError`.
 * - `listFlagTypes()` now orders by `(sortkey, name)` ascending (sortkey default 0).
 * `setFlag` / `clearFlag` behavior changes:
 * - Grant group: when `grantGroupId` is set, '+'/'-' require the setter (resolved by
 *   `setterEmail` -> user -> group membership) to be a member; otherwise `ForbiddenError`
 *   and no write. No grant group keeps the M5 open behavior.
 * - Request group: when `requestGroupId` is set, '?' additionally requires the setter to be
 *   a member; otherwise `ForbiddenError` and no write.
 * - Requestee specification: when `isRequesteeEnabled` is false, a `requesteeEmail` with '?'
 *   -> `ValidationError`.
 * - Inclusion/exclusion: with no inclusion rows the type applies everywhere (M5 behavior).
 *   With inclusion rows the target bug's `Product`/`Product/Component` must match one of
 *   them; an exclusion row always wins over an inclusion. Both bug-level and
 *   attachment-level flags follow the rules (an attachment is judged by its bug's product
 *   and component). A non-matching target -> `ValidationError` and no write.
 * - CC list: every `setFlag` and `clearFlag` mails the `ccList` addresses (in addition to
 *   the bug CCs) mentioning `flag:<typeName>`.
 * Admin routes (admin = member of the `admin` group, standard envelope errors):
 * - `PATCH /rest/flag-type/:id` -> 200 row (non-admin 403, unknown id 404, invalid body 400).
 * - `POST /rest/flag-type/:id/inclusions` body `{ target }` -> 201 row (non-admin 403,
 *   unknown type 404, duplicate 409). Same for `/exclusions`.
 * - `DELETE /rest/flag-type/:id/inclusions?target=...` -> 204 (non-admin 403). Same for
 *   `/exclusions`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../src/errors';
import {
  addFlagExclusion,
  addFlagInclusion,
  clearFlag,
  listFlagTypes,
  removeFlagExclusion,
  removeFlagInclusion,
  setFlag,
  updateFlagType,
} from '../../src/repositories/flagRepository';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import {
  addToGroup,
  createApiKeyFor,
  createComponent,
  createGroupRow,
  createProduct,
  createTaxonomy,
  createUser,
  createVersion,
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

let typeSeq = 0;
function makeType(over: { name?: string } = {}) {
  return prisma.flagType.create({ data: { name: over.name ?? `t${++typeSeq}` } });
}

function makeAttachment(bugId: number) {
  return prisma.attachment.create({
    data: {
      bugId,
      authorEmail: 'a@x.io',
      filename: 'f',
      mimeType: 'text/plain',
      size: 1,
      content: Buffer.from('x'),
    },
  });
}

/** A taxonomy-shaped object for insertBug when the component was created separately. */
const bugTax = (
  product: Taxonomy['product'],
  component: Taxonomy['component'],
  version: Taxonomy['version'],
): Taxonomy => ({ product, component, version });

// createProduct does not create a Version; bugs need one, so make it explicitly.
const anyVersion = (productId: number) => createVersion(productId);

/** A requestable type wired to a grant group and a request group with one member each. */
async function makeGroupedType() {
  const grantee = await createUser({ email: 'grantee@x.io' });
  const requester = await createUser({ email: 'requester@x.io' });
  const outsider = await createUser({ email: 'outsider@x.io' });
  const grantGroup = await createGroupRow('flag-grantors');
  const requestGroup = await createGroupRow('flag-requesters');
  await addToGroup(grantee.id, grantGroup.id);
  await addToGroup(requester.id, requestGroup.id);
  const type = await makeType({ name: 'grouped' });
  const updated = await updateFlagType(type.id, {
    grantGroupId: grantGroup.id,
    requestGroupId: requestGroup.id,
    isRequestable: true,
  });
  return { type: updated, grantGroup, requestGroup, grantee, requester, outsider };
}

describe('updateFlagType (task 28)', () => {
  it('sets sortkey, ccList, grantGroupId, requestGroupId and isRequesteeEnabled', async () => {
    const group = await createGroupRow('g');
    const type = await makeType();

    const row = await updateFlagType(type.id, {
      sortkey: 500,
      ccList: 'a@x.io,b@x.io',
      grantGroupId: group.id,
      requestGroupId: group.id,
      isRequesteeEnabled: false,
    });

    expect(row).toMatchObject({
      id: type.id,
      sortkey: 500,
      ccList: 'a@x.io,b@x.io',
      grantGroupId: group.id,
      requestGroupId: group.id,
      isRequesteeEnabled: false,
    });
  });

  it('clears a grant group with null', async () => {
    const group = await createGroupRow('g');
    const type = await makeType();
    await updateFlagType(type.id, { grantGroupId: group.id });

    expect(await updateFlagType(type.id, { grantGroupId: null })).toMatchObject({
      grantGroupId: null,
    });
  });

  it('throws NotFoundError for an unknown id', async () => {
    await expect(updateFlagType(999999, { sortkey: 1 })).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('sort key (task 28)', () => {
  it('lists flag types ordered by sortkey then name', async () => {
    const low = await makeType({ name: 'zeta' });
    const high = await makeType({ name: 'alpha' });
    const tie = await makeType({ name: 'aaa' });
    await updateFlagType(low.id, { sortkey: 0 });
    await updateFlagType(high.id, { sortkey: 100 });
    await updateFlagType(tie.id, { sortkey: 0 });

    const names = (await listFlagTypes()).map((t) => t.name);

    expect(names).toEqual(['aaa', 'zeta', 'alpha']);
  });
});

describe('grant group (task 28)', () => {
  it.each(['+', '-'])("forbids a non-member from setting '%s'", async (status) => {
    const { type, outsider } = await makeGroupedType();
    const bug = await insertBug(await createTaxonomy());

    await expect(setFlag(bug.id, null, type.id, status, outsider.email)).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    expect(await prisma.flag.count()).toBe(0);
  });

  it('lets a grant group member set the flag', async () => {
    const { type, grantee } = await makeGroupedType();
    const bug = await insertBug(await createTaxonomy());

    const flag = await setFlag(bug.id, null, type.id, '+', grantee.email);

    expect(flag).toMatchObject({ status: '+', setterEmail: grantee.email });
  });

  it('leaves the flag open to everyone once the grant group is cleared', async () => {
    const { type, outsider, grantGroup } = await makeGroupedType();
    await updateFlagType(type.id, { grantGroupId: null });
    const bug = await insertBug(await createTaxonomy());

    expect(await prisma.groupMember.count({ where: { groupId: grantGroup.id } })).toBeGreaterThan(
      0,
    ); // group still exists, just unlinked
    const flag = await setFlag(bug.id, null, type.id, '+', outsider.email);

    expect(flag.status).toBe('+');
  });
});

describe('request group (task 28)', () => {
  it('forbids a non-member from requesting the flag', async () => {
    const { type, outsider } = await makeGroupedType();
    const bug = await insertBug(await createTaxonomy());

    await expect(
      setFlag(bug.id, null, type.id, '?', outsider.email, 'r@x.io'),
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect(await prisma.flag.count()).toBe(0);
  });

  it('lets a request group member request the flag', async () => {
    const { type, requester } = await makeGroupedType();
    const bug = await insertBug(await createTaxonomy());

    const flag = await setFlag(bug.id, null, type.id, '?', requester.email, 'r@x.io');

    expect(flag).toMatchObject({ status: '?', requesteeEmail: 'r@x.io' });
  });
});

describe('requestee-enabled (task 28)', () => {
  it('rejects a requestee when the type is not requestee-enabled', async () => {
    const type = await makeType();
    await updateFlagType(type.id, { isRequestable: true, isRequesteeEnabled: false });
    const bug = await insertBug(await createTaxonomy());

    await expect(setFlag(bug.id, null, type.id, '?', 's@x.io', 'r@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.flag.count()).toBe(0);
  });

  it('accepts and stores a requestee when the type is requestee-enabled', async () => {
    const type = await makeType();
    await updateFlagType(type.id, { isRequestable: true, isRequesteeEnabled: true });
    const bug = await insertBug(await createTaxonomy());

    const flag = await setFlag(bug.id, null, type.id, '?', 's@x.io', 'r@x.io');

    expect(flag).toMatchObject({ status: '?', requesteeEmail: 'r@x.io' });
  });
});

describe('cc list (task 28)', () => {
  it('mails the ccList addresses on setFlag', async () => {
    const type = await makeType({ name: 'review' });
    await updateFlagType(type.id, { ccList: 'watch1@x.io,watch2@x.io' });
    const bug = await insertBug(await createTaxonomy());
    // Unknown-recipient suppression: ccList addresses must be registered users.
    await createUser({ email: 'watch1@x.io' });
    await createUser({ email: 'watch2@x.io' });
    clearSentMails();

    await setFlag(bug.id, null, type.id, '+', 's@x.io');

    const recipients = getSentMails().map((m) => String(m.to));
    expect(recipients).toEqual(expect.arrayContaining(['watch1@x.io', 'watch2@x.io']));
    const mail = getSentMails().find((m) => String(m.to) === 'watch1@x.io');
    expect(mail?.text).toContain('flag:review');
  });

  it('mails the ccList addresses on clearFlag', async () => {
    const type = await makeType({ name: 'review' });
    await updateFlagType(type.id, { ccList: 'watch1@x.io' });
    const bug = await insertBug(await createTaxonomy());
    // Unknown-recipient suppression: ccList addresses must be registered users.
    await createUser({ email: 'watch1@x.io' });
    const flag = await setFlag(bug.id, null, type.id, '+', 's@x.io');
    clearSentMails();

    await clearFlag(flag.id, 's@x.io');

    const mail = getSentMails().find((m) => String(m.to) === 'watch1@x.io');
    expect(mail?.text).toContain('flag:review');
  });
});

describe('inclusion and exclusion (task 28)', () => {
  it('restricts a product-level inclusion to that product', async () => {
    const inTax = await createTaxonomy('in');
    const outTax = await createTaxonomy('out');
    const type = await makeType();
    await addFlagInclusion(type.id, inTax.product.name);

    const accepted = await setFlag((await insertBug(inTax)).id, null, type.id, '+', 's@x.io');
    expect(accepted.status).toBe('+');

    const bugOut = await insertBug(outTax);
    await expect(setFlag(bugOut.id, null, type.id, '+', 's@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.flag.count()).toBe(1);
  });

  it('restricts a component-level inclusion to that component', async () => {
    const product = await createProduct('Pc');
    const inComp = await createComponent(product.id, 'InComp');
    const outComp = await createComponent(product.id, 'OutComp');
    const type = await makeType();
    await addFlagInclusion(type.id, `${product.name}/${inComp.name}`);

    const version = await anyVersion(product.id);
    const inBug = await insertBug(bugTax(product, inComp, version));
    await expect(setFlag(inBug.id, null, type.id, '+', 's@x.io')).resolves.toMatchObject({
      status: '+',
    });

    const outBug = await insertBug(bugTax(product, outComp, version));
    await expect(setFlag(outBug.id, null, type.id, '+', 's@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('lets an exclusion override a product-level inclusion', async () => {
    const taxonomy = await createTaxonomy('ex');
    const otherComp = await createComponent(taxonomy.product.id, 'Excluded');
    const type = await makeType();
    await addFlagInclusion(type.id, taxonomy.product.name);
    await addFlagExclusion(type.id, `${taxonomy.product.name}/${otherComp.name}`);

    const good = await insertBug(taxonomy);
    await expect(setFlag(good.id, null, type.id, '+', 's@x.io')).resolves.toMatchObject({
      status: '+',
    });

    const bad = await insertBug(bugTax(taxonomy.product, otherComp, taxonomy.version));
    await expect(setFlag(bad.id, null, type.id, '+', 's@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.flag.count()).toBe(1);
  });

  it('applies the same rules to attachment flags via the attachment bug', async () => {
    const tax = await createTaxonomy('att');
    const otherProduct = await createProduct('OtherAtt');
    const type = await makeType();
    await addFlagInclusion(type.id, tax.product.name);

    const inBug = await insertBug(tax);
    const inAtt = await makeAttachment(inBug.id);
    await expect(setFlag(inBug.id, inAtt.id, type.id, '+', 's@x.io')).resolves.toMatchObject({
      attachmentId: inAtt.id,
    });

    const otherVersion = await anyVersion(otherProduct.id);
    const outBug = await insertBug(
      bugTax(otherProduct, await createComponent(otherProduct.id), otherVersion),
    );
    const outAtt = await makeAttachment(outBug.id);
    await expect(setFlag(outBug.id, outAtt.id, type.id, '+', 's@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.flag.count()).toBe(1);
  });

  it('reopens the type everywhere once its last inclusion is removed', async () => {
    const tax = await createTaxonomy('rm');
    const elsewhere = await createTaxonomy('rm2');
    const type = await makeType();
    await addFlagInclusion(type.id, tax.product.name);
    await removeFlagInclusion(type.id, tax.product.name);

    const bug = await insertBug(elsewhere);
    await expect(setFlag(bug.id, null, type.id, '+', 's@x.io')).resolves.toMatchObject({
      status: '+',
    });
  });

  it('accepts the previously excluded target after removeFlagExclusion', async () => {
    const tax = await createTaxonomy('rmx');
    const type = await makeType();
    await addFlagExclusion(type.id, tax.product.name);
    const bug = await insertBug(tax);
    await expect(setFlag(bug.id, null, type.id, '+', 's@x.io')).rejects.toBeInstanceOf(
      ValidationError,
    );

    await removeFlagExclusion(type.id, tax.product.name);

    await expect(setFlag(bug.id, null, type.id, '+', 's@x.io')).resolves.toMatchObject({
      status: '+',
    });
  });

  it('throws ConflictError for a duplicate inclusion target', async () => {
    const tax = await createTaxonomy('dup');
    const type = await makeType();
    await addFlagInclusion(type.id, tax.product.name);

    await expect(addFlagInclusion(type.id, tax.product.name)).rejects.toBeInstanceOf(ConflictError);
  });

  it('throws NotFoundError for removal of a missing inclusion', async () => {
    const type = await makeType();

    await expect(removeFlagInclusion(type.id, 'Nope')).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('flag-type admin routes (task 28)', () => {
  it('PATCH updates the type and returns the row', async () => {
    const headers = await authed(true);
    const type = await makeType();

    const res = await app.inject({
      method: 'PATCH',
      url: `/rest/flag-type/${type.id}`,
      headers,
      payload: { sortkey: 42, ccList: 'c@x.io' },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: type.id, sortkey: 42, ccList: 'c@x.io' });

    // Unknown id: must be the route's own 404 (standard envelope), not just any 404.
    const missing = await app.inject({
      method: 'PATCH',
      url: '/rest/flag-type/999999',
      headers,
      payload: { sortkey: 42 },
    });
    expect(missing.statusCode).toBe(404);
    expect(missing.json()).toMatchObject(envelope(404));
  });

  it('PATCH returns 403 for a non-admin', async () => {
    const headers = await authed(false);
    const type = await makeType();

    const res = await app.inject({
      method: 'PATCH',
      url: `/rest/flag-type/${type.id}`,
      headers,
      payload: { sortkey: 42 },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toMatchObject(envelope(403));
  });

  it('POST adds an inclusion and DELETE removes it', async () => {
    const headers = await authed(true);
    const type = await makeType();

    const add = await app.inject({
      method: 'POST',
      url: `/rest/flag-type/${type.id}/inclusions`,
      headers,
      payload: { target: 'P1' },
    });
    expect(add.statusCode).toBe(201);
    expect(add.json()).toMatchObject({ flagTypeId: type.id, target: 'P1' });

    const del = await app.inject({
      method: 'DELETE',
      url: `/rest/flag-type/${type.id}/inclusions`,
      headers,
      query: { target: 'P1' },
    });
    expect(del.statusCode).toBe(204);
  });

  it('POST exclusion returns 403 for a non-admin', async () => {
    const headers = await authed(false);
    const type = await makeType();

    const res = await app.inject({
      method: 'POST',
      url: `/rest/flag-type/${type.id}/exclusions`,
      headers,
      payload: { target: 'P1' },
    });

    expect(res.statusCode).toBe(403);
    expect(res.json()).toMatchObject(envelope(403));
  });
});
