export type NavAudience = 'all' | 'signed-in' | 'signed-out' | 'admin';

/** One link in the root navigation bar. */
export interface NavItem {
  href: string;
  /** Catalog key translated with the request locale's `t()`. */
  labelKey: string;
  /**
   * Who sees the link. `'admin'` items are visible only to signed-in
   * members of the `admin` group.
   */
  audience: NavAudience;
  /**
   * `'end'` items render after the flexible spacer (right-aligned).
   * Defaults to `'start'`.
   */
  align?: 'start' | 'end';
  /** Optional nav group; items sharing a group collapse into one disclosure. */
  group?: 'admin' | 'account';
}
