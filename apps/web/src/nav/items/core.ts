import type { NavItem } from '../types';

/** The core navigation items, mirroring the previous inline root-layout nav. */
export const navItems: NavItem[] = [
  { href: '/bugs', labelKey: 'nav.bugs', audience: 'all' },
  { href: '/bugs/new', labelKey: 'nav.newBug', audience: 'signed-in' },
  { href: '/requests', labelKey: 'nav.requests', audience: 'signed-in' },
  { href: '/profile', labelKey: 'nav.profile', audience: 'signed-in' },
  { href: '/saved-searches', labelKey: 'nav.savedSearches', audience: 'signed-in' },
  { href: '/admin/products', labelKey: 'admin.products.heading', audience: 'signed-in' },
  {
    href: '/admin/classifications',
    labelKey: 'admin.classifications.heading',
    audience: 'signed-in',
  },
  { href: '/admin/flag-types', labelKey: 'admin.flagTypes.heading', audience: 'signed-in' },
  { href: '/admin/keywords', labelKey: 'admin.keywords.heading', audience: 'signed-in' },
  { href: '/admin/params', labelKey: 'admin.params.heading', audience: 'signed-in' },
  { href: '/admin/custom-fields', labelKey: 'admin.customFields.heading', audience: 'signed-in' },
  { href: '/admin/users', labelKey: 'admin.users.heading', audience: 'signed-in' },
  { href: '/login', labelKey: 'nav.login', audience: 'signed-out', align: 'end' },
  { href: '/register', labelKey: 'nav.register', audience: 'signed-out', align: 'end' },
];
