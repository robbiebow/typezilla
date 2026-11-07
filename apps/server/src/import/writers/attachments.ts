import { mapAttachment, type AttachmentRow } from '../transform/attachment';
import { lookupMap, recordMap, type WriterContext } from './context';

export interface AttachmentInput {
  row: AttachmentRow;
  fetchBlob(attachId: number): Promise<Buffer | null>;
  lookups: { userEmail(id: number): string | null };
}

export async function writeAttachment(ctx: WriterContext, input: AttachmentInput): Promise<'written' | 'skipped'> {
  const { prisma, report } = ctx;
  const a = mapAttachment(input.row, input.lookups);
  if ((await lookupMap(prisma, 'attachment', a.id)) !== null) {
    report.skipped('attachment');
    return 'skipped';
  }
  if (input.row.isprivate === 1) {
    report.warn({
      code: 'PRIVATE_ATTACHMENT_DROPPED', entity: 'attachment', sourceId: a.id,
      message: `Attachment ${a.id} is private in the source; Typezilla has no private attachments, so it imports as public`,
    });
  }
  const blob = await input.fetchBlob(a.id);
  if (blob === null) throw new Error(`Attachment ${a.id} has no data`);
  await prisma.$transaction(async (tx) => {
    await tx.attachment.create({
      data: {
        id: a.id, bugId: a.bugId, authorEmail: a.authorEmail as string, filename: a.filename,
        mimeType: a.mimeType, size: blob.length, content: new Uint8Array(blob), isObsolete: a.isObsolete, createdAt: a.createdAt,
      },
    });
    await recordMap(tx, 'attachment', a.id, a.id);
  });
  report.written('attachment');
  return 'written';
}
