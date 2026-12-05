import { prisma } from '../db';
import { NotFoundError } from '../errors';
import { assertCatalogValue } from './userPreferenceRepository';

const SELECT = { name: true, defaultValue: true, isActive: true } as const;

export function listSettings() {
  return prisma.settingDefinition.findMany({ select: SELECT, orderBy: { name: 'asc' } });
}

export async function getSetting(name: string) {
  const row = await prisma.settingDefinition.findUnique({ where: { name }, select: SELECT });
  if (!row) throw new NotFoundError('setting not found');
  return row;
}

export async function setSettingDefault(name: string, defaultValue: string) {
  await getSetting(name);
  // Catalog-known settings reject illegal defaults instead of silently storing them.
  assertCatalogValue(name, defaultValue);
  return prisma.settingDefinition.update({
    where: { name },
    data: { defaultValue },
    select: SELECT,
  });
}

/** The user's stored preference, else the definition's default. */
export async function getSettingValue(userId: number, name: string): Promise<string> {
  const pref = await prisma.userSettingPreference.findUnique({
    where: { userId_name: { userId, name } },
    select: { value: true },
  });
  return pref?.value ?? (await getSetting(name)).defaultValue;
}
