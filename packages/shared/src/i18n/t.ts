import { catalog, en, type Catalog } from './catalog';
import { mailCatalog, mailEn } from './mailCatalog';

/** Values interpolated into `{param}` placeholders in catalog strings. */
export type TranslateParams = Record<string, string | number>;

/** The `en` source strings: UI catalog merged with the mail catalog. */
const enStrings: Catalog = { ...en, ...mailEn };

/** The merged UI + mail strings for a locale (mail keys live in `mailCatalog`). */
function stringsFor(locale: string): Catalog {
  const ui = (catalog as Record<string, Catalog>)[locale] ?? {};
  const mail = (mailCatalog as Record<string, Catalog>)[locale] ?? {};
  return { ...ui, ...mail };
}

/**
 * Translate a dot-namespaced catalog key.
 *
 * - `locale` defaults to `en`; a key missing from a non-`en` locale falls back
 *   to the `en` string.
 * - A key missing from every catalog returns the key itself.
 * - `{param}` placeholders are interpolated from `params`; placeholders without
 *   a matching param are left in place.
 */
export function t(key: string, params?: TranslateParams, locale: string = 'en'): string {
  const template = stringsFor(locale)[key] ?? enStrings[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    params && name in params ? String(params[name]) : match,
  );
}
