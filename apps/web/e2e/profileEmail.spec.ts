import { expect, test } from '@playwright/test';
import { loginAs, USER } from './helpers';

/**
 * M5 profile email page: role × event bugmail matrix plus the delivery
 * settings (email format, timezone, bugmail delivery).
 *
 * The matrix shows the EFFECTIVE state — explicit cells, then legacy named
 * opt-outs, then the 5.2 defaults (the legacy path is covered at the API
 * level in the server integration suite) — and saving persists every cell,
 * not only the ones changed. The assertions use cells no other e2e spec
 * touches, so they hold regardless of spec order.
 */
test('profile email page manages the bugmail matrix and delivery settings', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/profile/email');
  await expect(page.getByRole('heading', { name: 'Email settings' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Bugmail matrix' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Global options' })).toBeVisible();

  // Role column headers.
  for (const role of ['Assignee', 'QA contact', 'Reporter', 'CCed']) {
    await expect(page.getByRole('columnheader', { name: role })).toBeVisible();
  }

  // 5.2 defaults as effective state: attachments on for assignees, CC-field
  // changes on for the reporter only, changed-by-me off, global flag cell on.
  await expect(page.locator('input[name="email-0-3"]')).toBeChecked();
  await expect(page.locator('input[name="email-2-8"]')).toBeChecked();
  await expect(page.locator('input[name="email-3-8"]')).not.toBeChecked();
  await expect(page.locator('input[name="email-0-51"]')).not.toBeChecked();
  await expect(page.locator('input[name="email-100-100"]')).toBeChecked();

  // Save the matrix: opt out of a default-on cell and into a default-off one.
  await page.locator('input[name="email-0-3"]').uncheck();
  await page.locator('input[name="email-3-8"]').check();
  await page.getByRole('button', { name: 'Save bugmail matrix' }).click();
  await expect(page.getByRole('status')).toContainText('Email settings saved.');

  await page.reload();
  await expect(page.locator('input[name="email-0-3"]')).not.toBeChecked();
  await expect(page.locator('input[name="email-3-8"]')).toBeChecked();
  // An untouched default-on cell stays on.
  await expect(page.locator('input[name="email-1-3"]')).toBeChecked();

  // Delivery settings persist through the user preferences API.
  await page.getByLabel('Email format', { exact: true }).selectOption('text_only');
  await page.getByLabel('Timezone', { exact: true }).selectOption('UTC');
  await page.getByLabel('Bugmail delivery', { exact: true }).selectOption('digest');
  await page.getByRole('button', { name: 'Save email settings' }).click();
  await expect(page.getByRole('status')).toContainText('Email settings saved.');

  await page.reload();
  await expect(page.getByLabel('Email format', { exact: true })).toHaveValue('text_only');
  await expect(page.getByLabel('Timezone', { exact: true })).toHaveValue('UTC');
  await expect(page.getByLabel('Bugmail delivery', { exact: true })).toHaveValue('digest');
});
