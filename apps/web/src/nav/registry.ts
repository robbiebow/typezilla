import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { NavItem } from './types';
import { navItems as coreNavItems } from './items/core';

type NavItemModule = { navItems: NavItem[] };

/**
 * Discovers and loads every nav-item module in `directory` (default:
 * `src/nav/items/`). Every `.ts` file must export `navItems: NavItem[]`;
 * anything else fails fast. Modules load in sorted filename order and their
 * items are concatenated.
 */
export async function loadNavItems(directory?: URL): Promise<NavItem[]> {
  // Next.js cannot bundle a runtime filesystem directory URL. Production uses
  // the static core module; explicit directories remain useful for Node tests
  // and for embedders validating additional item modules.
  if (!directory) return coreNavItems;
  const files = readdirSync(fileURLToPath(directory))
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.d.ts'))
    .sort();
  const modules = await Promise.all(
    files.map(async (file) => {
      const moduleUrl = pathToFileURL(fileURLToPath(new URL(file, directory))).href;
      const module = (await import(moduleUrl)) as Partial<NavItemModule>;
      if (!Array.isArray(module.navItems)) {
        throw new Error(`nav item module ${file} must export navItems: NavItem[]`);
      }
      return module.navItems;
    }),
  );
  return modules.flat();
}

/**
 * Collapses nav items into ordered buckets: items sharing `group` ('admin' or
 * 'account') collapse into a single bucket per group; ungrouped items each stay
 * as their own top-level bucket (`group: null`). Bucket order follows first
 * appearance; item order within a bucket is preserved.
 */
export function groupNavItems(items: NavItem[]): Array<{ group: string | null; items: NavItem[] }> {
  const buckets: Array<{ group: string | null; items: NavItem[] }> = [];
  for (const item of items) {
    if (item.group) {
      const existing = buckets.find((b) => b.group === item.group);
      if (existing) {
        existing.items.push(item);
        continue;
      }
      buckets.push({ group: item.group, items: [item] });
    } else {
      buckets.push({ group: null, items: [item] });
    }
  }
  return buckets;
}

/** All nav items visible for the given session state, in render order. */
export async function navItemsFor(signedIn: boolean, isAdmin = false): Promise<NavItem[]> {
  return (await loadNavItems()).filter(
    (item) =>
      item.audience === 'all' ||
      (item.audience === 'admin'
        ? signedIn && isAdmin
        : signedIn === (item.audience === 'signed-in')),
  );
}
