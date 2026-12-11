import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { API, loginAs, PASSWORD, USER } from './helpers';

const NEEDLE = 'm4 tabular report journey sentinel';

test.beforeAll(async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  const login = await api.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  expect(login.ok()).toBeTruthy();
  for (const priority of ['P1', 'P2']) {
    const bug = await api.post('/rest/bug', {
      data: {
        summary: NEEDLE,
        productId: 1,
        componentId: 1,
        versionId: 1,
        reporterEmail: USER,
        priority,
      },
    });
    expect(bug.status()).toBe(201);
  }
  await api.dispose();
});

test('choose table dimensions and output format, then render or download the report', async ({
  page,
}) => {
  await loginAs(page, USER);
  await page.goto('/reports');

  await page
    .getByRole('navigation', { name: 'Report type' })
    .getByRole('link', { name: 'Cross-tab' })
    .click();
  await expect(page).toHaveURL(/reportType=table/);

  await page.getByLabel('Row dimension').selectOption('status');
  await page.getByLabel('Column dimension').selectOption('priority');
  await page.getByLabel('Page dimension').selectOption('');
  await page.locator('main').getByLabel('Quick search').fill(NEEDLE);
  await page.getByLabel('Output format').selectOption('table');
  await page.getByRole('button', { name: 'Run report' }).click();

  await expect(page).toHaveURL(/row=status/);
  await expect(page).toHaveURL(/column=priority/);
  const row = page.getByRole('row', { name: 'UNCONFIRMED 1 1 2' });
  await expect(row).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'P1', exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'P2', exact: true })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Total', exact: true })).toBeVisible();

  await page.getByLabel('Output format').selectOption('csv');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Run report' }).click(),
  ]);

  expect(download.suggestedFilename()).toBe('report.csv');
  const csv = readFileSync(await download.path()!, 'utf8');
  expect(csv).toContain('status/priority,P1,P2,Total');
  expect(csv).toContain('UNCONFIRMED,1,1,2');
  expect(csv).toContain('Total,1,1,2');
});
