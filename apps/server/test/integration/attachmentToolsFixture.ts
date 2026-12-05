import type { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
  addToGroup,
} from '../helpers/fixtures';

export const PATCH_OLD = '--- a/file.txt\n+++ b/file.txt\n@@ -1 +1 @@\n-base\n+old\n';
export const PATCH_NEW = '--- a/file.txt\n+++ b/file.txt\n@@ -1 +1 @@\n-base\n+new\n';

export async function attachmentFixture(
  suffix: string,
  content: string | Buffer = PATCH_OLD,
  overrides: Record<string, unknown> = {},
) {
  const taxonomy = await createTaxonomy(suffix);
  const bug = await insertBug(taxonomy);
  const attachment = await prisma.attachment.create({
    data: {
      bugId: bug.id,
      authorEmail: 'author@x.io',
      filename: 'fix.patch',
      description: 'A patch',
      mimeType: 'text/plain',
      size: Buffer.byteLength(content),
      content: Buffer.from(content),
      isPatch: true,
      ...overrides,
    },
  });
  return { bug, attachment };
}

export async function hiddenAttachment(suffix: string) {
  const taxonomy = await createTaxonomy(suffix);
  const group = await createGroupRow(`hidden-${suffix}`);
  await setControl(taxonomy.product.id, group.id, { memberControl: 'Mandatory' });
  const bug = await insertBug(taxonomy);
  await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: group.id } });
  const attachment = await prisma.attachment.create({
    data: {
      bugId: bug.id,
      authorEmail: 'author@x.io',
      filename: 'hidden.patch',
      description: 'Hidden',
      mimeType: 'text/plain',
      size: PATCH_OLD.length,
      content: Buffer.from(PATCH_OLD),
      isPatch: true,
    },
  });
  return attachment;
}

export async function insider() {
  const group =
    (await prisma.group.findUnique({ where: { name: 'insider' } })) ??
    (await createGroupRow('insider'));
  const user = await createUser();
  await addToGroup(user.id, group.id);
  return user;
}

export function multipart(
  parts: { name: string; value: string | Buffer; filename?: string; type?: string }[],
) {
  const boundary = '----attachment-tools';
  const chunks: Buffer[] = [];
  for (const part of parts) {
    let header = `--${boundary}\r\nContent-Disposition: form-data; name="${part.name}"`;
    if (part.filename) header += `; filename="${part.filename}"`;
    header += '\r\n';
    if (part.type) header += `Content-Type: ${part.type}\r\n`;
    chunks.push(Buffer.from(`${header}\r\n`), Buffer.from(part.value), Buffer.from('\r\n'));
  }
  chunks.push(Buffer.from(`--${boundary}--\r\n`));
  return {
    payload: Buffer.concat(chunks),
    contentType: `multipart/form-data; boundary=${boundary}`,
  };
}

export type TestApp = ReturnType<typeof buildApp>;
