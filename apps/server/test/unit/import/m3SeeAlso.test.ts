/**
 * M3 task 52 (RED, unit): importer Bugzilla 5.2 See Also relations.
 *
 * Contract for the builder (task 53):
 * - SOURCE_COLUMNS.bug_see_also = ['bug_id', 'value'].
 * - transform/seeAlso.ts exports mapSeeAlso(rows, warn?), preserving URL bytes
 *   and source order and dropping empty values with SEE_ALSO_EMPTY.
 * - writers/relations.ts exports writeSeeAlso(ctx, { rows }), resolving source
 *   bug ids through the 'bug' ImportMap and creating BugSeeAlso rows with
 *   skipDuplicates. Orphans produce ORPHAN_ROW; report entity is 'seeAlso'.
 *
 * Source rows follow bug_see_also in test/fidelity/bz52-full.sql.
 */
import { describe, expect, it } from 'vitest';
import { SOURCE_COLUMNS } from '../../../src/import/source/columns';
import { ReportBuilder, type ImportWarning } from '../../../src/import/report';

/* Dynamic imports: a missing module fails each test, not the whole file. */
const loadSeeAlsoTransform = () =>
  import(/* @vite-ignore */ '../../../src/import/transform/seeAlso') as Promise<
    typeof import('../../../src/import/transform/seeAlso')
  >;
const loadRelationsWriter = () =>
  import(/* @vite-ignore */ '../../../src/import/writers/relations') as Promise<
    typeof import('../../../src/import/writers/relations')
  >;

const warnings = () => {
  const list: ImportWarning[] = [];
  return { list, warn: (w: ImportWarning) => list.push(w) };
};

/** ImportMap-backed fake prisma core: lookupMap needs only this delegate. */
function importMapFake(maps: { entity: string; sourceId: number; targetId: number }[]) {
  return {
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
        maps.push(data);
        return data;
      },
    },
  };
}

describe('SOURCE_COLUMNS.bug_see_also and mapSeeAlso', () => {
  it('declares the Bugzilla 5.2 bug_see_also source columns', () => {
    expect(SOURCE_COLUMNS.bug_see_also).toEqual(['bug_id', 'value']);
  });

  it('preserves every non-empty URL byte-for-byte in source order', async () => {
    const { mapSeeAlso } = await loadSeeAlsoTransform();
    const rows = [
      { bug_id: 2, value: 'http://localhost:8090/show_bug.cgi?id=2' },
      { bug_id: 1, value: '  not a URL; keep [these] bytes  ' },
    ];

    expect(mapSeeAlso(rows)).toEqual([
      { bugId: 2, url: 'http://localhost:8090/show_bug.cgi?id=2' },
      { bugId: 1, url: '  not a URL; keep [these] bytes  ' },
    ]);
  });

  it('skips empty and whitespace-only values with SEE_ALSO_EMPTY', async () => {
    const { mapSeeAlso } = await loadSeeAlsoTransform();
    const { list, warn } = warnings();

    const mapped = mapSeeAlso(
      [
        { bug_id: 2, value: '' },
        { bug_id: 3, value: ' \t\n ' },
        { bug_id: 4, value: 'https://example.test/bugs/4' },
      ],
      warn,
    );

    expect(mapped).toEqual([{ bugId: 4, url: 'https://example.test/bugs/4' }]);
    expect(list.map((w) => w.code)).toEqual(['SEE_ALSO_EMPTY', 'SEE_ALSO_EMPTY']);
  });
});

describe('writeSeeAlso mapped rows', () => {
  it('writes every mapped bug/url pair with skipDuplicates and counts seeAlso written', async () => {
    const mapFake = importMapFake([
      { entity: 'bug', sourceId: 2, targetId: 202 },
      { entity: 'bug', sourceId: 4, targetId: 404 },
    ]);
    const calls: { data: Record<string, unknown>[]; skipDuplicates: boolean }[] = [];
    const prisma = {
      importMap: mapFake.delegate,
      bugSeeAlso: {
        createMany: async (args: { data: Record<string, unknown>[]; skipDuplicates: boolean }) => {
          calls.push(args);
          return { count: args.data.length };
        },
      },
    };
    const report = new ReportBuilder({ dryRun: false });
    const { writeSeeAlso } = await loadRelationsWriter();

    await writeSeeAlso({ prisma, report } as never, {
      rows: [
        { bugId: 2, url: 'http://localhost:8090/show_bug.cgi?id=2' },
        { bugId: 4, url: 'not normalized' },
      ],
    });

    expect(calls).toEqual([
      {
        data: [
          { bugId: 202, url: 'http://localhost:8090/show_bug.cgi?id=2' },
          { bugId: 404, url: 'not normalized' },
        ],
        skipDuplicates: true,
      },
    ]);
    expect(report.build().entities).toMatchObject({ seeAlso: { written: 2 } });
  });
});

describe('writeSeeAlso orphan rows', () => {
  it('skips a bug absent from the ImportMap, reports ORPHAN_ROW, and counts seeAlso skipped', async () => {
    const mapFake = importMapFake([]);
    const createMany = async () => {
      throw new Error('createMany must not be called for an orphan row');
    };
    const prisma = { importMap: mapFake.delegate, bugSeeAlso: { createMany } };
    const report = new ReportBuilder({ dryRun: false });
    const { writeSeeAlso } = await loadRelationsWriter();

    await writeSeeAlso({ prisma, report } as never, {
      rows: [{ bugId: 99, url: 'https://example.test/bugs/99' }],
    });

    const built = report.build();
    expect(built.warnings).toEqual([
      expect.objectContaining({ code: 'ORPHAN_ROW', entity: 'seeAlso', sourceId: 99 }),
    ]);
    expect(built.entities).toMatchObject({ seeAlso: { written: 0, skipped: 1 } });
  });
});
