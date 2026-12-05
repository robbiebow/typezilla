import { expect, test, type APIRequestContext } from '@playwright/test';
import { API, loginAs, PASSWORD, USER } from './helpers';

async function apiLogin(playwright: {
  request: { newContext(o: object): Promise<APIRequestContext> };
}) {
  const api = await playwright.request.newContext({ baseURL: API });
  expect(
    (await api.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok(),
  ).toBeTruthy();
  return api;
}

async function createBug(api: APIRequestContext, summary: string): Promise<number> {
  const res = await api.post('/rest/bug', {
    data: { summary, productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
  });
  expect(res.status()).toBe(201);
  return (await res.json()).id;
}

test('add a dependency from the bug detail page', async ({ page, playwright }) => {
  const api = await apiLogin(playwright);
  const bug = await createBug(api, 'Dependent bug');
  const blocker = await createBug(api, 'Blocker bug');
  await api.dispose();
  await loginAs(page, USER);
  await page.goto(`/bugs/${bug}`);
  await expect(page.getByRole('heading', { name: 'Dependencies' })).toBeVisible();
  await page.getByLabel('Blocker bug ID').fill(String(blocker));
  await page.getByRole('button', { name: 'Add', exact: true }).first().click();
  await expect(page.locator('dd', { hasText: String(blocker) })).toBeVisible();
  await expect(page.getByText(`Bug ${blocker}`)).toBeVisible();
});

test('add a CC from the bug detail page', async ({ page, playwright }) => {
  const api = await apiLogin(playwright);
  const bug = await createBug(api, 'CC bug');
  await api.dispose();
  await loginAs(page, USER);
  await page.goto(`/bugs/${bug}`);
  await expect(page.getByRole('heading', { name: 'CC', exact: true })).toBeVisible();
  await page.getByLabel('Add CC').fill('watcher@example.com');
  await page.getByLabel('Add CC').press('Enter');
  await expect(page.getByRole('listitem').filter({ hasText: 'watcher@example.com' })).toBeVisible();
});

test('history shows a row after an update', async ({ page, playwright }) => {
  const api = await apiLogin(playwright);
  const bug = await createBug(api, 'History bug');
  const put = await api.put(`/rest/bug/${bug}`, { data: { summary: 'History bug renamed' } });
  expect(put.ok()).toBeTruthy();
  await api.dispose();
  await loginAs(page, USER);
  await page.goto(`/bugs/${bug}`);
  await expect(page.getByRole('heading', { name: 'History', exact: true })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'History bug renamed' })).toBeVisible();
});
