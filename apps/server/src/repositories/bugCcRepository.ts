import { prisma } from '../db';
import { recordActivity } from './activity';
import { resolveUserEmail } from './userMatchRepository';

export async function addCc(bugId: number, typedEmail: string, actorEmail?: string) {
  const email = await resolveUserEmail(typedEmail);
  await prisma.$transaction(async (tx) => {
    const existing = await tx.bugCc.findUnique({ where: { bugId_email: { bugId, email } } });
    if (existing) return;
    await tx.bugCc.create({ data: { bugId, email } });
    if (actorEmail) await recordActivity(tx, bugId, actorEmail, 'cc', null, email);
  });
}

export async function removeCc(bugId: number, email: string, actorEmail?: string) {
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.bugCc.deleteMany({ where: { bugId, email } });
    if (count > 0 && actorEmail) await recordActivity(tx, bugId, actorEmail, 'cc', email, null);
  });
}

export async function listCc(bugId: number): Promise<string[]> {
  const rows = await prisma.bugCc.findMany({ where: { bugId }, orderBy: { email: 'asc' } });
  return rows.map((r) => r.email);
}
