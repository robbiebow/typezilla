/**
 * M2 task 41 (RED, unit): importer classifications, group inheritance and
 * flag inclusions/exclusions.
 *
 * Contract for the builder (task 42):
 *
 * A. Classifications. Bugzilla 5.2 `classifications` has (id, name,
 *    description, sortkey) — description and sortkey are new since the M0
 *    importer shape. `transform/taxonomy.ts` (or the taxonomy transform's
 *    home) gains `mapClassification(row)` -> { name, description, sortkey }
 *    (null description stays null), and `writeTaxonomy` passes description and
 *    sortKey to `classification.create` (the Classification model's sortKey;
 *    description is delivered by the M2 schema task).
 *
 * B. Group inheritance. `group_group_map` (member_id, grantor_id, grant_type)
 *    currently only flattens effective memberships; the GroupInheritance
 *    model must be populated too.
 *      - `transform/groups.ts` gains `mapGroupInheritance(rows)` ->
 *        { groupId, memberGroupId }[] for grant_type = 0 rows (membership
 *        inheritance only; bless/owner grants are not inheritance), keeping
 *        SOURCE ids and skipping self-edges (member_id = grantor_id).
 *      - `writers/groups.ts` (new, or an extension of writers/users.ts) gains
 *        `writeGroupInheritance(ctx, { rows })`: source ids resolve through
 *        the 'group' ImportMap, unmapped groups are skipped with an
 *        ORPHAN_ROW warning, rows are created with skipDuplicates, and each
 *        created/skipped pair counts entity 'groupInheritance'.
 *
 * C. Flag inclusions/exclusions. `flaginclusions`/`flagexclusions`
 *    (type_id, product_id, component_id) -> FlagInclusion/FlagExclusion.
 *    The target string is a product NAME or "product/component" NAME pair
 *    (the format flagRepository.assertApplies matches against).
 *      - `transform/flag.ts` gains `mapFlagTarget(row, lookups, warn?)` ->
 *        { flagTypeId, target } | null, where lookups = { productName(id),
 *        componentName(id) } over the SOURCE taxonomy rows. Both ids null ->
 *        null (the type applies everywhere: no row). A component row carries
 *        its product: target "product/component". A null product name on a
 *        product (or component) row -> null with warning
 *        'FLAG_TARGET_UNMAPPED'.
 *      - `writers/flags.ts` gains `writeFlagTargets(ctx, { inclusions,
 *        exclusions })`: the flagTypeId resolves through the 'flagtype'
 *        ImportMap (unmapped -> ORPHAN_ROW warning, no row), and rows are
 *        created with skipDuplicates into flagInclusion / flagExclusion,
 *        counting entities 'flagInclusion' / 'flagExclusion'.
 *
 * Rows below are the real Bugzilla 5.2 shapes (test/fidelity/bz52-full.sql).
 */
import { describe, expect, it } from 'vitest';
import { ReportBuilder, type ImportWarning } from '../../../src/import/report';

/* Dynamic imports: a missing module fails each test, not the whole file. */
const loadTaxonomyTransform = () =>
  import(/* @vite-ignore */ '../../../src/import/transform/taxonomy') as Promise<
    typeof import('../../../src/import/transform/taxonomy')
  >;
const loadGroupsTransform = () =>
  import(/* @vite-ignore */ '../../../src/import/transform/groups') as Promise<
    typeof import('../../../src/import/transform/groups')
  >;
const loadFlagTransform = () =>
  import(/* @vite-ignore */ '../../../src/import/transform/flag') as Promise<
    typeof import('../../../src/import/transform/flag')
  >;
const loadTaxonomyWriter = () =>
  import(/* @vite-ignore */ '../../../src/import/writers/taxonomy') as Promise<
    typeof import('../../../src/import/writers/taxonomy')
  >;
const loadGroupsWriter = () =>
  import(/* @vite-ignore */ '../../../src/import/writers/groups') as Promise<
    typeof import('../../../src/import/writers/groups')
  >;
const loadFlagsWriter = () =>
  import(/* @vite-ignore */ '../../../src/import/writers/flags') as Promise<
    typeof import('../../../src/import/writers/flags')
  >;

const warnings = () => {
  const list: ImportWarning[] = [];
  return { list, warn: (w: ImportWarning) => list.push(w) };
};

/** ImportMap-backed fake prisma core: recordMap/lookupMap need only these delegates. */
function importMapFake(maps: { entity: string; sourceId: number; targetId: number }[]) {
  const created: { entity: string; sourceId: number; targetId: number }[] = [];
  return {
    created,
    delegate: {
      findMany: async ({ where }: { where: { entity: string } }) =>
        maps.filter((m) => m.entity === where.entity).map((m) => ({ ...m })),
      findUnique: async ({
        where,
      }: {
        where: { entity_sourceId: { entity: string; sourceId: number } };
      }) => {
        const { entity, sourceId } = where.entity_sourceId;
        return maps.find((m) => m.entity === entity && m.sourceId === sourceId) ?? null;
      },
      create: async ({
        data,
      }: {
        data: { entity: string; sourceId: number; targetId: number };
      }) => {
        created.push(data);
        maps.push(data);
        return data;
      },
    },
  };
}

