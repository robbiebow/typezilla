import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Catalog, Locale } from '@typezilla/shared';

/**
 * Per-feature web catalogs (`apps/web/src/i18n/<feature>.json`).
 *
 * Follows the shared localization design: dot-namespaced keys (the `Catalog`
 * shape) per supported locale, with `en` as the source catalog — a key missing
 * from a translation falls back to its `en` string, so a feature file may ship
 * a partial translation.
 */
export type FeatureCatalog = Partial<Record<Locale, Catalog>>;

/** Merges feature catalogs into one catalog per locale (later files win). */
export function mergeFeatureCatalogs(features: FeatureCatalog[]): Record<Locale, Catalog> {
  const merged: Record<string, Catalog> = {};
  for (const feature of features) {
    for (const [locale, strings] of Object.entries(feature)) {
      merged[locale] = { ...merged[locale], ...strings };
    }
  }
  return merged as Record<Locale, Catalog>;
}

/**
 * Loads and merges every `<feature>.json` catalog in `directory` (default:
 * this directory) in sorted filename order. A directory with no JSON files
 * yields an empty catalog per nothing — the current state of this directory.
 */
export function loadFeatureCatalogs(
  directory: URL = new URL('./', import.meta.url),
): Record<Locale, Catalog> {
  const files = readdirSync(fileURLToPath(directory))
    .filter((file) => file.endsWith('.json'))
    .sort();
  return mergeFeatureCatalogs(
    files.map((file) => JSON.parse(readFileSync(fileURLToPath(new URL(file, directory)), 'utf8'))),
  );
}
