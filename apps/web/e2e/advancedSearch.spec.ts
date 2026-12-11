import { expect, test } from '@playwright/test';

import { API, loginAs, PASSWORD, USER } from './helpers';

let alphaId: number;
let betaId: number;
let resolvedId: number;
let savedSearchId: number | undefined;

test.beforeAll(async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  const login = await api.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  expect(login.ok()).toBeTruthy();
  const create = async (summary: string, status = 'NEW') => {
    const res = await api.post('/rest/bug', {
      data: {
        summary,
        status,
        resolution: status === 'RESOLVED' ? 'FIXED' : undefined,
        productId: 1,
        componentId: 1,
        versionId: 1,
        reporterEmail: USER,
      },
    });
    expect(res.status()).toBe(201);
    return (await res.json()).id as number;
  };
  alphaId = await create('Advanced alpha needle');
  betaId = await create('Advanced beta needle');
  await create('Advanced unrelated');
  resolvedId = await create('Specific resolved', 'RESOLVED');
  const comment = await api.post(`/rest/bug/${resolvedId}/comment`, {
    data: { text: 'particular comment vocabulary' },
  });
  expect(comment.status()).toBe(201);
  await api.dispose();
});

test.afterAll(async ({ playwright }) => {
  if (savedSearchId === undefined) return;
  const api = await playwright.request.newContext({ baseURL: API });
  await api.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  await api.delete(`/rest/saved-search/${savedSearchId}`);
  await api.dispose();
});

test.beforeEach(async ({ page }) => {
  await loginAs(page, USER);
});

test('advanced page exposes quicksearch, custom charts, history and saved-search controls', async ({
  page,
}) => {
  await page.goto('/search');

  await expect(page.getByRole('heading', { name: 'Advanced search' })).toBeVisible();
  await expect(page.locator('main').getByLabel('Quick search')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add OR condition' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Add AND group' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'History' })).toBeVisible();
  await expect(page.getByLabel('Saved search')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Specific bug search' })).toBeVisible();
});

test('constructs an OR chart and runs it through the bug-list API', async ({ page }) => {
  await page.goto('/search');
  await page.getByLabel('Field 1').selectOption('summary');
  await page.getByLabel('Operator 1').selectOption('contains');
  await page.getByLabel('Value 1').fill('Advanced alpha');
  await page.getByRole('button', { name: 'Add OR condition' }).click();
  await page.getByLabel('Field 2').selectOption('summary');
  await page.getByLabel('Operator 2').selectOption('contains');
  await page.getByLabel('Value 2').fill('Advanced beta');
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page).toHaveURL(/chart=/);
  const chart = JSON.parse(new URL(page.url()).searchParams.get('chart')!);
  expect(chart).toEqual([
    [
      { field: 'summary', operator: 'contains', value: 'Advanced alpha' },
      { field: 'summary', operator: 'contains', value: 'Advanced beta' },
    ],
  ]);
  await expect(page.getByRole('link', { name: String(alphaId), exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: String(betaId), exact: true })).toBeVisible();
  await expect(page.getByText('Advanced unrelated', { exact: true })).toHaveCount(0);
});

test('runs quicksearch from the advanced page without converting it to a chart', async ({
  page,
}) => {
  await page.goto('/search');
  await page
    .locator('main')
    .getByLabel('Quick search')
    .fill('summary:"Advanced alpha" OR summary:"Advanced beta"');
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page).toHaveURL(/quicksearch=/);
  await expect(page.getByRole('link', { name: String(alphaId), exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: String(betaId), exact: true })).toBeVisible();
  await expect(page.getByText('Advanced unrelated', { exact: true })).toHaveCount(0);
});

test('loads an existing saved search and runs it with saved-search semantics', async ({
  page,
  playwright,
}) => {
  const api = await playwright.request.newContext({ baseURL: API });
  await api.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  const created = await api.post('/rest/saved-search', {
    data: {
      name: 'Advanced saved alpha',
      chart: [[{ field: 'summary', operator: 'contains', value: 'Advanced alpha' }]],
    },
  });
  expect(created.status()).toBe(201);
  const saved = await created.json();
  savedSearchId = saved.id as number;
  await api.dispose();

  await page.goto('/search');
  await page.getByLabel('Saved search').selectOption(String(saved.id));
  await expect(page.getByLabel('Value 1')).toHaveValue('Advanced alpha');
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page).toHaveURL(new RegExp(`savedSearchId=${saved.id}`));
  await expect(page.getByRole('link', { name: String(alphaId), exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: String(betaId), exact: true })).toHaveCount(0);
});

test('specific-bug search filters open/closed status and matches comment words', async ({
  page,
}) => {
  await page.goto('/search');
  await page.getByRole('link', { name: 'Specific bug search' }).click();

  await expect(page).toHaveURL(/\/search\/specific/);
  await page.getByLabel('Status').selectOption('closed');
  await page.getByLabel('Product').selectOption({ index: 1 });
  await page.getByLabel('Words').fill('particular comment');
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page.getByRole('link', { name: String(resolvedId), exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: String(alphaId), exact: true })).toHaveCount(0);
  await expect(page.getByText('Advanced unrelated', { exact: true })).toHaveCount(0);
});

test('runs a resolved-status shorthand through the quicksearch input', async ({ page }) => {
  await page.goto('/search');
  await page.locator('main').getByLabel('Quick search').fill('RESOLVED');
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page).toHaveURL(/quicksearch=/);
  await expect(page.getByRole('link', { name: String(resolvedId), exact: true })).toBeVisible();
});
