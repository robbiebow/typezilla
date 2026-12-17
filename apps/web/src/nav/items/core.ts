import type { NavItem } from '../types';

/** The core navigation items, mirroring the previous inline root-layout nav. */
export const navItems: NavItem[] = [
  { href: '/bugs', labelKey: 'nav.bugs', audience: 'all' },
  { href: '/docs', labelKey: 'nav.documentation', audience: 'all' },
  { href: '/bugs/new', labelKey: 'nav.newBug', audience: 'signed-in' },
  { href: '/requests', labelKey: 'nav.requests', audience: 'signed-in', group: 'account' },
  { href: '/profile', labelKey: 'nav.profile', audience: 'signed-in', group: 'account' },
  {
    href: '/saved-searches',
    labelKey: 'nav.savedSearches',
    audience: 'signed-in',
    group: 'account',
  },
  {
    href: '/admin/products',
    labelKey: 'admin.products.heading',
    audience: 'admin',
    group: 'admin',
  },
  {
    href: '/admin/classifications',
    labelKey: 'admin.classifications.heading',
    audience: 'admin',
    group: 'admin',
  },
  {
    href: '/admin/flag-types',
    labelKey: 'admin.flagTypes.heading',
    audience: 'admin',
    group: 'admin',
  },
  {
    href: '/admin/keywords',
    labelKey: 'admin.keywords.heading',
    audience: 'admin',
    group: 'admin',
  },
  { href: '/admin/params', labelKey: 'admin.params.heading', audience: 'admin', group: 'admin' },
  {
    href: '/admin/custom-fields',
    labelKey: 'admin.customFields.heading',
    audience: 'admin',
    group: 'admin',
  },
  { href: '/admin/users', labelKey: 'admin.users.heading', audience: 'admin', group: 'admin' },
  { href: '/login', labelKey: 'nav.login', audience: 'signed-out', align: 'end' },
  { href: '/register', labelKey: 'nav.register', audience: 'signed-out', align: 'end' },
];
