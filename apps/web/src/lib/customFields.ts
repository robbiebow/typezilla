/**
 * Custom-field definitions (from GET /rest/field/custom/applicable) and the
 * form/display helpers shared by the bug forms and the bug view.
 */

export interface CustomFieldOptionDef {
  id: number;
  value: string;
  isActive: boolean;
}

export interface CustomFieldDef {
  id: number;
  name: string;
  label: string;
  type:
    | 'TEXT'
    | 'LARGE_TEXT'
    | 'SELECT'
    | 'MULTI_SELECT'
    | 'DATE'
    | 'BOOLEAN'
    | 'BUG_ID'
    | 'BUG_URLS';
  isRequired: boolean;
  isActive: boolean;
  productIds: number[];
  options: CustomFieldOptionDef[];
}

/**
 * Collects the custom-field form inputs as `Record<cfName, value>`.
 *
 * Create mode (default): sends only set values — empty inputs and unchecked checkboxes are
 * omitted. Update mode: a cleared text/date/select/multi input is sent as `null` (clear), and
 * an unchecked boolean is sent as `false` when it was previously set (`opts.current` carries
 * the stored values) or is marked present in the form (a hidden `cf_x__present` marker);
 * otherwise the boolean is omitted, keeping "never set" distinct from "false".
 * Multi-select inputs are comma-separated.
 */
export function customFieldsFromForm(
  form: FormData,
  defs: CustomFieldDef[],
  opts: { mode?: 'create' | 'update'; current?: Record<string, unknown> } = {},
): Record<string, unknown> {
  const update = opts.mode === 'update';
  const out: Record<string, unknown> = {};
  for (const f of defs) {
    if (f.type === 'BOOLEAN') {
      if (form.get(f.name) !== null) {
        out[f.name] = true;
      } else if (
        update &&
        (form.get(`${f.name}__present`) !== null || opts.current?.[f.name] != null)
      ) {
        out[f.name] = false;
      }
      continue;
    }
    const present = form.get(f.name) !== null;
    const raw = String(form.get(f.name) ?? '').trim();
    if (!raw) {
      // Update mode: an input present but empty is an explicit clear; absent stays untouched.
      if (update && present) out[f.name] = null;
      continue;
    }
    out[f.name] =
      f.type === 'MULTI_SELECT'
        ? raw
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean)
        : f.type === 'BUG_URLS'
          ? raw.split(/\s+/).filter(Boolean)
          : f.type === 'BUG_ID'
            ? Number(raw)
            : raw;
  }
  return out;
}

/** Renders a stored value for the bug view: arrays comma-joined, booleans Yes/No. */
export function customFieldDisplay(value: unknown): string {
  if (Array.isArray(value)) return value.join(', ');
  // BUG_ID and BUG_URLS fall through to String(value) / the array join above.
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}
