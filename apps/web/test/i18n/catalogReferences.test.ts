import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { catalog, t } from '@typezilla/shared';
import { loadFeatureCatalogs } from '../../src/i18n';

/**
 * Cross-file localization contract (Task: bugs/page.tsx renders literal
 * bugs.list.heading because the catalog only defines bugs.heading).
 *
 * Contract being driven:
 * - Recursively scan apps/web/src/app and apps/web/src/lib TS/TSX sources for
 *   literal `t('key')` calls.
 * - Every referenced key must exist in both the `en` and the `no` catalog —
 *   the shared catalog merged with the live per-feature web catalogs
 *   (`apps/web/src/i18n/<feature>.json`), where web-only keys now live.
 * - Regression: `bugs.list.heading` must resolve to "Bugs" through `t()`.
 */
const SRC_ROOTS = ['app', 'lib'] as const;

/** Source root resolved test-file-relative so the scan works from any cwd. */
const here = dirname(fileURLToPath(import.meta.url));

function tsFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return tsFiles(full);
    return /\.(tsx?|ts)$/.test(entry) ? [full] : [];
  });
}

function referencedKeys(): Record<string, string[]> {
  const byKey: Record<string, string[]> = {};
  for (const root of SRC_ROOTS) {
    for (const file of tsFiles(join(here, '../../src', root))) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/\bt\(\s*'([a-zA-Z0-9_.]+)'/g)) {
        const key = match[1]!;
        const arr = byKey[key] ?? [];
        arr.push(file);
        byKey[key] = arr;
      }
    }
  }
  return byKey;
}

describe('every t() key referenced in apps/web exists in both catalogs', () => {
  const keys = referencedKeys();
  const features = loadFeatureCatalogs();
  const enCatalog = { ...catalog.en, ...(features.en ?? {}) } as Record<string, string>;
  const noCatalog = { ...catalog.no, ...(features.no ?? {}) } as Record<string, string>;

  it('the scan finds referenced keys', () => {
    expect(Object.keys(keys).length).toBeGreaterThan(0);
  });

  it('every referenced key exists in the en catalog', () => {
    const missing = Object.keys(keys).filter((key) => !(key in enCatalog));
    expect(missing).toEqual([]);
  });

  it('every referenced key exists in the no catalog', () => {
    const missing = Object.keys(keys).filter((key) => !(key in noCatalog));
    expect(missing).toEqual([]);
  });
});

describe('regression: bugs.list.heading resolves to a translated string', () => {
  it("t('bugs.list.heading') returns 'Bugs' for the en locale", () => {
    expect(t('bugs.list.heading')).toBe('Bugs');
  });
});
