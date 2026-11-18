import { expect, test } from '@playwright/test';
import { createConnection } from 'mysql2/promise';
import { ADMIN, API, loginAs, PASSWORD, USER } from './helpers';

/**
 * M5 voting e2e (Wave 7, red first).
 *
 * Journey: an admin configures a product's vote policy (votesPerUser=3,
 * votesToConfirm=2), a user allocates votes to an UNCONFIRMED bug, the bug
 * auto-confirms, history records votes/status/everconfirmed activity, the bug
 * list shows a votes column and sorts by votes descending, the per-user budget
 * is enforced across bugs in the product, and the user can clear their own
 * vote.
 *
 * Required selectors (Wave 6 UI must provide):
 * - Admin products page (/admin/products): per-product inputs labelled
 *   "Votes per user" and "Votes to confirm" plus a "Save vote policy" button
 *   inside each product row.
 * - Bug detail: a "Vote count" input with a "Save vote" button, a
 *   "Remove my vote" button, and a "Votes" dt/dd entry showing votesTotal.
 * - Bug list (/bugs): a "Votes" column header that is a link toggling
 *   sort=votes&dir=desc, and a votes cell per row.
 */

const SUMMARY_A = 'Voting e2e bug A';
const SUMMARY_B = 'Voting e2e bug B';

test.describe.serial('M5 voting journey', () => {
  let bugAId: number;
  let bugBId: number;

  test('admin configures votesPerUser=3 and votesToConfirm=2 on TestProduct', async ({ page }) => {
    await loginAs(page, ADMIN);
    await page.goto('/admin/products');
    const row = page.getByRole('row', { name: /TestProduct/ });
    await row.getByLabel('Votes per user').fill('3');
    await row.getByLabel('Votes to confirm').fill('2');
    await row.getByRole('button', { name: 'Save vote policy' }).click();

    // Persisted after the round trip.
    await expect(row.getByLabel('Votes per user')).toHaveValue('3');
    await expect(row.getByLabel('Votes to confirm')).toHaveValue('2');
  });

  test('user files an UNCONFIRMED bug and casts 2 votes, confirming it', async ({ page }) => {
    await loginAs(page, USER);
    await page.goto('/bugs/new');
    await page.getByLabel('Product').selectOption({ label: 'TestProduct' });
    await page.getByLabel('Component').selectOption({ label: 'TestComponent' });
    await page.getByLabel('Version').selectOption({ label: 'unspecified' });
    await page.getByLabel('Summary').fill(SUMMARY_A);
    await page.getByLabel('Description').fill('Voting journey bug A');
    await page.getByRole('button', { name: 'Create bug' }).click();

    await expect(page).toHaveURL(/\/bugs\/\d+$/);
    bugAId = Number(page.url().match(/\/bugs\/(\d+)$/)![1]);
    await expect(page.locator('dd', { hasText: 'UNCONFIRMED' })).toBeVisible();

    await page.getByLabel('Vote count').fill('2');
    await page.getByRole('button', { name: 'Save vote' }).click();

    // Total and promotion are visible on the detail page.
    await expect(
      page.locator('dt', { hasText: /^Votes$/ }).locator('xpath=following-sibling::dd[1]'),
    ).toHaveText('2');
    await expect(page.locator('dd', { hasText: 'CONFIRMED' })).toBeVisible();
  });

  test('history records votes, status, and everconfirmed activity', async ({ page }) => {
    await loginAs(page, USER);
    await page.goto(`/bugs/${bugAId}`);
    await expect(page.getByRole('heading', { name: 'History', exact: true })).toBeVisible();
    const history = page.locator('table', { has: page.getByRole('columnheader', { name: 'Field' }) });
    await expect(history.getByRole('row', { name: /votes/ })).toBeVisible();
    await expect(history.getByRole('row', { name: /status.*UNCONFIRMED.*CONFIRMED/ })).toBeVisible();
    await expect(history.getByRole('row', { name: /everconfirmed/ })).toBeVisible();
  });

  test('bug list shows a votes column and sorts by votes descending', async ({ page }) => {
    await loginAs(page, USER);
    await page.goto('/bugs');
    await expect(page.getByRole('columnheader', { name: 'Votes', exact: true })).toBeVisible();
    // Both journey bugs appear with their vote totals (2 and 0 so far).
    await expect(
      page.getByRole('row', { name: new RegExp(SUMMARY_A) }).getByRole('cell', { name: '2', exact: true }),
    ).toBeVisible();

    // Sorting by votes desc puts the 2-vote bug first.
    await page.getByRole('link', { name: 'Votes', exact: true }).click();
    const rows = page.getByRole('row');
    await expect(rows.filter({ has: page.getByRole('cell', { name: '2', exact: true }) }).first()).toBeVisible();
    const firstBodyRow = page.locator('table tbody tr').first();
    await expect(firstBodyRow).toContainText(SUMMARY_A);
    await expect(firstBodyRow).toContainText(/2/);
  });

  test('budget is enforced across bugs in the product', async ({ page }) => {
    await loginAs(page, USER);
    await page.goto('/bugs/new');
    await page.getByLabel('Product').selectOption({ label: 'TestProduct' });
    await page.getByLabel('Component').selectOption({ label: 'TestComponent' });
    await page.getByLabel('Version').selectOption({ label: 'unspecified' });
    await page.getByLabel('Summary').fill(SUMMARY_B);
    await page.getByLabel('Description').fill('Voting journey bug B');
    await page.getByRole('button', { name: 'Create bug' }).click();

    await expect(page).toHaveURL(/\/bugs\/\d+$/);
    bugBId = Number(page.url().match(/\/bugs\/(\d+)$/)![1]);

    // 2 already spent of 3; asking for 2 more exceeds the budget.
    await page.getByLabel('Vote count').fill('2');
    await page.getByRole('button', { name: 'Save vote' }).click();
    await expect(page.getByText('vote budget exceeded')).toBeVisible();

    // One more vote fits and is reflected in the total.
    await page.getByLabel('Vote count').fill('1');
    await page.getByRole('button', { name: 'Save vote' }).click();
    await expect(
      page.locator('dt', { hasText: /^Votes$/ }).locator('xpath=following-sibling::dd[1]'),
    ).toHaveText('1');
  });

  test('user clears their own vote and the total drops to zero', async ({ page }) => {
    await loginAs(page, USER);
    await page.goto(`/bugs/${bugAId}`);
    await page.getByRole('button', { name: 'Remove my vote' }).click();

    await expect(
      page.locator('dt', { hasText: /^Votes$/ }).locator('xpath=following-sibling::dd[1]'),
    ).toHaveText('0');
    // Removal writes another votes activity row.
    const history = page.locator('table', { has: page.getByRole('columnheader', { name: 'Field' }) });
    await expect(history.getByRole('row', { name: /votes/ })).toHaveCount(2);
  });
});