/* ---------------------------- A. classifications ---------------------------- */

describe('mapClassification (Bugzilla 5.2 classifications row)', () => {
  it('maps id, name, description and sortkey', async () => {
    const { mapClassification } = await loadTaxonomyTransform();
    const mapped = mapClassification({
      id: 2,
      name: 'Fidelity',
      description: 'Fidelity products',
      sortkey: 300,
    });

    expect(mapped).toEqual({ name: 'Fidelity', description: 'Fidelity products', sortkey: 300 });
  });

  it('imports a null description as null and keeps the default sortkey of 0', async () => {
    const { mapClassification } = await loadTaxonomyTransform();
    const mapped = mapClassification({
      id: 1,
      name: 'Unclassified',
      description: null,
      sortkey: 0,
    });

    expect(mapped).toEqual({ name: 'Unclassified', description: null, sortkey: 0 });
  });
});

describe('writeTaxonomy classification fields', () => {
  it('creates classifications with description and sortKey', async () => {
    const mapFake = importMapFake([]);
    const created: Record<string, unknown>[] = [];
    const prisma = {
      importMap: mapFake.delegate,
      classification: {
        findUnique: async () => null,
        create: async ({ data }: { data: Record<string, unknown> }) => {
          created.push(data);
          return { id: created.length, ...data };
        },
      },
      product: { findUnique: async () => null, create: async () => ({ id: 1 }) },
      component: { findUnique: async () => null, create: async () => ({ id: 1 }) },
      componentCc: { createMany: async () => ({ count: 0 }) },
      version: { findUnique: async () => null, create: async () => ({ id: 1 }) },
      milestone: { findUnique: async () => null, create: async () => ({ id: 1 }) },
      keyword: { findUnique: async () => null, create: async () => ({ id: 1 }) },
    };
    const { writeTaxonomy } = await loadTaxonomyWriter();
    const report = new ReportBuilder({ dryRun: false });
    await writeTaxonomy(
      { prisma, report } as never,
      {
        classifications: [
          { id: 1, name: 'Fidelity', description: 'Fidelity products', sortkey: 300 },
          { id: 2, name: 'Other', description: null, sortkey: 0 },
        ],
        products: [],
        components: [],
        componentCcs: [],
        versions: [],
        milestones: [],
        keywords: [],
        lookups: { userEmail: () => null },
      } as never,
    );

    expect(created).toEqual([
      { name: 'Fidelity', description: 'Fidelity products', sortKey: 300 },
      { name: 'Other', description: null, sortKey: 0 },
    ]);
  });
});

/* --------------------------- B. group inheritance --------------------------- */

describe('mapGroupInheritance (group_group_map -> GroupInheritance)', () => {
  it('keeps only membership grants (grant_type = 0) as member -> group pairs', async () => {
    const { mapGroupInheritance } = await loadGroupsTransform();
    const mapped = mapGroupInheritance([
      { member_id: 10, grantor_id: 11, grant_type: 0 },
      { member_id: 10, grantor_id: 12, grant_type: 1 },
      { member_id: 10, grantor_id: 13, grant_type: 2 },
    ]);

    expect(mapped).toEqual([{ groupId: 11, memberGroupId: 10 }]);
  });

  it('skips self-edges (Bugzilla seeds member_id = grantor_id for system groups)', async () => {
    const { mapGroupInheritance } = await loadGroupsTransform();
    const mapped = mapGroupInheritance([
      { member_id: 1, grantor_id: 1, grant_type: 0 },
      { member_id: 8, grantor_id: 11, grant_type: 0 },
    ]);

    expect(mapped).toEqual([{ groupId: 11, memberGroupId: 8 }]);
  });

  it('maps an empty group_group_map to no rows', async () => {
    const { mapGroupInheritance } = await loadGroupsTransform();
    expect(mapGroupInheritance([])).toEqual([]);
  });
});

