/**
 * M2 task 27. Contract for src/import/writers/autoIncrement.ts:
 *
 *   bumpAutoIncrement(ctx: { prisma: typeof prisma }): Promise<void>
 *   - For Bug, BugComment and Attachment runs raw `ALTER TABLE ... AUTO_INCREMENT = max(id) + 1`
 *     (1 for an empty table), so the next row created through Prisma gets exactly max(id) + 1, whatever
 *     the counter was before (for example a higher counter left behind by a deleted row).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import {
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

const bump = async () => (await writer('autoIncrement')).bumpAutoIncrement({ prisma });

async function importAll() {
  await importThroughBugs(newCtx(), s);
  await importAttachments(newCtx(), s);
}

/** Leaves each counter far above max(id) by creating and deleting a row with a high explicit id. */
async function inflateCounters() {
  const bug1 = (await prisma.bug.findUnique({ where: { id: 1 } }))!;
  await prisma.bug.create({
    data: {
      id: 500,
      productId: bug1.productId,
      componentId: bug1.componentId,
      versionId: bug1.versionId,
      summary: 'x',
      status: 'CONFIRMED',
      reporterEmail: 'r@x.io',
    },
  });
  await prisma.bugComment.create({
    data: { id: 600, bugId: 500, authorEmail: 'r@x.io', text: 't' },
  });
  await prisma.attachment.create({
    data: {
      id: 700,
      bugId: 500,
      authorEmail: 'r@x.io',
      filename: 'f',
      mimeType: 'text/plain',
      size: 1,
      content: Buffer.from('x'),
    },
  });
  await prisma.attachment.delete({ where: { id: 700 } });
  await prisma.bugComment.delete({ where: { id: 600 } });
  await prisma.bug.delete({ where: { id: 500 } });
}

const newBug = async () => {
  const bug1 = (await prisma.bug.findUnique({ where: { id: 1 } }))!;
  return prisma.bug.create({
    data: {
      productId: bug1.productId,
      componentId: bug1.componentId,
      versionId: bug1.versionId,
      summary: 'new',
      status: 'CONFIRMED',
      reporterEmail: 'r@x.io',
    },
  });
};

describe('bumpAutoIncrement (task 27)', () => {
  it('gives a new bug the id after the imported maximum', async () => {
    await importAll();
    await inflateCounters();

    await bump();

    expect((await newBug()).id).toBe(5);
  });

  it('gives a new comment the id after the imported maximum', async () => {
    await importAll();
    await inflateCounters();

    await bump();

    const c = await prisma.bugComment.create({
      data: { bugId: 1, authorEmail: 'r@x.io', text: 't' },
    });
    expect(c.id).toBe(7);
  });

  it('gives a new attachment the id after the imported maximum', async () => {
    await importAll();
    await inflateCounters();

    await bump();

    const a = await prisma.attachment.create({
      data: {
        bugId: 1,
        authorEmail: 'r@x.io',
        filename: 'f',
        mimeType: 'text/plain',
        size: 1,
        content: Buffer.from('x'),
      },
    });
    expect(a.id).toBe(3);
  });

  it('is repeatable', async () => {
    await importAll();

    await bump();
    await bump();

    expect((await newBug()).id).toBe(5);
  });

  it('succeeds on empty tables', async () => {
    await expect(bump()).resolves.toBeUndefined();
  });
});
