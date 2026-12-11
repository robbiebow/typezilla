import { expect, test } from '@playwright/test';
import { API, loginAs, PASSWORD, USER } from './helpers';

const TOTAL = 5;

test.beforeAll(async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  const login = await api.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  expect(login.ok()).toBeTruthy();
  // Fresh e2e DB: the seeded product, component and version all have id 1.
  for (let i = 1; i <= TOTAL; i++) {
    const summary = i === 3 ? 'zebracrossing needle' : `Pagination filler ${i}`;
    const res = await api.post('/rest/bug', {
      data: { summary, productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
    });
    expect(res.status()).toBe(201);
  }
  await api.dispose();
});

test('quicksearch shows only the matching bug', async ({ page }) => {
  await loginAs(page, USER);
  const quickSearch = page.locator('main').getByRole('searchbox');
  await quickSearch.fill('zebracrossing');
  await quickSearch.press('Enter');
  await expect(page).toHaveURL(/q=zebracrossing/);
  await expect(page.getByRole('cell', { name: 'zebracrossing needle' })).toBeVisible();
  await expect(page.getByText('Pagination filler')).toHaveCount(0);
});

test('pagination page 2 shows the next rows', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/bugs?limit=2&offset=0');
  await expect(page.getByRole('row')).toHaveCount(3); // header + 2
  await page.getByRole('link', { name: 'Next' }).click();
  await expect(page).toHaveURL(/offset=2/);
  await expect(page.getByRole('cell', { name: /^[345]$/ })).toHaveCount(2);
  await expect(page.getByRole('cell', { name: /^[12]$/ })).toHaveCount(0);
});
