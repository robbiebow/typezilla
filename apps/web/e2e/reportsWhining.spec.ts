import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { API, loginAs, PASSWORD, USER } from './helpers';

/** Unique words so quicksearch matches only this journey's bug (see search.spec.ts). */
const NEEDLE = 'm4 whine journey sentinel';
const SEARCH_NAME = 'M4 whine journey search';

test.beforeAll(async ({ playwright }) => {
  // Fresh e2e DB: the seeded product, component and version all have id 1.
  // Idempotent on purpose: the runner re-runs this hook after a failed test
  // (worker restart), and a duplicate fixture bug would change the grouped
  // counts the report test asserts on.
  const api = await playwright.request.newContext({ baseURL: API });
  const login = await api.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  expect(login.ok()).toBeTruthy();
  const found = await api.get(
    `/rest/bug?quicksearch=${encodeURIComponent(NEEDLE)}&columns=id,summary`,
  );
  expect(found.ok()).toBeTruthy();
  const bugs = (await found.json()) as { data: { summary: string }[] };
  if (!bugs.data.some((b) => b.summary === NEEDLE)) {
    const bug = await api.post('/rest/bug', {
      data: { summary: NEEDLE, productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
    });
    expect(bug.status()).toBe(201);
  }
  // The whine form targets a saved search, so create one up front.
  const list = await api.get('/rest/saved-search');
  const { data } = (await list.json()) as { data: { id: number; name: string }[] };
  if (!data.some((s) => s.name === SEARCH_NAME)) {
    const saved = await api.post('/rest/saved-search', {
      data: {
        name: SEARCH_NAME,
        chart: [[{ field: 'summary', operator: 'contains', value: NEEDLE }]],
      },
    });
    expect(saved.status()).toBe(201);
  }
  await api.dispose();
});

test('export a CSV of the current search results', async ({ page }) => {
  await loginAs(page, USER);

  // The search page offers an export of the current results.
  await page.goto(`/search?chart=summary&operator=contains&value=${encodeURIComponent(NEEDLE)}`);
  await expect(page.getByRole('cell', { name: NEEDLE })).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Export CSV' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('bugs.csv');
  const csv = readFileSync(await download.path()!, 'utf8');
  expect(csv).toContain(NEEDLE);
});

test('view the grouped-count report and its CSS bars', async ({ page }) => {
  await loginAs(page, USER);

  // The reports page renders the grouped-count table and the CSS bars.
  await page.goto(`/reports?groupBy=status&quicksearch=${encodeURIComponent(NEEDLE)}`);
  await expect(page.getByRole('columnheader', { name: 'Value' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Count' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'UNCONFIRMED' })).toBeVisible();
  await expect(page.getByRole('cell', { name: '1', exact: true })).toBeVisible();
  const bar = page
    .locator('tr', { has: page.getByRole('cell', { name: 'UNCONFIRMED' }) })
    .locator('div[style*="width"]');
  await expect(bar).toBeVisible();
});

test('schedule a whine on a saved search and see it listed', async ({ page }) => {
  await loginAs(page, USER);

  // The whines page schedules a whine on the saved search and lists it.
  await page.goto('/whines');
  await expect(page.getByRole('heading', { name: 'Whines' })).toBeVisible();
  await page.getByLabel('Saved search').selectOption({ label: SEARCH_NAME });
  await page.getByLabel('Recipients').fill(`${USER}, admin@example.com`);
  await page.getByLabel('Cadence').selectOption('weekly');
  await page.getByLabel('Day of week').selectOption({ label: 'Monday' });
  await page.getByLabel('Hour (UTC)').fill('9');
  await page.getByRole('button', { name: 'Create' }).click();
  const row = page.getByRole('row', { name: new RegExp(SEARCH_NAME) });
  await expect(row).toBeVisible();
  await expect(row.getByText(USER)).toBeVisible();
});

test.afterAll(async ({ playwright }) => {
  // Clean up: this journey's saved search (and, by cascade, its whine) must not
  // leak into other specs — savedSearches.spec.ts asserts on a single Run link.
  const api = await playwright.request.newContext({ baseURL: API });
  const login = await api.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  expect(login.ok()).toBeTruthy();
  const list = await api.get('/rest/saved-search');
  const { data } = (await list.json()) as { data: { id: number; name: string }[] };
  const mine = data.filter((s) => s.name === SEARCH_NAME);
  for (const s of mine) await api.delete(`/rest/saved-search/${s.id}`);
  await api.dispose();
});
