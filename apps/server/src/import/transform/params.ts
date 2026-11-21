import { PARAM_REGISTRY } from '@typezilla/shared/params';

/**
 * Bugzilla 5.2 `data/params` (JSON name -> value) -> SystemParameter rows. Values take their canonical
 * string form (boolean -> '1'/'0', array -> comma-joined); names outside the registry are listed in `unknown`.
 */
export function planParameters(raw: Record<string, unknown>): {
  parameters: { name: string; value: string }[];
  unknown: string[];
} {
  const parameters: { name: string; value: string }[] = [];
  const unknown: string[] = [];
  for (const [name, value] of Object.entries(raw)) {
    if (!Object.hasOwn(PARAM_REGISTRY, name)) unknown.push(name);
    else if (typeof value === 'boolean') parameters.push({ name, value: value ? '1' : '0' });
    else if (Array.isArray(value)) parameters.push({ name, value: value.join(',') });
    else parameters.push({ name, value: String(value) });
  }
  return { parameters, unknown };
}
