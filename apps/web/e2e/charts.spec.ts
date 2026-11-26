import { expect, test } from '@playwright/test';
import { ADMIN, API, loginAs, PASSWORD } from './helpers';

/**
 * M4 charts/weekly UI journeys. Series and immutable snapshots are arranged through
 * the public REST contract; the browser exercises assembly, subscription and the
 * weekly standard report rather than reaching into chart tables.
 */
const NEEDLE = 'm4 new chart journey sentinel';
const SERIES = 'E2E open chart series';
let expectedWeeklyRow: string;
test.beforeAll(async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  const login = await api.post('/auth/login', { data: { email: ADMIN, password: PASSWORD } });
  expect(login.ok()).toBeTruthy();
  for (const status of ['UNCONFIRMED', 'NEW']) {
    const bug = await api.post('/rest/bug', {
      data: { summary: NEEDLE, productId: 1, componentId: 1, versionId: 1, reporterEmail: ADMIN, status },
    });
    expect(bug.status()).toBe(201);
  }
  const series = await api.post('/rest/series', {
    data: {
      name: SERIES,
      category: 'E2E',
      subcategory: 'Status',
      quicksearch: NEEDLE,
      frequency: 1,
      public: true,
    },
  });
  expect(series.status()).toBe(201);
  expect((await series.json()).id).toEqual(expect.any(Number));
  const collected = await api.post('/rest/collectstats', { data: { date: '2026-01-07' } });
  expect(collected.status()).toBe(200);
  const weekly = await api.get('/rest/report/weekly?weeks=1&end=2026-01-07');
  expect(weekly.status()).toBe(200);
  const row = (await weekly.json()).data[0] as { weekEnding: string; open: number; resolved: number; total: number };
  expectedWeeklyRow = `${row.weekEnding} ${row.open} ${row.resolved} ${row.total}`;
  await api.dispose();
});

test('assembles a series chart and toggles a per-user subscription', async ({ page }) => {
  await loginAs(page, ADMIN);
  await page.goto('/charts');

  await expect(page.getByRole('heading', { name: 'Charts' })).toBeVisible();
  await page.getByLabel(SERIES).check();
  await page.getByRole('button', { name: 'Add to chart' }).click();

  await expect(page.getByRole('img', { name: SERIES })).toBeVisible();
  await expect(page.getByText('2026-01-07')).toBeVisible();
  await expect(page.getByText('2', { exact: true })).toBeVisible();

  const subscribe = page.getByRole('button', { name: 'Subscribe' });
  await subscribe.click();
  await expect(page.getByRole('button', { name: 'Unsubscribe' })).toBeVisible();
  await page.getByRole('button', { name: 'Unsubscribe' }).click();
  await expect(page.getByRole('button', { name: 'Subscribe' })).toBeVisible();
});

test('renders the weekly standard report from the collected series', async ({ page }) => {
  await loginAs(page, ADMIN);
  await page.goto('/reports/weekly?weeks=1&end=2026-01-07');

  await expect(page.getByRole('heading', { name: 'Weekly summary' })).toBeVisible();
  const row = page.getByRole('row', { name: expectedWeeklyRow });
  await expect(row).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Week ending' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Open' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Resolved' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Total' })).toBeVisible();
});
