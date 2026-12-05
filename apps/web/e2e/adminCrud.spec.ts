import { expect, test } from '@playwright/test';
import { ADMIN, loginAs, USER } from './helpers';

/**
 * M2 task 26 e2e (RED first): admin CRUD journeys.
 *
 * Required selectors (implemented by task 35 in `W/src/app/admin/{classifications,products}`):
 * - /admin/classifications: a "Name" input, a "Create classification" button,
 *   a table listing classifications with their names and product counts.
 * - /admin/products: per-product row link "Edit" to /admin/products/<id>.
 * - /admin/products/<id> (product edit page):
 *   - "Component name", "Default assignee", "Default QA contact" and "CC list"
 *     inputs plus a "Create component" button; a components table with a
 *     "Default QA contact" column;
 *   - a "Classification" select plus "Save settings" button;
 *   - an "Allows unconfirmed" checkbox, a "Default milestone" select, a
 *     "Milestone name" input with a "Create milestone" button, and versions and
 *     milestones tables.
 * The journey uses the seeded TestProduct.
 */

test.describe
  .serial('admin CRUD journey', () => {
    test('admin creates a classification and sees it listed', async ({ page }) => {
      await loginAs(page, ADMIN);
      await page.goto('/admin/classifications');
      await page.getByLabel('Name').fill('E2E Classification');
      await page.getByRole('button', { name: 'Create classification' }).click();
      await expect(page.getByRole('cell', { name: 'E2E Classification' })).toBeVisible();
    });

    test('admin adds a component with default assignee, QA contact and CC list', async ({
      page,
    }) => {
      await loginAs(page, ADMIN);
      await page.goto('/admin/products');
      await page
        .getByRole('row', { name: /TestProduct/ })
        .getByRole('link', { name: 'Edit' })
        .click();
      await expect(page).toHaveURL(/\/admin\/products\/\d+$/);

      await page.getByLabel('Component name').fill('E2E Component');
      await page.getByLabel('Default assignee').fill('assignee@example.com');
      await page.getByLabel('Default QA contact').fill('qa@example.com');
      await page.getByLabel('CC list').fill('watcher@example.com');
      await page.getByRole('button', { name: 'Create component' }).click();

      const row = page.getByRole('row', { name: /E2E Component/ });
      await expect(row).toBeVisible();
      await expect(row).toContainText('qa@example.com');
      await expect(row).toContainText('watcher@example.com');
    });

    test('admin edits product settings: allows-unconfirmed and default milestone', async ({
      page,
    }) => {
      await loginAs(page, ADMIN);
      await page.goto('/admin/products');
      await page
        .getByRole('row', { name: /TestProduct/ })
        .getByRole('link', { name: 'Edit' })
        .click();

      await page.getByLabel('Milestone name').fill('E2E Milestone');
      await page.getByRole('button', { name: 'Create milestone' }).click();
      await expect(page.getByRole('row', { name: /E2E Milestone/ })).toBeVisible();

      await page.getByLabel('Allows unconfirmed').check();
      await page.getByLabel('Default milestone').selectOption({ label: 'E2E Milestone' });
      await page.getByRole('button', { name: 'Save settings' }).click();

      // Persisted after the round trip.
      await expect(page.getByLabel('Allows unconfirmed')).toBeChecked();
      await expect(page.getByLabel('Default milestone')).toHaveValue(/.+/);
    });

    test('admin moves the product to another classification and dependent values remain', async ({
      page,
    }) => {
      await loginAs(page, ADMIN);
      await page.goto('/admin/products');
      const row = page.getByRole('row', { name: /TestProduct/ });
      await expect(row).toBeVisible();

      await row.getByRole('link', { name: 'Edit' }).click();

      // The product edit page shows the current dependent values before the move.
      await expect(page.getByRole('row', { name: /TestComponent/ })).toBeVisible();
      await expect(page.getByRole('row', { name: /unspecified/ })).toBeVisible();

      await page.getByLabel('Classification').selectOption({ label: 'E2E Classification' });
      await page.getByRole('button', { name: 'Save settings' }).click();

      // Components and versions survive the move.
      await expect(page.getByRole('row', { name: /TestComponent/ })).toBeVisible();
      await expect(page.getByRole('row', { name: /unspecified/ })).toBeVisible();

      // The classifications page lists the product under its new classification.
      await page.goto('/admin/classifications');
      const targetRow = page.getByRole('row', { name: /E2E Classification/ });
      await expect(targetRow).toBeVisible();
      await expect(targetRow).toContainText('TestProduct');
    });

    test('non-admin sees a Forbidden message on /admin/classifications', async ({ page }) => {
      await loginAs(page, USER);
      await page.goto('/admin/classifications');
      await expect(page.getByText('Forbidden')).toBeVisible();
    });
  });
