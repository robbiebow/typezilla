import { describe, expect, it } from 'vitest';
import { catalog } from '@typezilla/shared';
import { groupNavItems } from '../../src/nav/registry';
import { navItems } from '../../src/nav/items/core';
import type { NavItem } from '../../src/nav/types';

describe('groupNavItems', () => {
  it('collapses admin items into one bucket while preserving their order', () => {
    const products: NavItem = {
      href: '/admin/products',
      labelKey: 'nav.adminProducts',
      audience: 'admin',
      group: 'admin',
    };
    const users: NavItem = {
      href: '/admin/users',
      labelKey: 'nav.adminUsers',
      audience: 'admin',
      group: 'admin',
    };

    const result = groupNavItems([products, users]);

    expect(result).toEqual([{ group: 'admin', items: [products, users] }]);
  });

  it('collapses account items into one bucket while preserving their order', () => {
    const profile: NavItem = {
      href: '/profile',
      labelKey: 'nav.profile',
      audience: 'signed-in',
      group: 'account',
    };
    const requests: NavItem = {
      href: '/requests',
      labelKey: 'nav.requests',
      audience: 'signed-in',
      group: 'account',
    };

    const result = groupNavItems([profile, requests]);

    expect(result).toEqual([{ group: 'account', items: [profile, requests] }]);
  });

  it('keeps ungrouped items as separate top-level buckets in their original order', () => {
    const bugs: NavItem = { href: '/bugs', labelKey: 'nav.bugs', audience: 'all' };
    const docs: NavItem = { href: '/docs', labelKey: 'nav.docs', audience: 'all' };

    const result = groupNavItems([bugs, docs]);

    expect(result).toEqual([
      { group: null, items: [bugs] },
      { group: null, items: [docs] },
    ]);
  });

  it('returns an empty array for empty input', () => {
    const result = groupNavItems([]);

    expect(result).toEqual([]);
  });

  it("preserves the overall order of each bucket's first appearance in mixed input", () => {
    const bugs: NavItem = { href: '/bugs', labelKey: 'nav.bugs', audience: 'all' };
    const products: NavItem = {
      href: '/admin/products',
      labelKey: 'nav.adminProducts',
      audience: 'admin',
      group: 'admin',
    };
    const profile: NavItem = {
      href: '/profile',
      labelKey: 'nav.profile',
      audience: 'signed-in',
      group: 'account',
    };
    const docs: NavItem = { href: '/docs', labelKey: 'nav.docs', audience: 'all' };
    const users: NavItem = {
      href: '/admin/users',
      labelKey: 'nav.adminUsers',
      audience: 'admin',
      group: 'admin',
    };
    const requests: NavItem = {
      href: '/requests',
      labelKey: 'nav.requests',
      audience: 'signed-in',
      group: 'account',
    };

    const result = groupNavItems([bugs, products, profile, docs, users, requests]);

    expect(result).toEqual([
      { group: null, items: [bugs] },
      { group: 'admin', items: [products, users] },
      { group: 'account', items: [profile, requests] },
      { group: null, items: [docs] },
    ]);
  });
});

describe('core nav item group labels', () => {
  it('resolves a nav.group.<group> catalog key in every locale for every group used by core nav items', () => {
    // layout.tsx builds the label key dynamically (`nav.group.${bucket.group}`),
    // which the literal-key catalog scan cannot see. This test guards that seam.
    const groups = [...new Set(navItems.filter((item) => item.group).map((item) => item.group))];
    expect(groups.length).toBeGreaterThan(0);

    for (const group of groups) {
      for (const [locale, strings] of Object.entries(catalog)) {
        expect(strings[`nav.group.${group}`], `locale ${locale}`).toBeTruthy();
      }
    }
  });
});
