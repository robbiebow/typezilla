import type { CustomFieldDef } from '../../lib/customFields';

/**
 * One form control per custom-field type, labelled by the field's label so
 * `getByLabel` finds them. Each control is named `cf_*` like the definition.
 * A plain component: usable from the server-rendered edit form and the client
 * bug form alike.
 */
export function CustomFieldInputs({
  fields,
  values = {},
  enforceRequired = false,
}: {
  fields: CustomFieldDef[];
  values?: Record<string, unknown>;
  /** Only the create form blocks submission on required fields (no backfill). */
  enforceRequired?: boolean;
}) {
  return (
    <>
      {fields.map((f) => {
        const current = values[f.name];
        return (
          <label key={f.id}>
            {f.label}{' '}
            {f.type === 'TEXT' && (
              <input
                name={f.name}
                required={enforceRequired && f.isRequired}
                defaultValue={current == null ? '' : String(current)}
              />
            )}
            {f.type === 'SELECT' && (
              <select name={f.name} defaultValue={current == null ? '' : String(current)}>
                <option value="">(none)</option>
                {f.options
                  .filter((o) => o.isActive)
                  .map((o) => (
                    <option key={o.id} value={o.value}>
                      {o.value}
                    </option>
                  ))}
              </select>
            )}
            {f.type === 'MULTI_SELECT' && (
              <input
                name={f.name}
                placeholder="comma-separated"
                defaultValue={Array.isArray(current) ? current.join(', ') : ''}
              />
            )}
            {f.type === 'DATE' && (
              <input type="date" name={f.name} defaultValue={current == null ? '' : String(current)} />
            )}
            {f.type === 'BOOLEAN' && (
              <input type="checkbox" name={f.name} value="1" defaultChecked={current === true} />
            )}
          </label>
        );
      })}
    </>
  );
}
