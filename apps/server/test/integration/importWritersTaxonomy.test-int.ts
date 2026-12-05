/**
 * M2 task 21 (and group controls). Contract for src/import/writers/taxonomy.ts (see helpers/importWriters.ts
 * for WriterContext, ImportMap entity names and report rules):
 *
 *   writeTaxonomy(ctx: WriterContext, input: {
 *     classifications: { id, name }[];
 *     products: { id, name, classification_id, isactive }[];
 *     components: { id, name, product_id, initialowner, initialqacontact }[];
 *     componentCcs: { user_id, component_id }[];
 *     versions: { id, value, product_id }[];
 *     milestones: { id, value, product_id }[];
 *     keywords: { id, name }[];                       // keyworddefs rows
 *     lookups: { userEmail(id: number): string | null };
 *   }): Promise<void>
 *   - Upserts by natural key: classification by name, product by name, component/version/milestone by
 *     (target product, name), keyword by name. An existing target row is reused (never duplicated,
 *     never updated) and still gets an ImportMap row.
 *   - Component.defaultAssignee = folded email of initialowner. ComponentCc.email = folded email of
 *     each component_cc user. Order: classifications, products, components, versions, milestones, keywords.
 *   - ImportMap entities: classification, product, component, version, milestone, keyword.
 *   - A row already in ImportMap is skipped: report.skipped(entity), no write.
 *
 *   writeGroupControls(ctx, input: { controls: GroupControlRow[] }): Promise<void>   (same module)
 *   - Needs products and groups already imported (ImportMap 'product' and 'group'). Writes one
 *     ProductGroupControl per row using mapGroupControl (Control values as the enum names), and runs
 *     diffVisibility so that a Mandatory control adds a STRICTER_CONTROL warning. CANEDIT_IGNORED and
 *     other mapGroupControl warnings go to ctx.report. A row already present is skipped.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { createProduct } from '../helpers/fixtures';
import {
  importTaxonomy,
  importUsers,
  newCtx,
  readSource,
  warningCodes,
  writer,
  type Source,
} from '../helpers/importWriters';

let s: Source;
beforeAll(async () => {
  s = await readSource();
});

const mapRow = (entity: string, sourceId: number) =>
  prisma.importMap.findUnique({ where: { entity_sourceId: { entity, sourceId } } });

describe('writeTaxonomy (task 21)', () => {
  it('creates the classification and records it in ImportMap', async () => {
    await importTaxonomy(newCtx(), s);

    const row = await prisma.classification.findUnique({ where: { name: 'Unclassified' } });
    expect(row).not.toBeNull();
    expect((await mapRow('classification', 1))!.targetId).toBe(row!.id);
  });

  it('creates both products under the mapped classification and records them in ImportMap', async () => {
    await importTaxonomy(newCtx(), s);

    const widgets = await prisma.product.findUnique({ where: { name: 'Widgets' } });
    const gadgets = await prisma.product.findUnique({ where: { name: 'Gadgets' } });
    const cls = await prisma.classification.findUnique({ where: { name: 'Unclassified' } });
    expect(widgets!.classificationId).toBe(cls!.id);
    expect(gadgets!.classificationId).toBe(cls!.id);
    expect((await mapRow('product', 1))!.targetId).toBe(widgets!.id);
    expect((await mapRow('product', 2))!.targetId).toBe(gadgets!.id);
  });

  it('creates a component under its mapped product with the folded initial owner as default assignee', async () => {
    await importTaxonomy(newCtx(), s);

    const gadgets = await prisma.product.findUnique({ where: { name: 'Gadgets' } });
    const frame = await prisma.component.findFirst({ where: { name: 'Frame' } });
    expect(frame!.productId).toBe(gadgets!.id);
    expect(frame!.defaultAssignee).toBe('bob@example.com');
    expect((await mapRow('component', 2))!.targetId).toBe(frame!.id);
  });

  it('writes component_cc users as folded ComponentCc emails', async () => {
    await importTaxonomy(newCtx(), s);

    const frame = await prisma.component.findFirst({ where: { name: 'Frame' } });
    const ccs = await prisma.componentCc.findMany({ where: { componentId: frame!.id } });
    expect(ccs.map((c) => c.email)).toEqual(['bob@example.com']);
  });

  it('creates versions and milestones per product, mapped in ImportMap', async () => {
    await importTaxonomy(newCtx(), s);

    const gadgets = await prisma.product.findUnique({ where: { name: 'Gadgets' } });
    const version = await prisma.version.findFirst({
      where: { productId: gadgets!.id, name: '2.0' },
    });
    const milestone = await prisma.milestone.findFirst({
      where: { productId: gadgets!.id, name: 'M1' },
    });
    expect(version).not.toBeNull();
    expect(milestone).not.toBeNull();
    expect((await mapRow('version', 2))!.targetId).toBe(version!.id);
    expect((await mapRow('milestone', 2))!.targetId).toBe(milestone!.id);
  });

  it('creates keywords in the Keyword table, mapped in ImportMap', async () => {
    await importTaxonomy(newCtx(), s);

    const names = (await prisma.keyword.findMany({ orderBy: { name: 'asc' } })).map((k) => k.name);
    expect(names).toEqual(['crash', 'regression']);
    const crash = await prisma.keyword.findUnique({ where: { name: 'crash' } });
    expect((await mapRow('keyword', 2))!.targetId).toBe(crash!.id);
  });

  it('counts written rows per entity in the report', async () => {
    const ctx = newCtx();

    await importTaxonomy(ctx, s);

    const { entities } = ctx.report.build();
    expect(entities.product!.written).toBe(2);
    expect(entities.component!.written).toBe(2);
    expect(entities.keyword!.written).toBe(2);
  });

  it('second call writes 0 rows and reports every product and keyword as skipped', async () => {
    await importTaxonomy(newCtx(), s);
    const second = newCtx();

    await importTaxonomy(second, s);

    const { entities } = second.report.build();
    expect(Object.values(entities).reduce((n, e) => n + e.written, 0)).toBe(0);
    expect(entities.product!.skipped).toBe(2);
    expect(entities.keyword!.skipped).toBe(2);
  });

  it('second call does not duplicate any taxonomy row', async () => {
    await importTaxonomy(newCtx(), s);
    const before = await Promise.all([
      prisma.product.count(),
      prisma.component.count(),
      prisma.version.count(),
      prisma.milestone.count(),
      prisma.keyword.count(),
      prisma.componentCc.count(),
      prisma.importMap.count(),
    ]);

    await importTaxonomy(newCtx(), s);

    const after = await Promise.all([
      prisma.product.count(),
      prisma.component.count(),
      prisma.version.count(),
      prisma.milestone.count(),
      prisma.keyword.count(),
      prisma.componentCc.count(),
      prisma.importMap.count(),
    ]);
    expect(after).toEqual(before);
  });

  it('reuses an existing target product with the same name and maps it', async () => {
    const existing = await createProduct('Widgets');

    await importTaxonomy(newCtx(), s);

    expect(await prisma.product.count({ where: { name: 'Widgets' } })).toBe(1);
    expect((await mapRow('product', 1))!.targetId).toBe(existing.id);
  });

  it('reuses an existing target keyword with the same name and maps it', async () => {
    const existing = await prisma.keyword.create({ data: { name: 'crash' } });

    await importTaxonomy(newCtx(), s);

    expect(await prisma.keyword.count({ where: { name: 'crash' } })).toBe(1);
    expect((await mapRow('keyword', 2))!.targetId).toBe(existing.id);
  });
});

describe('writeGroupControls', () => {
  async function importControls(ctx = newCtx()) {
    await importUsers(ctx, s);
    await importTaxonomy(ctx, s);
    const { writeGroupControls } = await writer('taxonomy');
    await writeGroupControls(ctx, { controls: s.group_control_map! });
    return ctx;
  }

  it('writes a ProductGroupControl with mapped control values and flags', async () => {
    await importControls();

    const gadgets = await prisma.product.findUnique({ where: { name: 'Gadgets' } });
    const insider = await prisma.group.findUnique({ where: { name: 'insider' } });
    const row = await prisma.productGroupControl.findUnique({
      where: { productId_groupId: { productId: gadgets!.id, groupId: insider!.id } },
    });
    expect(row).toMatchObject({
      memberControl: 'Open',
      otherControl: 'Mandatory',
      entry: true,
      canConfirm: true,
    });
  });

  it('warns STRICTER_CONTROL for the Mandatory product and CANEDIT_IGNORED for canedit', async () => {
    const ctx = await importControls();

    expect(warningCodes(ctx)).toEqual(
      expect.arrayContaining(['STRICTER_CONTROL', 'CANEDIT_IGNORED']),
    );
  });

  it('second call writes no control rows and does not duplicate them', async () => {
    await importControls();
    const second = newCtx();
    const { writeGroupControls } = await writer('taxonomy');

    await writeGroupControls(second, { controls: s.group_control_map! });

    expect(second.report.build().entities.groupControl!.written).toBe(0);
    expect(await prisma.productGroupControl.count()).toBe(2);
  });
});
