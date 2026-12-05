import { z } from 'zod';
import { prisma } from '../db';
import { ConflictError, NotFoundError, ValidationError } from '../errors';
import { prismaCode } from './prismaErrors';

const keywordName = z
  .string()
  .min(1)
  .max(40)
  .refine((v) => !/\s/.test(v) && !v.includes(','), 'invalid keyword name');

export function listKeywords() {
  return prisma.keyword.findMany({ orderBy: { name: 'asc' } });
}

export async function createKeyword(name: string) {
  const parsed = keywordName.safeParse(name);
  if (!parsed.success) throw new ValidationError('invalid keyword name');
  try {
    return await prisma.keyword.create({ data: { name: parsed.data } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('keyword already exists');
    throw err;
  }
}

export async function removeKeyword(id: number) {
  if (!(await prisma.keyword.findUnique({ where: { id } })))
    throw new NotFoundError('keyword not found');
  if ((await prisma.bugKeyword.count({ where: { keywordId: id } })) > 0)
    throw new ConflictError('keyword is in use');
  await prisma.keyword.delete({ where: { id } });
}

type KeywordTx = Pick<typeof prisma, 'keyword' | 'bugKeyword'>;

/** Names of the keywords currently set on a bug, sorted. */
export async function bugKeywordNames(tx: KeywordTx, bugId: number): Promise<string[]> {
  const rows = await tx.bugKeyword.findMany({ where: { bugId }, include: { keyword: true } });
  return rows.map((r) => r.keyword.name).sort();
}

/** Makes the bug's keyword rows match `names`; returns the sorted old and new names. */
export async function setBugKeywords(tx: KeywordTx, bugId: number, names: string[]) {
  const unique = [...new Set(names)];
  const found = await tx.keyword.findMany({ where: { name: { in: unique } } });
  const known = new Set(found.map((k) => k.name));
  const unknown = unique.find((n) => !known.has(n));
  if (unknown !== undefined) throw new ValidationError(`unknown keyword: ${unknown}`);
  const before = await bugKeywordNames(tx, bugId);
  const after = found.map((k) => k.name).sort();
  if (before.join(',') !== after.join(',')) {
    await tx.bugKeyword.deleteMany({ where: { bugId } });
    await tx.bugKeyword.createMany({ data: found.map((k) => ({ bugId, keywordId: k.id })) });
  }
  return { before, after };
}
