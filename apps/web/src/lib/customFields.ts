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
  type: 'TEXT' | 'SELECT' | 'MULTI_SELECT' | 'DATE' | 'BOOLEAN';
  isRequired: boolean;
  isActive: boolean;
  productIds: number[];
  options: CustomFieldOptionDef[];
}

/**
 * Collects the custom-field form inputs as `Record<cfName, value>`, sending only
 * set values (empty inputs and unchecked checkboxes are omitted). Multi-select
 * inputs are comma-separated.
 */
export function customFieldsFromForm(form: FormData, defs: CustomFieldDef[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of defs) {
    if (f.type === 'BOOLEAN') {
      if (form.get(f.name) !== null) out[f.name] = true;
      continue;
    }
    const raw = String(form.get(f.name) ?? '').trim();
    if (!raw) continue;
    out[f.name] =
      f.type === 'MULTI_SELECT' ? raw.split(',').map((v) => v.trim()).filter(Boolean) : raw;
  }
  return out;
}

/** Renders a stored value for the bug view: arrays comma-joined, booleans Yes/No. */
export function customFieldDisplay(value: unknown): string {
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}
