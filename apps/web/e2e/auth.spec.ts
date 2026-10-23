import { expect, test } from '@playwright/test';
import { getActivationToken } from './db';
import { loginAs, PASSWORD } from './helpers';

test('register, activate, log in and log out', async ({ page }) => {
  const email = `new-${Date.now()}@example.com`;

  await page.goto('/register');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Register' }).click();
  await expect(page.getByText(/check email/i)).toBeVisible();

  const token = await getActivationToken(email);
  await page.goto(`/activate?token=${token}`);
  await expect(page).toHaveURL(/\/login/);

  await loginAs(page, email);

  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login$/);
});
