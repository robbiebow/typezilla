import { prisma } from '../db';
import { getSystemParameter, getSystemParameterValue } from './systemParameterRepository';

/** Boolean registry parameter (stored '1'/'0', or its registry default). */
export async function paramFlag(name: string): Promise<boolean> {
  return (await getSystemParameterValue(name)) === '1';
}

/** Non-negative integer registry parameter; null when blank or not a number. */
export async function paramInt(name: string): Promise<number | null> {
  const configured = await getSystemParameter(name);
  if (configured === null) return null;
  const n = Number.parseInt(configured, 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/**
 * Text registry parameter that may hold a computed placeholder (`<computed: …>`)
 * in the registry; placeholders and blanks read as null.
 */
export async function paramText(name: string): Promise<string | null> {
  const value = (await getSystemParameterValue(name)).trim();
  return value === '' || value.startsWith('<') ? null : value;
}

/**
 * Group-gated feature: when the parameter names an existing group, only members
 * (direct or inherited, via `groupIds`) pass; a blank or unknown group name
 * leaves the feature unrestricted.
 */
export async function passesGroupParam(name: string, groupIds: number[]): Promise<boolean> {
  if ((await getSystemParameter(name)) === null) return true;
  const groupName = await paramText(name);
  if (groupName === null) return true;
  const group = await prisma.group.findUnique({ where: { name: groupName } });
  return group === null || groupIds.includes(group.id);
}

/** Strict membership in the group the parameter names (false when blank/unknown). */
export async function inGroupParam(name: string, groupIds: number[]): Promise<boolean> {
  const groupName = await paramText(name);
  if (groupName === null) return false;
  const group = await prisma.group.findUnique({ where: { name: groupName } });
  return group !== null && groupIds.includes(group.id);
}
