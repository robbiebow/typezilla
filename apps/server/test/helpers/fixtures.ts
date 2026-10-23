import { prisma } from '../../src/db';

/** Creates a classification and a product under it. */
export async function createProduct(name = 'P') {
  const classification = await prisma.classification.create({ data: { name: `C-${name}` } });
  return prisma.product.create({ data: { name, classificationId: classification.id } });
}

export function createComponent(productId: number, name = 'C') {
  return prisma.component.create({ data: { name, productId, defaultAssignee: 'a@x.io' } });
}

export function createVersion(productId: number, name = 'unspecified') {
  return prisma.version.create({ data: { name, productId } });
}

/** Creates a product with one component and one version. `suffix` keeps names unique across calls. */
export async function createTaxonomy(suffix = '1') {
  const product = await createProduct(`P${suffix}`);
  const component = await createComponent(product.id, `Comp${suffix}`);
  const version = await createVersion(product.id, `v${suffix}`);
  return { product, component, version };
}

export type Taxonomy = Awaited<ReturnType<typeof createTaxonomy>>;

/** Inserts a bug directly through Prisma, bypassing the repositories. */
export function insertBug(taxonomy: Taxonomy) {
  return prisma.bug.create({
    data: {
      productId: taxonomy.product.id,
      componentId: taxonomy.component.id,
      versionId: taxonomy.version.id,
      summary: 's',
      status: 'UNCONFIRMED',
      reporterEmail: 'r@x.io',
    },
  });
}
