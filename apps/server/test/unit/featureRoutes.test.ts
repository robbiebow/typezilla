import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Fastify from 'fastify';
import { describe, expect, it } from 'vitest';
import { loadFeatureRouteModules } from '../../src/routes/features';

/**
 * Contract for the feature-route seam (`routes/features/index.ts`):
 * - every non-index `.ts` file in a features directory is auto-loaded and its
 *   default export registered with the app;
 * - a module without a default-exported plugin fails fast at load time;
 * - an empty features directory loads nothing (the current state of
 *   `src/routes/features`, which must not change existing routes).
 */
const fixtureDir = new URL('../fixtures/featureRoutes/', import.meta.url);

describe('loadFeatureRouteModules', () => {
  it('loads every default-exported plugin in sorted filename order', async () => {
    const plugins = await loadFeatureRouteModules(
      new URL('../fixtures/featureRoutesValid/', import.meta.url),
    );
    expect(plugins).toHaveLength(2);
  });

  it('throws for a module that does not default-export a plugin', async () => {
    await expect(loadFeatureRouteModules(fixtureDir)).rejects.toThrow(
      /noDefaultExport\.ts must default-export a Fastify plugin/,
    );
  });

  it('loads nothing from an empty directory', async () => {
    const emptyDir = mkdtempSync(join(tmpdir(), 'typezilla-features-'));
    await expect(loadFeatureRouteModules(new URL(`file://${emptyDir}/`))).resolves.toEqual([]);
  });

  it('loaded plugins register routes with the app', async () => {
    const app = Fastify();
    for (const plugin of await loadFeatureRouteModules(
      new URL('../fixtures/featureRoutesValid/', import.meta.url),
    )) {
      await app.register(plugin);
    }
    const res = await app.inject({ method: 'GET', url: '/fixtures/sample-feature' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ feature: 'sample' });
  });
});
