import { t, type Locale } from '@typezilla/shared';
import type { CustomFieldDef } from '../../lib/customFields';

/**
 * One form control per custom-field type, labelled by the field's label so
 * `getByLabel` finds them. Each control is named `cf_*` like the definition.
 * A plain component: usable from the server-rendered edit form and the client
 * bug form alike. The `locale` selects the translations of the fixed
 * placeholder strings.
 */
export function CustomFieldInputs({
  fields,
  values = {},
  enforceRequired = false,
  locale,
}: {
  fields: CustomFieldDef[];
  values?: Record<string, unknown>;
  /** Only the create form blocks submission on required fields (no backfill). */
  enforceRequired?: boolean;
  locale: Locale;
}) {
  return (
    <>
      {fields.map((f) => {
        const current = values[f.name];
        return (
          // biome-ignore lint/a11y/noLabelWithoutControl: label wraps the field's control(s); hidden input marks presence for booleans
          <label key={f.id}>
            {f.label}{' '}
            {f.type === 'TEXT' && (
              <input
                name={f.name}
                required={enforceRequired && f.isRequired}
                defaultValue={current == null ? '' : String(current)}
              />
            )}
            {f.type === 'LARGE_TEXT' && (
              <textarea name={f.name} defaultValue={current == null ? '' : String(current)} />
            )}
            {f.type === 'BUG_ID' && (
              <input
                type="number"
                name={f.name}
                defaultValue={current == null ? '' : String(current)}
              />
            )}
            {f.type === 'BUG_URLS' && (
              <textarea
                name={f.name}
                defaultValue={Array.isArray(current) ? current.join('\n') : ''}
              />
            )}
            {f.type === 'SELECT' && (
              <select name={f.name} defaultValue={current == null ? '' : String(current)}>
                <option value="">{t('customFields.none', undefined, locale)}</option>
                {f.options
                  .filter((o) => o.isActive)
                  .map((o) => (
                    <option key={o.id} value={o.value}>
                      {o.value}
                    </option>
                  ))}
                {/* A stored value whose option is now deactivated still round-trips on save. */}
                {current != null &&
                  !f.options.some((o) => o.isActive && o.value === String(current)) && (
                    <option value={String(current)}>{String(current)}</option>
                  )}
              </select>
            )}
            {f.type === 'MULTI_SELECT' && (
              <input
                name={f.name}
                placeholder={t('customFields.commaSeparated', undefined, locale)}
                defaultValue={Array.isArray(current) ? current.join(', ') : ''}
              />
            )}
            {f.type === 'DATE' && (
              <input
                type="date"
                name={f.name}
                defaultValue={current == null ? '' : String(current)}
              />
            )}
            {f.type === 'BOOLEAN' && (
              <>
                {/* Marks the boolean as present in the edit form: unchecked then means false. */}
                {current != null && <input type="hidden" name={`${f.name}__present`} value="1" />}
                <input type="checkbox" name={f.name} value="1" defaultChecked={current === true} />
              </>
            )}
          </label>
        );
      })}
    </>
  );
}