describe('writeGroupInheritance', () => {
  function fakeDb() {
    const mapFake = importMapFake([
      { entity: 'group', sourceId: 11, targetId: 501 },
      { entity: 'group', sourceId: 8, targetId: 508 },
    ]);
    const created: Record<string, unknown>[] = [];
    const createManyCalls: { data: Record<string, unknown>[]; skipDuplicates: boolean }[] = [];
    const groupInheritance = {
      createMany: async (args: { data: Record<string, unknown>[]; skipDuplicates: boolean }) => {
        createManyCalls.push(args);
        created.push(...args.data);
        return { count: args.data.length };
      },
    };
    return {
      prisma: { importMap: mapFake.delegate, groupInheritance },
      created,
      createManyCalls,
      mapFake,
    };
  }

  const write = async (db: ReturnType<typeof fakeDb>, rows: Record<string, unknown>[]) => {
    const { writeGroupInheritance } = await loadGroupsWriter();
    const report = new ReportBuilder({ dryRun: false });
    await writeGroupInheritance({ prisma: db.prisma, report } as never, { rows } as never);
    return report.build();
  };

  it('resolves both group ids through the group ImportMap and creates the rows', async () => {
    const db = fakeDb();
    const report = await write(db, [
      { groupId: 11, memberGroupId: 8 },
      { groupId: 11, memberGroupId: 10 }, // group 10 was never imported
    ]);

    expect(db.created).toEqual([{ groupId: 501, memberGroupId: 508 }]);
    expect(db.createManyCalls).toEqual([
      { data: [{ groupId: 501, memberGroupId: 508 }], skipDuplicates: true },
    ]);
    expect(report.entities).toMatchObject({ groupInheritance: { written: 1 } });
    expect(report.warnings.map((w) => w.code)).toContain('ORPHAN_ROW');
  });

  it('writes nothing when the source has no inheritance rows', async () => {
    const db = fakeDb();
    const report = await write(db, []);

    expect(db.created).toEqual([]);
    expect(report.entities.groupInheritance).toBeUndefined();
  });
});

/* ------------------------ C. flag inclusions/exclusions ------------------------ */

describe('mapFlagTarget (flaginclusions/flagexclusions -> target string)', () => {
  const lookups = {
    productName: (id: number) => (id === 2 ? 'WebTools' : null),
    componentName: (id: number) => (id === 2 ? 'Editor' : null),
  };

  it('maps a product-scoped row to the product name', async () => {
    const { mapFlagTarget } = await loadFlagTransform();
    const mapped = mapFlagTarget({ type_id: 1, product_id: 2, component_id: null }, lookups);

    expect(mapped).toEqual({ flagTypeId: 1, target: 'WebTools' });
  });

  it('maps a component-scoped row to "product/component"', async () => {
    const { mapFlagTarget } = await loadFlagTransform();
    const mapped = mapFlagTarget({ type_id: 1, product_id: 2, component_id: 2 }, lookups);

    expect(mapped).toEqual({ flagTypeId: 1, target: 'WebTools/Editor' });
  });

  it('maps an unscoped row (both ids null) to no row: the type applies everywhere', async () => {
    const { mapFlagTarget } = await loadFlagTransform();
    expect(mapFlagTarget({ type_id: 1, product_id: null, component_id: null }, lookups)).toBeNull();
  });

  it('maps a row whose product cannot be named to null, with a warning', async () => {
    const { mapFlagTarget } = await loadFlagTransform();
    const { list, warn } = warnings();
    const mapped = mapFlagTarget({ type_id: 1, product_id: 7, component_id: null }, lookups, warn);

    expect(mapped).toBeNull();
    expect(list.map((w) => w.code)).toContain('FLAG_TARGET_UNMAPPED');
  });
});

describe('writeFlagTargets', () => {
  function fakeDb() {
    const mapFake = importMapFake([{ entity: 'flagtype', sourceId: 1, targetId: 701 }]);
    const created = {
      flagInclusion: [] as Record<string, unknown>[],
      flagExclusion: [] as Record<string, unknown>[],
    };
    const delegate = (list: 'flagInclusion' | 'flagExclusion') => ({
      createMany: async ({ data }: { data: Record<string, unknown>[] }) => {
        created[list].push(...data);
        return { count: data.length };
      },
    });
    return {
      prisma: {
        importMap: mapFake.delegate,
        flagInclusion: delegate('flagInclusion'),
        flagExclusion: delegate('flagExclusion'),
      },
      created,
    };
  }

  const write = async (
    db: ReturnType<typeof fakeDb>,
    input: { inclusions: Record<string, unknown>[]; exclusions: Record<string, unknown>[] },
  ) => {
    const { writeFlagTargets } = await loadFlagsWriter();
    const report = new ReportBuilder({ dryRun: false });
    await writeFlagTargets({ prisma: db.prisma, report } as never, input as never);
    return report.build();
  };

  it('writes inclusion and exclusion rows with the mapped flag type id', async () => {
    const db = fakeDb();
    const report = await write(db, {
      inclusions: [{ flagTypeId: 1, target: 'WebTools' }],
      exclusions: [{ flagTypeId: 1, target: 'WebTools/Editor' }],
    });

    expect(db.created.flagInclusion).toEqual([{ flagTypeId: 701, target: 'WebTools' }]);
    expect(db.created.flagExclusion).toEqual([{ flagTypeId: 701, target: 'WebTools/Editor' }]);
    expect(report.entities).toMatchObject({
      flagInclusion: { written: 1 },
      flagExclusion: { written: 1 },
    });
  });

  it('skips rows whose flag type was not imported, with an ORPHAN_ROW warning', async () => {
    const db = fakeDb();
    const report = await write(db, {
      inclusions: [{ flagTypeId: 9, target: 'WebTools' }],
      exclusions: [],
    });

    expect(db.created.flagInclusion).toEqual([]);
    expect(report.warnings.map((w) => w.code)).toContain('ORPHAN_ROW');
  });
});
