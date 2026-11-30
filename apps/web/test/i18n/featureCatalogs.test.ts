import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadFeatureCatalogs, mergeFeatureCatalogs } from '../../src/i18n';

/**
 * Contract for the per-feature web i18n seam (`apps/web/src/i18n`):
 * - `<feature>.json` files follow the shared localization design — a
 *   `Catalog` per locale with dot-namespaced keys, `en` as the source;
 * - files merge in sorted filename order, later files winning on overlap;
 * - a locale absent from a file is simply not merged (per-key `en` fallback
 *   happens in `t()`, matching the shared catalog's omission policy);
 * - the live `src/i18n` directory loads its feature catalogs (buglist.json).
 */
describe('mergeFeatureCatalogs', () => {
  it('merges locales across features in order, later files winning on overlap', () => {
    const merged = mergeFeatureCatalogs([
      { en: { 'a.key': 'A', 'shared.key': 'first' }, no: { 'a.key': 'A (no)' } },
      { en: { 'b.key': 'B', 'shared.key': 'second' } },
    ]);
    expect(merged).toEqual({
      en: { 'a.key': 'A', 'b.key': 'B', 'shared.key': 'second' },
      no: { 'a.key': 'A (no)' },
    });
  });

  it('empty input yields no locales', () => {
    expect(mergeFeatureCatalogs([])).toEqual({});
  });
});

describe('loadFeatureCatalogs', () => {
  it('loads and merges every JSON file in sorted filename order', () => {
    const merged = loadFeatureCatalogs(new URL('./fixtures/featureCatalogs/', import.meta.url));
    expect(merged.en?.['fixture.sample.greeting']).toBe('Hello from the fixture');
    expect(merged.no?.['fixture.sample.greeting']).toBe('Hei fra fiksturen');
    expect(merged.en?.['fixture.other.key']).toBe('Other strings win on overlap');
    expect(merged.no?.['fixture.other.key']).toBeUndefined();
  });

  it('loads the live src/i18n feature catalogs', () => {
    const merged = loadFeatureCatalogs();
    // Catalog-relative: the merged output must surface the on-disk catalog
    // entries verbatim, without the test pinning a second copy of the wording.
    const buglist = JSON.parse(
      readFileSync(new URL('../../src/i18n/buglist.json', import.meta.url), 'utf8'),
    ) as Record<string, Record<string, string>>;
    expect(merged.en?.['bugs.list.columns']).toBe(buglist.en?.['bugs.list.columns']);
    expect(merged.no?.['bugs.list.columns']).toBe(buglist.no?.['bugs.list.columns']);
  });
});
