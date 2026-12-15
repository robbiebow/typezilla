import { expect, test } from '@playwright/test';

test('renders the documentation index', async ({ page }) => {
  await page.goto('/docs');
  await expect(page.getByRole('heading', { name: 'Typezilla documentation' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Documentation' })).toBeVisible();
});

test('renders a deep page', async ({ page }) => {
  await page.goto('/docs/get-started/overview');
  await expect(page.getByRole('heading', { name: 'Concept overview' })).toBeVisible();
  await expect(page.getByText(/organizes work around four concepts/)).toBeVisible();
});

test('clicking a rewritten index link navigates to the target docs page', async ({ page }) => {
  await page.goto('/docs');
  await page.getByRole('link', { name: 'Concept overview' }).click();
  await expect(page).toHaveURL(/\/docs\/get-started\/overview$/);
  await expect(page.getByRole('heading', { name: 'Concept overview' })).toBeVisible();
});

test('site nav Documentation link points to /docs and navigates there (signed out)', async ({
  page,
}) => {
  await page.goto('/login');
  const link = page.getByRole('link', { name: 'Documentation' }).first();
  await expect(link).toHaveAttribute('href', '/docs');
  await link.click();
  await expect(page).toHaveURL(/\/docs$/);
  await expect(page.getByRole('heading', { name: 'Typezilla documentation' })).toBeVisible();
});

test('unknown slug returns 404', async ({ page }) => {
  const res = await page.goto('/docs/does-not-exist');
  expect(res?.status()).toBe(404);
});
