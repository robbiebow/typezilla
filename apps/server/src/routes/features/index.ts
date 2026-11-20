import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { FastifyPluginAsync } from 'fastify';

/** A feature route module: a `routes/features/*.ts` file default-exporting a Fastify plugin. */
type FeatureRouteModule = { default: FastifyPluginAsync };

/**
 * Discovers and loads every feature route module in `directory` (default: this
 * directory). Every non-index `.ts` file must default-export a Fastify plugin;
 * anything else fails fast so a malformed feature file breaks boot, not
 * requests. Modules load in sorted filename order so registration is
 * deterministic.
 */
export async function loadFeatureRouteModules(
  directory: URL = new URL('./', import.meta.url),
): Promise<FastifyPluginAsync[]> {
  const files = readdirSync(fileURLToPath(directory))
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts') && file !== 'index.ts')
    .sort();
  const modules = await Promise.all(
    files.map(async (file) => {
      const moduleUrl = pathToFileURL(fileURLToPath(new URL(file, directory))).href;
      const module = (await import(moduleUrl)) as Partial<FeatureRouteModule>;
      if (typeof module.default !== 'function') {
        throw new Error(`feature route module ${file} must default-export a Fastify plugin`);
      }
      return module.default;
    }),
  );
  return modules;
}

/** Registers every feature route module found in `routes/features/`. */
export const featureRoutes: FastifyPluginAsync = async (app) => {
  for (const plugin of await loadFeatureRouteModules()) {
    await app.register(plugin);
  }
};
