/**
 * Static source checks that the remaining user-visible server pages in
 * apps/web/src/app resolve their UI literals through the translation
 * function (SERVER PAGE localization follow-up, red).
 *
 * Same static-source-check pattern as
 * `apps/web/test/i18n/localizedPages.test.ts`: the page components are async
 * Next.js server components that cannot be unit-rendered, so their source is
 * scanned directly.
 *
 * Contract being driven:
 * - Each remaining page imports `getT` and `getLocale` from
 *   `apps/web/src/lib/i18n` and calls them.
 * - User-visible literals (headings, labels, buttons, empty states, table
 *   headers, pagination, cadence labels) appear as `t('...')` calls with a
 *   page-scoped namespace, not as raw JSX/attribute text.
 * - Dynamic strings (pagination summaries, watch labels, cadence labels) are
 *   built with translator interpolation (`t(key, params)`), not raw template
 *   literals.
 * - Data/API values (bug summaries, statuses, emails, saved-search names,
 *   server error messages via `errorMessage`) stay out of scope.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/** Source root resolved test-file-relative so the scan works from any cwd. */
const here = dirname(fileURLToPath(import.meta.url));
const src = (rel: string) => readFileSync(join(here, '../../src', rel), 'utf8');

const pages: Record<string, string> = {
  'register page': 'app/register/page.tsx',
  'activate page': 'app/activate/page.tsx',
  'bugs list page': 'app/bugs/page.tsx',
  'new bug page': 'app/bugs/new/page.tsx',
  'whines page': 'app/whines/page.tsx',
  'saved searches list page': 'app/saved-searches/page.tsx',
  'run saved search page': 'app/saved-searches/[id]/run/page.tsx',
  'profile page': 'app/profile/page.tsx',
  'reports page': 'app/reports/page.tsx',
  'search page': 'app/search/page.tsx',
  'admin users page': 'app/admin/users/page.tsx',
};

