import { mapAttachment, type AttachmentRow } from '../transform/attachment';
import { lookupMap, recordMap, type WriterContext } from './context';

export interface AttachmentInput {
  row: AttachmentRow;
  fetchBlob(attachId: number): Promise<Buffer | null>;
  lookups: { userEmail(id: number): string | null };
}

export async function writeAttachment(
  ctx: WriterContext,
  input: AttachmentInput,
): Promise<'written' | 'skipped'> {
  const { prisma, report } = ctx;
  const a = mapAttachment(input.row, input.lookups);
  if ((await lookupMap(prisma, 'attachment', a.id)) !== null) {
    report.skipped('attachment');
    return 'skipped';
  }
  const blob = await input.fetchBlob(a.id);
  if (blob === null) throw new Error(`Attachment ${a.id} has no data`);
  await prisma.$transaction(async (tx) => {
    await tx.attachment.create({
      data: {
        id: a.id,
        bugId: a.bugId,
        authorEmail: a.authorEmail as string,
        filename: a.filename,
        mimeType: a.mimeType,
        description: a.description,
        size: blob.length,
        content: new Uint8Array(blob),
        isObsolete: a.isObsolete,
        isPrivate: a.isPrivate,
        isPatch: a.isPatch,
        createdAt: a.createdAt,
      },
    });
    // The bug stage imported bugs_activity before this stage ran, so a private
    // attachment flips the durable privacy marker onto every history row that
    // references it — inside the same transaction so a failed import never
    // leaves half-marked rows behind.
    if (a.isPrivate) {
      await tx.bugActivity.updateMany({ where: { attachId: a.id }, data: { isPrivate: true } });
    }
    await recordMap(tx, 'attachment', a.id, a.id);
  });
  report.written('attachment');
  return 'written';
}
