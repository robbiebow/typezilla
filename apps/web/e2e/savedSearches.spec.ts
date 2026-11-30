import { expect, test } from '@playwright/test';
import { API, loginAs, USER } from './helpers';

test('create, run and delete a saved search', async ({ page }) => {
  await loginAs(page, USER);
  // A bug the quicksearch query 'test' can actually match, so the run step
  // below is verified by a result row (the seeded DB has no bugs).
  const fixture = await page.request.post(`${API}/rest/bug`, {
    data: {
      summary: 'saved search run fixture test bug',
      productId: 1,
      componentId: 1,
      versionId: 1,
      reporterEmail: USER,
    },
  });
  expect(fixture.status()).toBe(201);
  await page.goto('/saved-searches');
  await expect(page.getByRole('heading', { name: 'Saved searches' })).toBeVisible();
  await page.getByLabel('Name').fill('My first search');
  await page.getByLabel('Quick search query').fill('test');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('link', { name: 'My first search' })).toBeVisible();
  await page.getByRole('link', { name: 'Run' }).click();
  await expect(page).toHaveURL(/\/saved-searches\/\d+\/run$/);
  await expect(page.getByRole('cell', { name: 'saved search run fixture test bug' })).toBeVisible();
  await page.goBack();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('link', { name: 'My first search' })).toHaveCount(0);
});