test('remove vote redirects with the API error when the bug disappears', async ({ page, playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  expect((await api.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok()).toBeTruthy();
  const created = await api.post('/rest/bug', {
    data: { summary: 'Removed before vote deletion', productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
  });
  expect(created.status()).toBe(201);
  const bugId = (await created.json()).id as number;
  await api.dispose();

  await loginAs(page, USER);
  await page.goto(`/bugs/${bugId}`);
  const db = await createConnection({
    host: '127.0.0.1',
    port: Number(process.env.E2E_DB_PORT),
    user: 'root',
    database: 'bugzilla_test',
  });
  try {
    await db.query('DELETE FROM Bug WHERE id = ?', [bugId]);
  } finally {
    await db.end();
  }

  await page.getByRole('button', { name: 'Remove my vote' }).click();
  await expect(page).toHaveURL(new RegExp(`/bugs/${bugId}\\?error=bug%20not%20found`));
});

test('bug list ignores unsupported sort and its direction parameter', async ({ page, playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  expect((await api.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok()).toBeTruthy();
  for (const suffix of ['one', 'two']) {
    const created = await api.post('/rest/bug', {
      data: { summary: `Invalid sort ${suffix}`, productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
    });
    expect(created.status()).toBe(201);
  }
  await api.dispose();

  await loginAs(page, USER);
  await page.goto('/bugs?limit=1&sort=not-a-column&dir=desc');

  await expect(page.getByRole('heading', { name: 'Bugs', exact: true })).toBeVisible();
  await expect(page.locator('.error')).toHaveCount(0);
  await expect(page.getByRole('columnheader', { name: 'Votes', exact: true })).toBeVisible();
  const href = await page.getByRole('link', { name: 'Next', exact: true }).getAttribute('href');
  const params = new URL(href!, 'http://localhost').searchParams;
  expect(params.has('sort')).toBe(false);
  expect(params.has('dir')).toBe(false);
});

test('bug list pagination preserves valid votes sorting', async ({ page, playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  expect((await api.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok()).toBeTruthy();
  for (const suffix of ['one', 'two']) {
    const created = await api.post('/rest/bug', {
      data: { summary: `Sorted pagination ${suffix}`, productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
    });
    expect(created.status()).toBe(201);
  }
  await api.dispose();

  await loginAs(page, USER);
  await page.goto('/bugs?limit=1&offset=0&sort=votes&dir=desc');
  const href = await page.getByRole('link', { name: 'Next', exact: true }).getAttribute('href');
  const params = new URL(href!, 'http://localhost').searchParams;
  expect(params.get('limit')).toBe('1');
  expect(params.get('offset')).toBe('1');
  expect(params.get('sort')).toBe('votes');
  expect(params.get('dir')).toBe('desc');
});

test('votes sorting resets the offset and preserves search and page size', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/bugs?limit=1&offset=1&q=Voting&sort=votes&dir=desc');
  await page.getByRole('link', { name: 'Votes', exact: true }).click();
  await expect(page).toHaveURL(/dir=asc/);

  const params = new URL(page.url()).searchParams;
  expect(params.get('sort')).toBe('votes');
  expect(params.get('dir')).toBe('asc');
  expect(params.get('q')).toBe('Voting');
  expect(params.get('limit')).toBe('1');
  expect(params.has('offset')).toBe(false);
});

test('users can still remove an existing vote after voting is disabled', async ({ page, playwright }) => {
  const admin = await playwright.request.newContext({ baseURL: API });
  expect((await admin.post('/auth/login', { data: { email: ADMIN, password: PASSWORD } })).ok()).toBeTruthy();
  const products = await admin.get('/rest/product');
  const product = (await products.json()).data.find((p: { id: number }) => p.id === 1);
  const originalPolicy = { votesPerUser: product.votesPerUser, votesToConfirm: product.votesToConfirm };

  let bugId: number;
  try {
    expect((await admin.put('/rest/product/1', {
      data: { ...originalPolicy, votesPerUser: 3 },
    })).ok()).toBeTruthy();
    const user = await playwright.request.newContext({ baseURL: API });
    expect((await user.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok()).toBeTruthy();
    const created = await user.post('/rest/bug', {
      data: { summary: 'Remove vote after disabling', productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
    });
    expect(created.status()).toBe(201);
    bugId = (await created.json()).id as number;
    expect((await user.post(`/rest/bug/${bugId}/vote`, { data: { count: 1 } })).status()).toBe(201);
    await user.dispose();

    expect((await admin.put('/rest/product/1', {
      data: { ...originalPolicy, votesPerUser: 0 },
    })).ok()).toBeTruthy();
    await loginAs(page, USER);
    await page.goto(`/bugs/${bugId}`);
    await expect(page.getByText('Voting is disabled for this product.', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Vote count')).toHaveCount(0);
    await page.getByRole('button', { name: 'Remove my vote' }).click();
    await expect(page.locator('dt', { hasText: /^Votes$/ }).locator('xpath=following-sibling::dd[1]')).toHaveText('0');
  } finally {
    await admin.put('/rest/product/1', { data: originalPolicy });
    await admin.dispose();
  }
});

test('bug detail explains that voting is disabled when the product budget is zero', async ({ page, playwright }) => {
  const admin = await playwright.request.newContext({ baseURL: API });
  expect((await admin.post('/auth/login', { data: { email: ADMIN, password: PASSWORD } })).ok()).toBeTruthy();
  const products = await admin.get('/rest/product');
  const product = (await products.json()).data.find((p: { id: number }) => p.id === 1);
  const originalPolicy = { votesPerUser: product.votesPerUser, votesToConfirm: product.votesToConfirm };

  try {
    expect((await admin.put('/rest/product/1', {
      data: { ...originalPolicy, votesPerUser: 0 },
    })).ok()).toBeTruthy();
    const user = await playwright.request.newContext({ baseURL: API });
    expect((await user.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok()).toBeTruthy();
    const created = await user.post('/rest/bug', {
      data: { summary: 'Voting disabled detail', productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
    });
    expect(created.status()).toBe(201);
    const bugId = (await created.json()).id as number;
    await user.dispose();

    await loginAs(page, USER);
    await page.goto(`/bugs/${bugId}`);
    await expect(page.getByText('Voting is disabled for this product.', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Vote count')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Save vote' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Remove my vote' })).toHaveCount(0);
  } finally {
    await admin.put('/rest/product/1', { data: originalPolicy });
    await admin.dispose();
  }
});

// ---------------------------------------------------------------------------
// M5 review follow-up (item 7): defensive tri-state vote UI. The bug detail
// page must degrade gracefully when it cannot determine the product's vote
// policy or the viewer's vote state, instead of defaulting to the cast form.
// ---------------------------------------------------------------------------

test('bug detail shows a voting-unavailable message when the product list fails to load', async ({ page, playwright }) => {
  const user = await playwright.request.newContext({ baseURL: API });
  expect((await user.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok()).toBeTruthy();
  const created = await user.post('/rest/bug', {
    data: { summary: 'Voting unavailable fallback', productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
  });
  expect(created.status()).toBe(201);
  const bugId = (await created.json()).id as number;
  await user.dispose();

  await page.route('**/rest/product', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: [], total: 0, limit: 50, offset: 0 }),
    });
  });
  await loginAs(page, USER);
  await page.goto(`/bugs/${bugId}`);

  await expect(page.getByText('Voting is unavailable for this product.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save vote' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Remove my vote' })).toHaveCount(0);
});

test('bug detail renders the vote form without a prefill when the vote endpoint fails', async ({ page, playwright }) => {
  const user = await playwright.request.newContext({ baseURL: API });
  expect((await user.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok()).toBeTruthy();
  const created = await user.post('/rest/bug', {
    data: { summary: 'Vote endpoint failure fallback', productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
  });
  expect(created.status()).toBe(201);
  const bugId = (await created.json()).id as number;
  await user.dispose();

  await page.route('**/rest/bug/*/vote', async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: true, code: 500, message: 'vote state unavailable' }),
    });
  });
  await loginAs(page, USER);
  await page.goto(`/bugs/${bugId}`);

  await expect(page.getByRole('button', { name: 'Save vote' })).toBeVisible();
  await expect(page.getByLabel('Vote count')).toHaveValue('');
  // Remove stays available even though the vote state is unknown: removal is
  // idempotent server-side, so offering it is always safe.
  await expect(page.getByRole('button', { name: 'Remove my vote' })).toBeVisible();
});
