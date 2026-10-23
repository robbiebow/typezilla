import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';

async function makeProduct(name = 'P') {
  const classification = await prisma.classification.create({ data: { name: `C-${name}` } });
  return prisma.product.create({ data: { name, classificationId: classification.id } });
}

async function makeComponent(productId: number, name = 'C') {
  return prisma.component.create({ data: { name, productId, defaultAssignee: 'a@x.io' } });
}

async function makeVersion(productId: number, name = 'unspecified') {
  return prisma.version.create({ data: { name, productId } });
}

async function makeBug() {
  const product = await makeProduct();
  const component = await makeComponent(product.id);
  const version = await makeVersion(product.id);
  const bug = await prisma.bug.create({
    data: {
      productId: product.id,
      componentId: component.id,
      versionId: version.id,
      summary: 's',
      status: 'UNCONFIRMED',
      reporterEmail: 'r@x.io',
    },
  });
  return { product, component, version, bug };
}

describe('schema: classification and product (task 3)', () => {
  it('persists a classification', async () => {
    const created = await prisma.classification.create({ data: { name: 'X' } });

    const found = await prisma.classification.findUnique({ where: { id: created.id } });

    expect(found?.name).toBe('X');
  });

  it('persists a product linked to its classification', async () => {
    const classification = await prisma.classification.create({ data: { name: 'X' } });

    const product = await prisma.product.create({
      data: { name: 'P', classificationId: classification.id },
    });

    const found = await prisma.product.findUnique({ where: { id: product.id } });
    expect(found).toMatchObject({ name: 'P', classificationId: classification.id });
  });
});

describe('schema: component and componentCc (task 4)', () => {
  it('persists a component with a default assignee linked to its product', async () => {
    const product = await makeProduct();

    const component = await prisma.component.create({
      data: { name: 'C', productId: product.id, defaultAssignee: 'a@x.io' },
    });

    const found = await prisma.component.findUnique({ where: { id: component.id } });
    expect(found).toMatchObject({ name: 'C', productId: product.id, defaultAssignee: 'a@x.io' });
  });

  it('persists a componentCc row linking a component to an email', async () => {
    const product = await makeProduct();
    const component = await makeComponent(product.id);

    const cc = await prisma.componentCc.create({
      data: { componentId: component.id, email: 'cc@x.io' },
    });

    const rows = await prisma.componentCc.findMany({ where: { componentId: component.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: cc.id, componentId: component.id, email: 'cc@x.io' });
  });
});

describe('schema: version and milestone (task 5)', () => {
  it('persists a version linked to a product', async () => {
    const product = await makeProduct();

    const version = await prisma.version.create({ data: { name: '1.0', productId: product.id } });

    const found = await prisma.version.findUnique({ where: { id: version.id } });
    expect(found).toMatchObject({ name: '1.0', productId: product.id });
  });

  it('persists a milestone linked to a product', async () => {
    const product = await makeProduct();

    const milestone = await prisma.milestone.create({
      data: { name: '---', productId: product.id },
    });

    const found = await prisma.milestone.findUnique({ where: { id: milestone.id } });
    expect(found).toMatchObject({ name: '---', productId: product.id });
  });

  it('rejects a duplicate version name within the same product', async () => {
    const product = await makeProduct();
    await prisma.version.create({ data: { name: '1.0', productId: product.id } });

    const duplicate = prisma.version.create({ data: { name: '1.0', productId: product.id } });

    await expect(duplicate).rejects.toMatchObject({ code: 'P2002' });
  });

  it('allows the same version name in different products', async () => {
    const p1 = await makeProduct('P1');
    const p2 = await makeProduct('P2');
    await prisma.version.create({ data: { name: '1.0', productId: p1.id } });

    const other = await prisma.version.create({ data: { name: '1.0', productId: p2.id } });

    expect(other.productId).toBe(p2.id);
  });

  it('rejects a duplicate milestone name within the same product', async () => {
    const product = await makeProduct();
    await prisma.milestone.create({ data: { name: 'M1', productId: product.id } });

    const duplicate = prisma.milestone.create({ data: { name: 'M1', productId: product.id } });

    await expect(duplicate).rejects.toMatchObject({ code: 'P2002' });
  });
});

describe('schema: bug (task 6)', () => {
  it('persists a bug with default severity, priority and null resolution', async () => {
    const { bug } = await makeBug();

    const found = await prisma.bug.findUnique({ where: { id: bug.id } });

    expect(found).toMatchObject({
      summary: 's',
      status: 'UNCONFIRMED',
      reporterEmail: 'r@x.io',
      severity: 'normal',
      priority: 'P3',
      resolution: null,
    });
  });

  it('links the bug to its product, component and version', async () => {
    const { bug, product, component, version } = await makeBug();

    const found = await prisma.bug.findUnique({ where: { id: bug.id } });

    expect(found).toMatchObject({
      productId: product.id,
      componentId: component.id,
      versionId: version.id,
    });
  });

  it('rejects a bug whose product does not exist', async () => {
    const { component, version } = await makeBug();

    const orphan = prisma.bug.create({
      data: {
        productId: 999_999,
        componentId: component.id,
        versionId: version.id,
        summary: 's',
        status: 'UNCONFIRMED',
        reporterEmail: 'r@x.io',
      },
    });

    await expect(orphan).rejects.toMatchObject({ code: 'P2003' });
  });
});

describe('schema: bugComment (task 7)', () => {
  it('persists a comment with isPrivate defaulting to false and a numeric id', async () => {
    const { bug } = await makeBug();

    const comment = await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'r@x.io', text: 'hello' },
    });

    expect(typeof comment.id).toBe('number');
    expect(comment.isPrivate).toBe(false);
    expect(comment).toMatchObject({ bugId: bug.id, authorEmail: 'r@x.io', text: 'hello' });
    expect(comment.createdAt).toBeInstanceOf(Date);
  });

  it('assigns increasing ids to successive comments', async () => {
    const { bug } = await makeBug();

    const first = await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'r@x.io', text: 'one' },
    });
    const second = await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'r@x.io', text: 'two' },
    });

    expect(second.id).toBeGreaterThan(first.id);
  });
});

describe('schema: bugActivity (task 8)', () => {
  it('persists an activity row with a non-null createdAt', async () => {
    const { bug } = await makeBug();

    const activity = await prisma.bugActivity.create({
      data: { bugId: bug.id, actorEmail: 'u@x.io', field: 'summary', oldValue: 'a', newValue: 'b' },
    });

    expect(activity).toMatchObject({
      bugId: bug.id,
      actorEmail: 'u@x.io',
      field: 'summary',
      oldValue: 'a',
      newValue: 'b',
    });
    expect(activity.createdAt).toBeInstanceOf(Date);
  });
});
