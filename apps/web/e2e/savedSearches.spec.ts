import { expect, test } from '@playwright/test';
import { loginAs, USER } from './helpers';

test('create, run and delete a saved search', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/saved-searches');
  await expect(page.getByRole('heading', { name: 'Saved searches' })).toBeVisible();
  await page.getByLabel('Name').fill('My first search');
  await page.getByLabel('Quick search query').fill('test');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('link', { name: 'My first search' })).toBeVisible();
  await page.getByRole('link', { name: 'Run' }).click();
  await expect(page).toHaveURL(/\/saved-searches\/\d+\/run$/);
  await page.goBack();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('link', { name: 'My first search' })).toHaveCount(0);
});
