/**
 * M1 task 13b: importer attachment parity — descriptions, privacy and patches.
 *
 * Contract:
 *   - `attachments.description` is imported, not dropped: `mapAttachment` carries it
 *     through and `writeAttachment` persists it on the created attachment.
 *   - `attachments.isprivate` maps to `isPrivate` and `attachments.ispatch` maps to
 *     `isPatch` (0 -> false, 1 -> true, defaulting to false when 0). `isPrivate: true`
 *     is the data that gates insider-only visibility downstream.
 *   - Because the values are preserved, importing a private attachment with a
 *     description emits neither PRIVATE_ATTACHMENT_DROPPED nor any dropped-description
 *     warning: the report's attachment warnings are empty.
 */
import { describe, expect, it } from 'vitest';
import { mapAttachment, type AttachmentRow } from '../../../src/import/transform/attachment';
import { writeAttachment } from '../../../src/import/writers/attachments';
import type { WriterContext } from '../../../src/import/writers/context';
import { ReportBuilder } from '../../../src/import/report';

const lookups = { userEmail: (id: number) => (id === 5 ? 'sub@example.com' : null) };

const row = (over: Partial<Record<string, unknown>> = {}) => ({
  attach_id: 77, bug_id: 42, description: 'patch for login fix', mimetype: 'text/plain',
  filename: 'a.patch', submitter_id: 5, creation_ts: new Date('2020-01-01T00:00:00Z'),
  isobsolete: 0, isprivate: 0, ispatch: 0, ...over,
});

describe('mapAttachment description and flags', () => {
  it('maps attachments.description through to the attachment', () => {
    expect(mapAttachment(row() as AttachmentRow, lookups)).toMatchObject({ description: 'patch for login fix' });
  });

  it('maps isprivate 0/1 to isPrivate', () => {
    expect(mapAttachment(row() as AttachmentRow, lookups).isPrivate).toBe(false);
    expect(mapAttachment(row({ isprivate: 1 }) as AttachmentRow, lookups).isPrivate).toBe(true);
  });

  it('maps ispatch 0/1 to isPatch', () => {
    expect(mapAttachment(row() as AttachmentRow, lookups).isPatch).toBe(false);
    expect(mapAttachment(row({ ispatch: 1 }) as AttachmentRow, lookups).isPatch).toBe(true);
  });
});

describe('writeAttachment description, privacy and patch flags', () => {
  it('persists description, isPrivate and isPatch on the created attachment', async () => {
    const h = harness();
    const result = await writeAttachment(h.ctx, input(h, row({ isprivate: 1, ispatch: 1 }) as AttachmentRow));

    expect(result).toBe('written');
    expect(h.created[0]).toMatchObject({
      id: 77, description: 'patch for login fix', isPrivate: true, isPatch: true,
    });
  });

  it('imports a public non-patch attachment with isPrivate and isPatch false', async () => {
    const h = harness();
    await writeAttachment(h.ctx, input(h, row() as AttachmentRow));

    expect(h.created[0]).toMatchObject({ isPrivate: false, isPatch: false });
  });
});

describe('preserved values emit no dropped warnings', () => {
  it('does not emit PRIVATE_ATTACHMENT_DROPPED for a private attachment', async () => {
    const h = harness();
    await writeAttachment(h.ctx, input(h, row({ isprivate: 1 }) as AttachmentRow));

    const warnings = h.report.build().warnings;
    expect(warnings.map((w) => w.code)).not.toContain('PRIVATE_ATTACHMENT_DROPPED');
  });

  it('does not emit a dropped-description warning for an attachment with a description', async () => {
    const h = harness();
    await writeAttachment(h.ctx, input(h, row({ isprivate: 1 }) as AttachmentRow));

    const warnings = h.report.build().warnings;
    expect(warnings.filter((w) => w.entity === 'attachment' || /DESCRIPTION/i.test(w.code))).toEqual([]);
  });
});

function harness() {
  const report = new ReportBuilder({ dryRun: false });
  const created: Record<string, unknown>[] = [];
  const maps: Record<string, unknown>[] = [];
  const prisma = {
    importMap: { findUnique: async () => null },
    $transaction: async (fn: (tx: unknown) => Promise<void>) =>
      fn({
        attachment: { create: async ({ data }: { data: Record<string, unknown> }) => { created.push(data); } },
        bugActivity: { updateMany: async () => ({ count: 0 }) },
        importMap: { create: async ({ data }: { data: Record<string, unknown> }) => { maps.push(data); } },
      }),
  };
  return { ctx: { prisma, report } as unknown as WriterContext, report, created, maps };
}

function input(h: ReturnType<typeof harness>, r: AttachmentRow) {
  return {
    row: r,
    fetchBlob: async () => Buffer.from('blob'),
    lookups: { userEmail: (id: number) => (id === 5 ? 'sub@example.com' : null) },
  };
}
