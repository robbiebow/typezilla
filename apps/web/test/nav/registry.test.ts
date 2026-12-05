import { describe, expect, it } from 'vitest';
import { loadNavItems, navItemsFor } from '../../src/nav/registry';

/**
 * Contract for the nav registry seam (`apps/web/src/nav`):
 * - every `items/*.ts` module's `navItems` export is auto-loaded in sorted
 *   filename order and concatenated;
 * - a module without a `navItems` export fails fast;
 * - `navItemsFor` filters by session state, matching the previous inline
 *   root-layout nav exactly.
 */
describe('loadNavItems', () => {
  it('loads the live core items', async () => {
    const items = await loadNavItems();
    expect(items.map((item) => item.href)).toEqual([
      '/bugs',
      '/bugs/new',
      '/requests',
      '/profile',
      '/saved-searches',
      '/admin/products',
      '/admin/classifications',
      '/admin/flag-types',
      '/admin/keywords',
      '/admin/params',
      '/admin/custom-fields',
      '/admin/users',
      '/login',
      '/register',
    ]);
  });

  it('loads fixture item modules', async () => {
    const items = await loadNavItems(new URL('./fixtures/navItemsValid/', import.meta.url));
    expect(items).toEqual([
      { href: '/fixtures/feature', labelKey: 'nav.bugs', audience: 'signed-in' },
    ]);
  });

  it('throws for a module without a navItems export', async () => {
    await expect(loadNavItems(new URL('./fixtures/navItemsBad/', import.meta.url))).rejects.toThrow(
      /noItems\.ts must export navItems/,
    );
  });
});

describe('navItemsFor', () => {
  it('signed-in users see core and admin links, not login/register', async () => {
    const hrefs = (await navItemsFor(true)).map((item) => item.href);
    expect(hrefs).not.toContain('/login');
    expect(hrefs).not.toContain('/register');
    expect(hrefs).toContain('/admin/products');
    expect(hrefs).toContain('/bugs');
  });

  it('signed-out users see only public and auth links, right-aligned', async () => {
    const items = await navItemsFor(false);
    expect(items.map((item) => item.href)).toEqual(['/bugs', '/login', '/register']);
    expect(items.filter((item) => item.align === 'end').map((item) => item.href)).toEqual([
      '/login',
      '/register',
    ]);
  });
});
