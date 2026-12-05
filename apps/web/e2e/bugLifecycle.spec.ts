import { expect, test } from '@playwright/test';
import { loginAs, USER } from './helpers';

test('create a bug, see comment 1, add a comment', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/bugs/new');
  await page.getByLabel('Product').selectOption({ label: 'TestProduct' });
  await page.getByLabel('Component').selectOption({ label: 'TestComponent' });
  await page.getByLabel('Version').selectOption({ label: 'unspecified' });
  await page.getByLabel('Summary').fill('Lifecycle bug');
  await page.getByLabel('Description').fill('First comment body');
  await page.getByRole('button', { name: 'Create bug' }).click();

  await expect(page).toHaveURL(/\/bugs\/\d+$/);
  await expect(page.getByText('Lifecycle bug')).toBeVisible();
  await expect(page.locator('pre', { hasText: 'First comment body' }).first()).toBeVisible();

  // Use the add-comment form specifically; the page also has per-comment edit textareas.
  await page
    .getByRole('button', { name: 'Add comment' })
    .locator('..')
    .getByRole('textbox')
    .fill('A follow-up comment');
  await page.getByRole('button', { name: 'Add comment' }).click();
  // Comment text is displayed in <pre> elements; also appears in edit textareas, so scope to <pre>.
  await expect(page.locator('pre', { hasText: 'A follow-up comment' }).first()).toBeVisible();
});
