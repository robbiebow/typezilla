import { prisma } from '../db';

/** Returns the stored string value of a system parameter, or null when unset. */
export async function getSystemParameter(name: string): Promise<string | null> {
  const row = await prisma.systemParameter.findUnique({ where: { name } });
  return row?.value ?? null;
}

/** Upserts a system parameter and returns the stored row. */
export function setSystemParameter(name: string, value: string) {
  return prisma.systemParameter.upsert({
    where: { name },
    create: { name, value },
    update: { value },
  });
}
