import {
  isKnownParam,
  PARAM_NAMES,
  PARAM_REGISTRY,
  validateParameterValue,
} from '@typezilla/shared/params';
import { prisma } from '../db';
import { NotFoundError, ValidationError } from '../errors';

/** Returns the stored string value of a system parameter, or null when unset. */
export async function getSystemParameter(name: string): Promise<string | null> {
  const row = await prisma.systemParameter.findUnique({ where: { name } });
  return row?.value ?? null;
}

/** Canonical string form of a registry default (booleans become '1'/'0'). */
function canonicalDefault(name: string): string {
  const def = PARAM_REGISTRY[name].default;
  return typeof def === 'boolean' ? (def ? '1' : '0') : def;
}

/**
 * Registry-backed typed getter: the stored value when one exists, else the
 * registry default. Rejects unknown parameter names.
 */
export async function getSystemParameterValue(name: string): Promise<string> {
  if (!isKnownParam(name)) throw new NotFoundError(`unknown parameter: ${name}`);
  const stored = await getSystemParameter(name);
  return stored ?? canonicalDefault(name);
}

/**
 * Registry-backed typed setter: validates via the shared registry (rejecting
 * unknown names and type-invalid values) and stores the canonical string form.
 */
export async function setSystemParameter(name: string, value: string | boolean): Promise<void> {
  const result = validateParameterValue(name, value);
  if (!result.ok) throw new ValidationError(result.error);
  await prisma.systemParameter.upsert({
    where: { name },
    create: { name, value: typeof result.value === 'boolean' ? (result.value ? '1' : '0') : result.value },
    update: { value: typeof result.value === 'boolean' ? (result.value ? '1' : '0') : result.value },
  });
}

/** Every registry parameter with its effective value (stored or default). */
export async function listSystemParameters(): Promise<{ name: string; value: string }[]> {
  const rows = await prisma.systemParameter.findMany({ where: { name: { in: [...PARAM_NAMES] } } });
  const stored = new Map(rows.map((row) => [row.name, row.value]));
  return PARAM_NAMES.map((name) => ({ name, value: stored.get(name) ?? canonicalDefault(name) }));
}

/**
 * Effective values (stored or registry default) for several parameters in one
 * query. Hot paths (per-request hooks) use this to avoid one query per name.
 */
export async function getSystemParameterValues<N extends string>(names: readonly N[]): Promise<Record<N, string>> {
  const rows = await prisma.systemParameter.findMany({ where: { name: { in: [...names] } } });
  const stored = new Map(rows.map((row) => [row.name, row.value]));
  return Object.fromEntries(
    names.map((name) => {
      if (!isKnownParam(name)) throw new NotFoundError(`unknown parameter: ${name}`);
      return [name, stored.get(name) ?? canonicalDefault(name)];
    }),
  ) as Record<N, string>;
}

/** Stored, non-empty values only: parameters left unset (or blank) are absent from the result. */
export async function getStoredSystemParameters<N extends string>(
  names: readonly N[],
): Promise<Partial<Record<N, string>>> {
  const rows = await prisma.systemParameter.findMany({ where: { name: { in: [...names] } } });
  return Object.fromEntries(rows.filter((row) => row.value !== '').map((row) => [row.name, row.value])) as Partial<
    Record<N, string>
  >;
}

/** Truthy form of a boolean parameter value ('1'/'true'/'on'). */
export const isParamOn = (value: string | undefined): boolean => value === '1' || value === 'true' || value === 'on';
