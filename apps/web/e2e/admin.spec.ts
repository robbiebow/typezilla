import { expect, test } from '@playwright/test';
import { ADMIN, loginAs, USER } from './helpers';

test('admin creates a product and sees it in the list', async ({ page }) => {
  await loginAs(page, ADMIN);
  await page.goto('/admin/products');
  await page.getByLabel('Name').fill('E2E Product');
  await page.getByRole('button', { name: 'Create product' }).click();
  await expect(page.getByRole('cell', { name: 'E2E Product' })).toBeVisible();
});

test('non-admin sees a 403 message when creating a product', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/admin/products');
  await page.getByLabel('Name').fill('Nope Product');
  await page.getByRole('button', { name: 'Create product' }).click();
  await expect(page.getByText('Forbidden')).toBeVisible();
});
