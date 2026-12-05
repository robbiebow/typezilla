import { expect, test } from '@playwright/test';
import { loginAs, USER } from './helpers';

test('profile shows account and toggles a notification preference', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/profile');
  await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();
  await expect(page.getByRole('paragraph').filter({ hasText: USER })).toBeVisible();
  for (const event of ['COMMENT', 'FIELD_CHANGE', 'ATTACHMENT', 'FLAG', 'WHINE']) {
    await expect(page.getByRole('row', { name: new RegExp(`^${event}\\b`) })).toBeVisible();
  }
  const row = page.getByRole('row', { name: /^COMMENT\b/ });
  await row.getByRole('button', { name: 'Disable' }).click();
  await expect(
    page.getByRole('row', { name: /^COMMENT\b/ }).getByRole('button', { name: 'Enable' }),
  ).toBeVisible();
});
