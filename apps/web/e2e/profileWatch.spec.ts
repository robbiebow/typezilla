import { expect, test } from '@playwright/test';
import { loginAs, USER } from './helpers';

test('add and remove a component watch', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/profile/watch');
  await expect(page.getByRole('heading', { name: 'Component watches' })).toBeVisible();
  await expect(page.getByText('Not watching any components.')).toBeVisible();

  await page.getByLabel('Component').selectOption({ label: 'TestProduct / TestComponent' });
  await page.getByRole('button', { name: 'Watch component' }).click();

  const row = page.getByRole('row', { name: /TestProduct \/ TestComponent/ });
  await expect(row).toBeVisible();
  await expect(page.getByText('Not watching any components.')).not.toBeVisible();

  await row.getByRole('button', { name: 'Unwatch' }).click();
  await expect(page.getByText('Not watching any components.')).toBeVisible();
});