describe('remaining pages use the web i18n module', () => {
  for (const [name, rel] of Object.entries(pages)) {
    it(`${name} imports getT and getLocale from lib/i18n`, () => {
      const source = src(rel);
      expect(source).toMatch(/from ['"][^'"]*lib\/i18n['"]/);
      expect(source).toMatch(/\bgetT\(/);
      expect(source).toMatch(/\bgetLocale\(/);
    });
  }
});

describe('remaining pages have no raw user-visible literals', () => {
  it('register page renders heading, labels and messages via t()', () => {
    const source = src('app/register/page.tsx');
    for (const literal of [
      '>Register</h1>',
      '>Email <',
      '>Password <',
      'Please check email for an activation link.',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('register\./);
  });

  it('activate page renders its error message via t()', () => {
    const source = src('app/activate/page.tsx');
    expect(source).not.toContain('Missing activation token.');
    expect(source).toMatch(/t\('activate\./);
  });

  it('bugs list page renders heading, search controls and table headers via t()', () => {
    const source = src('app/bugs/page.tsx');
    for (const literal of [
      '<h1>Bugs</h1>',
      'placeholder="Quick search"',
      '>Search</button>',
      '<th>ID</th>',
      '<th>Summary</th>',
      '<th>Status</th>',
      '<th>Priority</th>',
      '<th>Assignee</th>',
      '>Votes</a>',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('bugs\./);
  });

  it('bugs list page localizes empty state and pagination with interpolation', () => {
    const source = src('app/bugs/page.tsx');
    expect(source).not.toContain('No bugs found.');
    expect(source).not.toContain('Showing ${');
    expect(source).not.toContain('>Previous</Link>');
    expect(source).not.toContain('>Next</Link>');
    expect(source).toMatch(/t\('bugs\.[^']*', *\{/);
  });

  it('new bug page renders its heading via t()', () => {
    const source = src('app/bugs/new/page.tsx');
    expect(source).not.toContain('<h1>New bug</h1>');
    expect(source).toMatch(/t\('bugs\./);
  });

  it('whines page renders heading, empty state, table headers and form labels via t()', () => {
    const source = src('app/whines/page.tsx');
    for (const literal of [
      '<h1>Whines</h1>',
      'No whines.',
      '<th>Saved search</th>',
      '<th>Recipients</th>',
      '<th>Cadence</th>',
      '<th>Actions</th>',
      '>Delete</button>',
      '>Create whine</h2>',
      '>Create</button>',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('whines\./);
  });

  it('whines page localizes cadence labels with interpolation instead of template literals', () => {
    const source = src('app/whines/page.tsx');
    expect(source).not.toContain('weekly on ${');
    expect(source).not.toContain(':00 UTC');
    expect(source).toMatch(/t\('whines\.[^']*', *\{/);
  });

  it('saved searches list page renders heading, empty state, table headers and buttons via t()', () => {
    const source = src('app/saved-searches/page.tsx');
    for (const literal of [
      '<h1>Saved searches</h1>',
      'No saved searches.',
      '<th>Name</th>',
      '<th>Shared</th>',
      '<th>Actions</th>',
      '>Run</a>',
      '>Delete</button>',
      '>Create saved search</h2>',
      '>Save</button>',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('savedSearches\./);
  });

  it('saved searches list page localizes the shared yes/no labels', () => {
    const source = src('app/saved-searches/page.tsx');
    expect(source).not.toContain("'Yes' : 'No'");
  });

  it('run saved search page renders heading, total, export link and table headers via t()', () => {
    const source = src('app/saved-searches/[id]/run/page.tsx');
    for (const literal of [
      '<h1>Search results</h1>',
      'Total: ',
      '>Export CSV</a>',
      '<th>ID</th>',
      '<th>Summary</th>',
      '<th>Status</th>',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('savedSearches\./);
  });

  it('run saved search page localizes the total with interpolation', () => {
    const source = src('app/saved-searches/[id]/run/page.tsx');
    expect(source).toMatch(/t\('savedSearches\.[^']*', *\{/);
  });

  it('profile page renders headings and table headers via t()', () => {
    const source = src('app/profile/page.tsx');
    for (const literal of [
      '<h1>Profile</h1>',
      '<h2>Account</h2>',
      '<h2>Notification preferences</h2>',
      '<th>Event</th>',
      '<th>Enabled</th>',
      '<h2>Watching</h2>',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('profile\./);
  });

  it('profile page localizes enable/disable buttons, empty state and watch labels via t()', () => {
    const source = src('app/profile/page.tsx');
    for (const literal of [
      "'Disable' : 'Enable'",
      'Not watching anyone.',
      '>Unwatch</button>',
      'User #${',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('profile\.[^']*', *\{/);
  });

  it('reports page renders heading, form labels and table headers via t()', () => {
    const source = src('app/reports/page.tsx');
    for (const literal of [
      '<h1>Reports</h1>',
      'Group by',
      'Saved search',
      '>Run report</button>',
      '<th>Value</th>',
      '<th>Count</th>',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('reports\./);
  });

  it('reports page localizes empty state and cap notice via t()', () => {
    const source = src('app/reports/page.tsx');
    expect(source).not.toContain('No bugs found.');
    expect(source).not.toContain('Showing the first 10,000 matching bugs.');
  });

  it('search page renders heading, error, export link and table headers via t()', () => {
    const source = src('app/search/page.tsx');
    for (const literal of [
      '<h1>Search</h1>',
      'Missing chart field',
      '>Export CSV</a>',
      'No bugs found.',
      '<th>ID</th>',
      '<th>Summary</th>',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('search\./);
  });

  it('admin users page renders heading, table headers and buttons via t()', () => {
    const source = src('app/admin/users/page.tsx');
    for (const literal of [
      '<h1>Users</h1>',
      '<th>ID</th>',
      '<th>Email</th>',
      '<th>Actions</th>',
      '>Impersonate</button>',
    ]) {
      expect(source).not.toContain(literal);
    }
    expect(source).toMatch(/t\('admin\./);
  });
});
