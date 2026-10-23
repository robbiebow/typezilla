import { prisma } from '../db';

export async function addCc(bugId: number, email: string) {
  await prisma.bugCc.upsert({
    where: { bugId_email: { bugId, email } },
    create: { bugId, email },
    update: {},
  });
}

export async function removeCc(bugId: number, email: string) {
  await prisma.bugCc.deleteMany({ where: { bugId, email } });
}

export async function listCc(bugId: number): Promise<string[]> {
  const rows = await prisma.bugCc.findMany({ where: { bugId }, orderBy: { email: 'asc' } });
  return rows.map((r) => r.email);
}
