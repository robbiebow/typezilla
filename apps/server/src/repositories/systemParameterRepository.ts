import {
  isKnownParam,
  PARAM_NAMES,
  PARAM_REGISTRY,
  validateParameterValue,
} from '@typezilla/shared/params';
import { prisma } from '../db';
import { NotFoundError, ValidationError } from '../errors';

// Parameters change rarely but are read on hot paths (the site-params hook runs on every
// request). Cached in-process with a short TTL; every write below clears it, so a change
// takes effect immediately in this process. The TTL is the multi-instance safety net:
// another instance sees an admin write at most this late.
const CACHE_TTL_MS = 5_000;
const cachedValues = new Map<string, string>();
let cachedAt = 0;
let cacheGeneration = 0;

/** Drop the cached parameter values; called by every write path. */
export function invalidateParameterCache(): void {
  cachedValues.clear();
  cachedAt = 0;
  cacheGeneration += 1;
}

/**
 * Stored values for `names`, reading the database at most once per TTL window.
 *
 * Only stored rows are cached (absent keys fall through to callers' defaults), and the
 * result is copied so callers cannot mutate the cache.
 */
export async function getCachedStoredValues(
  names: readonly string[],
): Promise<Map<string, string>> {
  if (cachedAt === 0 || Date.now() - cachedAt >= CACHE_TTL_MS) {
    const generation = cacheGeneration;
    const rows = await prisma.systemParameter.findMany();
    // A write that landed while this query ran wins; do not cache its stale snapshot.
    if (generation === cacheGeneration) {
      cachedValues.clear();
      for (const row of rows) cachedValues.set(row.name, row.value);
      cachedAt = Date.now();
    }
  }
  const out = new Map<string, string>();
  for (const name of names) {
    const value = cachedValues.get(name);
    if (value !== undefined) out.set(name, value);
  }
  return out;
}

/** Returns the stored string value of a system parameter, or null when unset. */
export async function getSystemParameter(name: string): Promise<string | null> {
  const row = await prisma.systemParameter.findUnique({ where: { name } });
  return row?.value ?? null;
}

/** Canonical string form of a registry default (booleans become '1'/'0'). */
export function canonicalDefault(name: string): string {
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
    create: {
      name,
      value: typeof result.value === 'boolean' ? (result.value ? '1' : '0') : result.value,
    },
    update: {
      value: typeof result.value === 'boolean' ? (result.value ? '1' : '0') : result.value,
    },
  });
  invalidateParameterCache();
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
export async function getSystemParameterValues<N extends string>(
  names: readonly N[],
): Promise<Record<N, string>> {
  for (const name of names) {
    if (!isKnownParam(name)) throw new NotFoundError(`unknown parameter: ${name}`);
  }
  const stored = await getCachedStoredValues(names);
  return Object.fromEntries(
    names.map((name) => [name, stored.get(name) ?? canonicalDefault(name)]),
  ) as Record<N, string>;
}

/**
 * Like `getSystemParameterValues`, but always reads the database.
 *
 * Use this for values that gate access or availability (requirelogin, shutdownhtml):
 * serving a cached value would keep the previous policy for the cache's TTL after an
 * admin changes it.
 */
export async function getSystemParameterValuesFresh<N extends string>(
  names: readonly N[],
): Promise<Record<N, string>> {
  for (const name of names) {
    if (!isKnownParam(name)) throw new NotFoundError(`unknown parameter: ${name}`);
  }
  const rows = await prisma.systemParameter.findMany({ where: { name: { in: [...names] } } });
  const stored = new Map(rows.map((row) => [row.name, row.value]));
  return Object.fromEntries(
    names.map((name) => [name, stored.get(name) ?? canonicalDefault(name)]),
  ) as Record<N, string>;
}

/** Stored, non-empty values only: parameters left unset (or blank) are absent from the result. */
export async function getStoredSystemParameters<N extends string>(
  names: readonly N[],
): Promise<Partial<Record<N, string>>> {
  const rows = await prisma.systemParameter.findMany({ where: { name: { in: [...names] } } });
  return Object.fromEntries(
    rows.filter((row) => row.value !== '').map((row) => [row.name, row.value]),
  ) as Partial<Record<N, string>>;
}

/** Truthy form of a boolean parameter value ('1'/'true'/'on'). */
export const isParamOn = (value: string | undefined): boolean =>
  value === '1' || value === 'true' || value === 'on';
