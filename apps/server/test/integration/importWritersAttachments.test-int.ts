/**
 * M2 task 24. Contract for src/import/writers/attachments.ts (see helpers/importWriters.ts for shared rules):
 *
 *   writeAttachment(ctx: WriterContext, input: {
 *     row: AttachmentRow;                                      // one source `attachments` row
 *     fetchBlob: (attachId: number) => Promise<Buffer | null>; // reads attach_data.thedata for ONE id
 *     lookups: { userEmail(id: number): string | null };
 *   }): Promise<'written' | 'skipped'>
 *   - The caller reads and writes attachments one at a time. The writer calls fetchBlob exactly once, and
 *     only when the attachment is not yet in ImportMap('attachment') (then it returns 'skipped' without
 *     fetching).
 *   - Attachment.id = attach_id (preserved); content = the blob bytes untouched (NUL and high bytes
 *     included); size = blob length; fields from mapAttachment (authorEmail folded, isObsolete).
 *   - The Attachment row and its ImportMap row are written in ONE transaction. Any failure (fetchBlob
 *     rejects, unknown submitter, FK failure) rejects and leaves no Attachment and no ImportMap row.
 *   - The bug must already be imported.
 *   - Report: written/skipped for 'attachment'.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { prisma } from '../../src/db';
import {
  FIXTURE_BLOBS,
  fetchFixtureBlob,
  importAttachments,
  importThroughBugs,
  newCtx,
  readSource,
  writer,
  type Source,
} from '../helpers/importWriters';

let s: Source;
beforeAll(async () => {
  s = await readSource();
});

const row = (id: number) => s.attachments!.find((a) => a.attach_id === id)!;
const write = async (id: number, over: Record<string, unknown> = {}, ctx = newCtx()) => {
  const { writeAttachment } = await writer('attachments');
  return writeAttachment(ctx, {
    row: row(id),
    fetchBlob: fetchFixtureBlob,
    lookups: { userEmail: s.userEmail },
    ...over,
  }) as Promise<'written' | 'skipped'>;
};
const counts = () =>
  Promise.all([
    prisma.attachment.count(),
    prisma.importMap.count({ where: { entity: 'attachment' } }),
  ]);

describe('writeAttachment (task 24)', () => {
  it('preserves the exact bytes, including NUL and high bytes', async () => {
    await importThroughBugs(newCtx(), s);

    await write(2);

    const a = await prisma.attachment.findUnique({ where: { id: 2 } });
    expect(Buffer.compare(Buffer.from(a!.content), FIXTURE_BLOBS[2]!)).toBe(0);
    expect(a!.content.length).toBe(9);
  });

  it('keeps the preserved id, bug id and metadata', async () => {
    await importThroughBugs(newCtx(), s);

    await write(2);

    const a = await prisma.attachment.findUnique({ where: { id: 2 } });
    expect(a).toMatchObject({
      bugId: 3,
      filename: 'dump.bin',
      mimeType: 'application/octet-stream',
      size: 9,
      authorEmail: 'alice@example.com',
      isObsolete: true,
    });
  });

  it('imports a current (non-obsolete) attachment as such', async () => {
    await importThroughBugs(newCtx(), s);

    await write(1);

    const a = await prisma.attachment.findUnique({ where: { id: 1 } });
    expect([a!.isObsolete, a!.authorEmail, a!.content.toString()]).toEqual([
      false,
      'bob@example.com',
      'hello',
    ]);
  });

  it('records the attachment in ImportMap with source id = target id', async () => {
    await importThroughBugs(newCtx(), s);

    await write(2);

    const m = await prisma.importMap.findUnique({
      where: { entity_sourceId: { entity: 'attachment', sourceId: 2 } },
    });
    expect(m!.targetId).toBe(2);
  });

  it('returns written and reports it', async () => {
    await importThroughBugs(newCtx(), s);
    const ctx = newCtx();

    expect(await write(1, {}, ctx)).toBe('written');

    expect(ctx.report.build().entities.attachment).toMatchObject({ written: 1, skipped: 0 });
  });

  it('fetches the blob exactly once, for that attachment id only', async () => {
    await importThroughBugs(newCtx(), s);
    const fetchBlob = vi.fn(fetchFixtureBlob);

    await write(2, { fetchBlob });

    expect(fetchBlob.mock.calls).toEqual([[2]]);
  });

  it('skips an already-imported attachment without fetching its blob', async () => {
    await importThroughBugs(newCtx(), s);
    await write(2);
    const fetchBlob = vi.fn(fetchFixtureBlob);
    const ctx = newCtx();

    const result = await write(2, { fetchBlob }, ctx);

    expect(result).toBe('skipped');
    expect(fetchBlob).not.toHaveBeenCalled();
    expect(await counts()).toEqual([1, 1]);
    expect(ctx.report.build().entities.attachment).toMatchObject({ written: 0, skipped: 1 });
  });

  it('imports every fixture attachment through the full loop', async () => {
    await importThroughBugs(newCtx(), s);

    await importAttachments(newCtx(), s);

    expect((await prisma.attachment.findMany({ orderBy: { id: 'asc' } })).map((a) => a.id)).toEqual(
      [1, 2],
    );
  });

  it('leaves no Attachment or ImportMap row when the blob fetch fails', async () => {
    await importThroughBugs(newCtx(), s);
    await write(1); // proves the writer works; the failing write below must add nothing
    const before = await counts();

    await expect(
      write(2, {
        fetchBlob: async () => {
          throw new Error('packet too large');
        },
      }),
    ).rejects.toThrow('packet too large');

    expect(await counts()).toEqual(before);
  });

  it('leaves no Attachment or ImportMap row when the write itself fails (unknown submitter)', async () => {
    await importThroughBugs(newCtx(), s);
    await write(1);
    const before = await counts();

    await expect(write(2, { lookups: { userEmail: () => null } })).rejects.toThrow();

    expect(await counts()).toEqual(before);
  });
});
