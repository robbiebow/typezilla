import { expect, test } from '@playwright/test';
import { ADMIN, loginAs, PASSWORD, USER } from './helpers';

test.describe
  .serial('M3 custom fields journey', () => {
    let bugId: number;

    test.beforeAll(async ({ playwright }) => {
      // Admin defines a product-scoped select field cf_team (options A/B) and a required text field.
      // APIRequestContext has no newContext; the request factory does (see search.spec.ts).
      const api = await playwright.request.newContext({ baseURL: 'http://localhost:3001' });
      expect(
        (await api.post('/auth/login', { data: { email: ADMIN, password: PASSWORD } })).ok(),
      ).toBeTruthy();
      // Scoped to product 1 (TestProduct).
      const team = await api.post('/rest/field/custom', {
        data: {
          name: 'cf_team',
          label: 'Team',
          type: 'SELECT',
          options: [{ value: 'A' }, { value: 'B' }],
          productIds: [1],
        },
      });
      expect([201, 409]).toContain(team.status());
      const note = await api.post('/rest/field/custom', {
        data: { name: 'cf_note', label: 'Note', type: 'TEXT', isRequired: true, productIds: [1] },
      });
      expect([201, 409]).toContain(note.status());
      const free = await api.post('/rest/field/custom', {
        data: { name: 'cf_free', label: 'Free', type: 'TEXT', productIds: [1] },
      });
      expect([201, 409]).toContain(free.status());
      const flag = await api.post('/rest/field/custom', {
        data: { name: 'cf_flag', label: 'Flag', type: 'BOOLEAN', productIds: [1] },
      });
      expect([201, 409]).toContain(flag.status());
      await api.dispose();
    });

    test.afterAll(async ({ playwright }) => {
      // The journey leaves its fields on the shared seeded product; an active required
      // cf_note would block bug creation in the later specs, so deactivate both here.
      const api = await playwright.request.newContext({ baseURL: 'http://localhost:3001' });
      expect(
        (await api.post('/auth/login', { data: { email: ADMIN, password: PASSWORD } })).ok(),
      ).toBeTruthy();
      const list = await api.get('/rest/field/custom');
      for (const f of (await list.json()).data as { id: number }[]) {
        await api.put(`/rest/field/custom/${f.id}`, { data: { isActive: false } });
      }
      await api.dispose();
    });

    test('the form shows both fields for the scoped product and files the bug with values', async ({
      page,
    }) => {
      await loginAs(page, USER);
      await page.goto('/bugs/new');
      await page.getByLabel('Product').selectOption({ label: 'TestProduct' });
      await page.getByLabel('Component').selectOption({ label: 'TestComponent' });
      await page.getByLabel('Version').selectOption({ label: 'unspecified' });
      await page.getByLabel('Summary').fill('Custom fields bug');
      await page.getByLabel('Description').fill('Journey');
      await expect(page.getByLabel('Note')).toBeVisible();
      await page.getByLabel('Note').fill('first note');
      await page.getByLabel('Free').fill('loose');
      await page.getByLabel('Flag').check();
      await page.getByLabel('Team').selectOption({ label: 'A' });
      await page.getByRole('button', { name: 'Create bug' }).click();

      await expect(page).toHaveURL(/\/bugs\/\d+$/);
      bugId = Number(page.url().match(/\/bugs\/(\d+)$/)![1]);
      await expect(page.locator('dd', { hasText: 'first note' })).toBeVisible();
      // `exact` is not a locator() option (it is silently ignored and hasText is a
      // case-insensitive substring); the anchored regex is the exact match intended.
      await expect(page.locator('dd', { hasText: /^A$/ })).toBeVisible();
    });

    test('the admin page lists both fields', async ({ page }) => {
      await loginAs(page, ADMIN);
      await page.goto('/admin/custom-fields');
      await expect(page.getByRole('cell', { name: 'cf_team' })).toBeVisible();
      await expect(page.getByRole('cell', { name: 'cf_note' })).toBeVisible();
    });

    test('editing the select records history', async ({ page }) => {
      await loginAs(page, USER);
      await page.goto(`/bugs/${bugId}`);
      await page.getByLabel('Team').selectOption({ label: 'B' });
      await page.getByRole('button', { name: 'Save changes' }).click();
      await expect(page.locator('dd', { hasText: /^B$/ })).toBeVisible();

      const history = page.locator('table', {
        has: page.getByRole('columnheader', { name: 'Field' }),
      });
      await expect(history.getByRole('row', { name: /cf_team/ })).toBeVisible();
    });

    test('searching by cf_team finds the bug', async ({ page }) => {
      await loginAs(page, USER);
      await page.goto('/search?chart=cf_team&operator=equals&value=B');
      await expect(page.getByText('Custom fields bug')).toBeVisible();
    });

    test('a deactivated option survives an unrelated edit', async ({ page, playwright }) => {
      // The admin deactivates option B while the bug stores B; an unrelated edit must save
      // and keep the value (the edit form round-trips it even though it is inactive).
      const api = await playwright.request.newContext({ baseURL: 'http://localhost:3001' });
      expect(
        (await api.post('/auth/login', { data: { email: ADMIN, password: PASSWORD } })).ok(),
      ).toBeTruthy();
      const fields = (await (await api.get('/rest/field/custom?includeInactive=1')).json())
        .data as {
        id: number;
        name: string;
        options: { id: number; value: string }[];
      }[];
      const team = fields.find((f) => f.name === 'cf_team')!;
      const optionB = team.options.find((o) => o.value === 'B')!;
      expect(
        (
          await api.put(`/rest/field/custom/${team.id}/option/${optionB.id}`, {
            data: { isActive: false },
          })
        ).ok(),
      ).toBeTruthy();
      await api.dispose();

      await loginAs(page, USER);
      await page.goto(`/bugs/${bugId}`);
      await page.getByLabel('Whiteboard').fill('kept');
      await page.getByRole('button', { name: 'Save changes' }).click();

      await expect(page.locator('dd', { hasText: /^B$/ })).toBeVisible();
      await expect(page.locator('dd', { hasText: /^kept$/ })).toBeVisible();
    });

    test('the edit form can clear a value and set a boolean false', async ({ page }) => {
      await loginAs(page, USER);
      await page.goto(`/bugs/${bugId}`);
      await page.getByLabel('Free').fill('');
      await page.getByLabel('Flag').uncheck();
      await page.getByRole('button', { name: 'Save changes' }).click();

      await expect(page.locator('dd', { hasText: 'loose' })).toHaveCount(0);
      await expect(page.locator('dd', { hasText: /^No$/ })).toBeVisible();
    });

    test('deactivating the field hides it from the form but keeps the value', async ({ page }) => {
      await loginAs(page, ADMIN);
      await page.goto('/admin/custom-fields');
      await page.getByRole('button', { name: 'Deactivate', exact: true }).first().click();
      await expect(page.getByText('cf_team').first()).toBeVisible();

      await loginAs(page, USER);
      await page.goto(`/bugs/${bugId}`);
      await expect(page.locator('dd', { hasText: /^B$/ })).toBeVisible();
      await expect(page.getByLabel('Team')).toHaveCount(0);
    });
  });
