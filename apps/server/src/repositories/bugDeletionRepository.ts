import { prisma } from '../db';
import { NotFoundError } from '../errors';

/** Permanently deletes a bug with its comments, history, attachments, flags and dependency links. */
export async function deleteBug(id: number): Promise<void> {
  if (!(await prisma.bug.findUnique({ where: { id }, select: { id: true } }))) {
    throw new NotFoundError('bug not found');
  }
  await prisma.$transaction([
    prisma.flag.deleteMany({ where: { bugId: id } }),
    prisma.bugComment.deleteMany({ where: { bugId: id } }),
    prisma.bugActivity.deleteMany({ where: { bugId: id } }),
    prisma.attachment.deleteMany({ where: { bugId: id } }),
    prisma.bugDependency.deleteMany({ where: { OR: [{ blockerId: id }, { blocksId: id }] } }),
    prisma.bug.updateMany({ where: { duplicateOfId: id }, data: { duplicateOfId: null } }),
    prisma.bug.delete({ where: { id } }),
  ]);
}
