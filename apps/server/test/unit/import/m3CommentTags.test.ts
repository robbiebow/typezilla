/**
 * M3 task 52 (RED, unit): Bugzilla 5.2 longdescs_tags -> BugCommentTag.
 *
 * Comments retain their source ids in the 'comment' ImportMap. Tags are kept
 * verbatim and in source order; empty tags and unmapped comments are skipped
 * with warnings rather than producing target rows.
 */
import { describe, expect, it } from 'vitest';
import { ReportBuilder, type ImportWarning } from '../../../src/import/report';
import { SOURCE_COLUMNS } from '../../../src/import/source/columns';

/* Dynamic imports: a missing module fails each test, not the whole file. */
const loadCommentTransform = () =>
  import(/* @vite-ignore */ '../../../src/import/transform/comment') as Promise<
    typeof import('../../../src/import/transform/comment')
  >;
const loadCommentTagsWriter = () =>
  import(/* @vite-ignore */ '../../../src/import/writers/commentTags') as Promise<
    typeof import('../../../src/import/writers/commentTags')
  >;

const warnings = () => {
  const list: ImportWarning[] = [];
  return { list, warn: (warning: ImportWarning) => list.push(warning) };
};

describe('longdescs_tags source columns and mapCommentTags', () => {
  it('reads exactly comment_id and tag from longdescs_tags', () => {
    expect(SOURCE_COLUMNS.longdescs_tags).toEqual(['comment_id', 'tag']);
  });

  it('maps comment ids and preserves source order', async () => {
    const { mapCommentTags } = await loadCommentTransform();

    const mapped = mapCommentTags([
      { comment_id: 42, tag: 'regression' },
      { comment_id: 7, tag: 'needs-info' },
    ]);

    expect(mapped).toEqual([
      { commentId: 42, tag: 'regression' },
      { commentId: 7, tag: 'needs-info' },
    ]);
  });

  it('preserves tags verbatim without trimming', async () => {
    const { mapCommentTags } = await loadCommentTransform();

    const mapped = mapCommentTags([{ comment_id: 42, tag: '  needs info  ' }]);

    expect(mapped).toEqual([{ commentId: 42, tag: '  needs info  ' }]);
  });

  it('skips an empty tag with COMMENT_TAG_EMPTY', async () => {
    const { mapCommentTags } = await loadCommentTransform();
    const { list, warn } = warnings();

    const mapped = mapCommentTags(
      [
        { comment_id: 42, tag: '' },
        { comment_id: 43, tag: 'valid' },
      ],
      warn,
    );

    expect(mapped).toEqual([{ commentId: 43, tag: 'valid' }]);
    expect(list).toEqual([expect.objectContaining({ code: 'COMMENT_TAG_EMPTY', sourceId: 42 })]);
  });
});

describe('writeCommentTags mapped rows', () => {
  it('resolves comment ids, writes with skipDuplicates, and counts commentTag rows written', async () => {
    const createManyCalls: { data: Record<string, unknown>[]; skipDuplicates: boolean }[] = [];
    const prisma = {
      importMap: {
        findMany: async ({ where }: { where: { entity: string } }) =>
          where.entity === 'comment'
            ? [
                { entity: 'comment', sourceId: 42, targetId: 420 },
                { entity: 'comment', sourceId: 43, targetId: 430 },
              ]
            : [],
      },
      bugCommentTag: {
        createMany: async (args: { data: Record<string, unknown>[]; skipDuplicates: boolean }) => {
          createManyCalls.push(args);
          return { count: args.data.length };
        },
      },
    };
    const report = new ReportBuilder({ dryRun: false });
    const { writeCommentTags } = await loadCommentTagsWriter();

    await writeCommentTags(
      { prisma, report } as never,
      {
        rows: [
          { commentId: 42, tag: 'regression' },
          { commentId: 43, tag: 'needs-info' },
        ],
      } as never,
    );

    expect(createManyCalls).toEqual([
      {
        data: [
          { commentId: 420, tag: 'regression' },
          { commentId: 430, tag: 'needs-info' },
        ],
        skipDuplicates: true,
      },
    ]);
    expect(report.build().entities).toMatchObject({ commentTag: { written: 2 } });
  });
});

describe('writeCommentTags orphan rows', () => {
  it('skips an unmapped comment id with ORPHAN_ROW and writes nothing for it', async () => {
    const createManyCalls: unknown[] = [];
    const prisma = {
      importMap: {
        findMany: async () => [{ entity: 'comment', sourceId: 42, targetId: 420 }],
      },
      bugCommentTag: {
        createMany: async (args: unknown) => {
          createManyCalls.push(args);
          return { count: 1 };
        },
      },
    };
    const report = new ReportBuilder({ dryRun: false });
    const { writeCommentTags } = await loadCommentTagsWriter();

    await writeCommentTags(
      { prisma, report } as never,
      {
        rows: [{ commentId: 999, tag: 'orphaned' }],
      } as never,
    );

    expect(createManyCalls).toEqual([]);
    expect(report.build()).toMatchObject({
      entities: { commentTag: { written: 0, skipped: 1 } },
      warnings: [expect.objectContaining({ code: 'ORPHAN_ROW', sourceId: 999 })],
    });
  });
});
