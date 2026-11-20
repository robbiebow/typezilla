export type NavAudience = 'all' | 'signed-in' | 'signed-out';

/** One link in the root navigation bar. */
export interface NavItem {
  href: string;
  /** Catalog key translated with the request locale's `t()`. */
  labelKey: string;
  audience: NavAudience;
  /**
   * `'end'` items render after the flexible spacer (right-aligned).
   * Defaults to `'start'`.
   */
  align?: 'start' | 'end';
}
