import { mapClassification, type ClassificationRow } from '../transform/taxonomy';
import { foldEmail } from '../transform/email';
import { mapGroupControl, diffVisibility, type GroupControlRow } from '../transform/permissions';
import { lookupMap, recordMap, type WriterContext } from './context';

interface Named {
  id: number;
  name: string;
}

export interface TaxonomyInput {
  classifications: ClassificationRow[];
  products: { id: number; name: string; classification_id: number }[];
  components: { id: number; name: string; product_id: number; initialowner: number }[];
  componentCcs: { user_id: number; component_id: number }[];
  versions: { id: number; value: string; product_id: number }[];
  milestones: { id: number; value: string; product_id: number }[];
  keywords: Named[];
  lookups: { userEmail(id: number): string | null };
}

export async function writeTaxonomy(ctx: WriterContext, input: TaxonomyInput): Promise<void> {
  const { prisma, report } = ctx;

  /** Skips mapped rows; otherwise finds the target row by natural key or creates it, then maps it. */
  async function upsert(
    entity: string,
    sourceId: number,
    find: () => Promise<{ id: number } | null>,
    create: () => Promise<{ id: number }>,
  ): Promise<{ id: number; created: boolean } | null> {
    if ((await lookupMap(prisma, entity, sourceId)) !== null) {
      report.skipped(entity);
      return null;
    }
    const existing = await find();
    const row = existing ?? (await create());
    await recordMap(prisma, entity, sourceId, row.id);
    if (existing) report.skipped(entity);
    else report.written(entity);
    return { id: row.id, created: !existing };
  }

  const target = async (entity: string, sourceId: number): Promise<number> => {
    const id = await lookupMap(prisma, entity, sourceId);
    if (id === null) throw new Error(`${entity} ${sourceId} is not imported`);
    return id;
  };

  for (const row of input.classifications) {
    const c = mapClassification(row);
    await upsert(
      'classification',
      row.id,
      () => prisma.classification.findUnique({ where: { name: c.name } }),
      () =>
        prisma.classification.create({
          data: { name: c.name, description: c.description, sortKey: c.sortkey },
        }),
    );
  }

  for (const p of input.products) {
    const classificationId = await target('classification', p.classification_id);
    await upsert(
      'product',
      p.id,
      () => prisma.product.findUnique({ where: { name: p.name } }),
      () => prisma.product.create({ data: { name: p.name, classificationId } }),
    );
  }

  for (const c of input.components) {
    const productId = await target('product', c.product_id);
    const owner = input.lookups.userEmail(c.initialowner);
    const res = await upsert(
      'component',
      c.id,
      () => prisma.component.findUnique({ where: { productId_name: { productId, name: c.name } } }),
      () =>
        prisma.component.create({
          data: {
            name: c.name,
            productId,
            defaultAssignee: owner === null ? '' : foldEmail(owner),
          },
        }),
    );
    if (!res) continue;
    const emails = input.componentCcs
      .filter((cc) => cc.component_id === c.id)
      .map((cc) => input.lookups.userEmail(cc.user_id))
      .filter((e): e is string => e !== null)
      .map(foldEmail);
    await prisma.componentCc.createMany({
      data: [...new Set(emails)].map((email) => ({ componentId: res.id, email })),
      skipDuplicates: true,
    });
  }

  for (const v of input.versions) {
    const productId = await target('product', v.product_id);
    await upsert(
      'version',
      v.id,
      () => prisma.version.findUnique({ where: { productId_name: { productId, name: v.value } } }),
      () => prisma.version.create({ data: { name: v.value, productId } }),
    );
  }

  for (const m of input.milestones) {
    const productId = await target('product', m.product_id);
    await upsert(
      'milestone',
      m.id,
      () =>
        prisma.milestone.findUnique({ where: { productId_name: { productId, name: m.value } } }),
      () => prisma.milestone.create({ data: { name: m.value, productId } }),
    );
  }

  for (const k of input.keywords)
    await upsert(
      'keyword',
      k.id,
      () => prisma.keyword.findUnique({ where: { name: k.name } }),
      () => prisma.keyword.create({ data: { name: k.name } }),
    );
}

export async function writeGroupControls(
  ctx: WriterContext,
  input: { controls: GroupControlRow[] },
): Promise<void> {
  const { prisma, report } = ctx;
  const warn = report.warn.bind(report);
  const mapped = input.controls.map((row) => mapGroupControl(row, warn));
  diffVisibility(mapped, warn);
  for (const c of mapped) {
    const productId = await lookupMap(prisma, 'product', c.productId);
    const groupId = await lookupMap(prisma, 'group', c.groupId);
    if (productId === null || groupId === null) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'groupControl',
        sourceId: c.productId,
        message: `Group control for product ${c.productId} and group ${c.groupId} has no imported parent`,
      });
      continue;
    }
    const where = { productId_groupId: { productId, groupId } };
    if (await prisma.productGroupControl.findUnique({ where })) {
      report.skipped('groupControl');
      continue;
    }
    await prisma.productGroupControl.create({
      data: {
        productId,
        groupId,
        memberControl: c.memberControl as never,
        otherControl: c.otherControl as never,
        entry: c.entry,
        canConfirm: c.canConfirm,
        editBugs: c.editBugs,
      },
    });
    report.written('groupControl');
  }
}
