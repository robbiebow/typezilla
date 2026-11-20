import type { NavItem } from '../../../src/nav/types';

/** Fixture nav-item module used by `registry.test.ts`. */
export const navItems: NavItem[] = [
  { href: '/fixtures/feature', labelKey: 'nav.bugs', audience: 'signed-in' },
];
