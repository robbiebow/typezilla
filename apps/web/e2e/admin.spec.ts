import { expect, test } from '@playwright/test';
import { ADMIN, loginAs } from './helpers';

test('admin creates a product and sees it in the list', async ({ page }) => {
  await loginAs(page, ADMIN);
  await page.goto('/admin/products');
  await page.getByLabel('Name').fill('E2E Product');
  await page.getByRole('button', { name: 'Create product' }).click();
  await expect(page.getByRole('cell', { name: 'E2E Product' })).toBeVisible();
});
// The non-admin 403 gate on admin pages is covered once, in adminCrud.spec.ts.
