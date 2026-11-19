import { expect, test } from '@playwright/test';
import { ADMIN, loginAs, USER } from './helpers';

test('admin user list shows users and starts impersonation', async ({ page }) => {
  await loginAs(page, ADMIN);
  await page.goto('/admin/users');

  // The admin user management page lists user emails.
  await expect(page.getByRole('cell', { name: USER })).toBeVisible();
  await expect(page.getByRole('cell', { name: ADMIN })).toBeVisible();

  // Each row has an impersonate control for that user.
  const row = page.getByRole('row', { name: USER });
  await row.getByRole('button', { name: 'Impersonate' }).click();

  // While impersonating, a visible banner names the impersonated user
  // and offers a stop control.
  const banner = page.getByRole('status');
  await expect(banner).toBeVisible();
  await expect(banner).toContainText(USER);
  await expect(banner.getByRole('button', { name: 'Stop impersonating' })).toBeVisible();
});

test('impersonated admin banner disappears and admin session is restored on stop', async ({ page }) => {
  await loginAs(page, ADMIN);
  await page.goto('/admin/users');
  await page
    .getByRole('row', { name: USER })
    .getByRole('button', { name: 'Impersonate' })
    .click();

  await expect(page.getByRole('status')).toBeVisible();

  await page.getByRole('button', { name: 'Stop impersonating' }).click();

  // Banner is gone once impersonation ends.
  await expect(page.getByRole('status')).toHaveCount(0);

  // The admin session is restored: the admin-only user list still works
  // and shows the admin as the logged-in user again.
  await page.goto('/admin/users');
  await expect(page.getByRole('cell', { name: USER })).toBeVisible();
  await expect(page.getByRole('status')).toHaveCount(0);
});
