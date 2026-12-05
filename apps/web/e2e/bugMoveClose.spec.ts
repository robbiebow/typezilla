import { expect, test, type APIRequestContext } from '@playwright/test';
import { ADMIN, API, loginAs, PASSWORD, USER } from './helpers';

async function apiLogin(
  playwright: { request: { newContext(options: object): Promise<APIRequestContext> } },
  email = USER,
) {
  const api = await playwright.request.newContext({ baseURL: API });
  const response = await api.post('/auth/login', { data: { email, password: PASSWORD } });
  expect(response.ok()).toBeTruthy();
  return api;
}

async function createBug(api: APIRequestContext, summary: string, reporterEmail = USER) {
  const response = await api.post('/rest/bug', {
    data: { summary, productId: 1, componentId: 1, versionId: 1, reporterEmail },
  });
  expect(response.status()).toBe(201);
  return (await response.json()).id as number;
}

async function createTargetTaxonomy(api: APIRequestContext, suffix: string) {
  const productResponse = await api.post('/rest/product', {
    data: { name: `Move target ${suffix}` },
  });
  expect(productResponse.status()).toBe(201);
  const product = await productResponse.json();
  const componentResponse = await api.post(`/rest/product/${product.id}/component`, {
    data: { name: `Target component ${suffix}`, defaultAssignee: 'target-owner@example.com' },
  });
  expect(componentResponse.status()).toBe(201);
  const versionResponse = await api.post(`/rest/product/${product.id}/version`, {
    data: { name: `Target version ${suffix}` },
  });
  expect(versionResponse.status()).toBe(201);
  const milestoneResponse = await api.post(`/rest/product/${product.id}/milestone`, {
    data: { name: `Target milestone ${suffix}` },
  });
  expect(milestoneResponse.status()).toBe(201);
  return {
    product,
    component: await componentResponse.json(),
    version: await versionResponse.json(),
    milestone: await milestoneResponse.json(),
  };
}

test('moves a bug through cascading taxonomy controls and displays taxonomy history', async ({
  page,
  playwright,
}) => {
  const admin = await apiLogin(playwright, ADMIN);
  const taxonomy = await createTargetTaxonomy(admin, 'browser');
  await admin.dispose();
  const user = await apiLogin(playwright);
  const bugId = await createBug(user, 'Browser move journey');
  await user.dispose();

  await loginAs(page, USER);
  await page.goto(`/bugs/${bugId}`);
  await page.getByLabel('Product', { exact: true }).selectOption(String(taxonomy.product.id));

  await expect(page.getByLabel('Component', { exact: true }).locator('option')).toHaveText([
    `Target component browser`,
  ]);
  await expect(page.getByLabel('Version', { exact: true }).locator('option')).toHaveText([
    `Target version browser`,
  ]);
  await expect(page.getByLabel('Target milestone', { exact: true }).locator('option')).toHaveText([
    '(none)',
    'Target milestone browser',
  ]);
  await page.getByLabel('Component', { exact: true }).selectOption(String(taxonomy.component.id));
  await page.getByLabel('Version', { exact: true }).selectOption(String(taxonomy.version.id));
  await page
    .getByLabel('Target milestone', { exact: true })
    .selectOption(String(taxonomy.milestone.id));
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByLabel('Product', { exact: true })).toHaveValue(
    String(taxonomy.product.id),
  );
  await expect(page.getByLabel('Component', { exact: true })).toHaveValue(
    String(taxonomy.component.id),
  );
  await expect(page.getByLabel('Version', { exact: true })).toHaveValue(
    String(taxonomy.version.id),
  );
  const history = page
    .getByRole('table')
    .filter({ has: page.getByRole('columnheader', { name: 'Field' }) });
  await expect(history).toContainText('productId');
  await expect(history).toContainText('componentId');
  await expect(history).toContainText('versionId');
});

test('closes as duplicate with comments and reporter CC, omits MOVED, and reopens cleanly', async ({
  page,
  playwright,
}) => {
  const user = await apiLogin(playwright);
  const sourceId = await createBug(user, 'Browser duplicate source');
  // The target is reported by a different registered user, so the source
  // reporter (USER) is unrelated to the target and the duplicate auto-CC is
  // what puts USER on the target's CC list.
  const targetId = await createBug(user, 'Browser duplicate target', ADMIN);
  await user.dispose();

  await loginAs(page, USER);
  await page.goto(`/bugs/${sourceId}`);
  await expect(
    page.getByLabel('Resolution', { exact: true }).locator('option', { hasText: 'MOVED' }),
  ).toHaveCount(0);
  await page.getByLabel('Resolution', { exact: true }).selectOption('DUPLICATE');
  await page.getByLabel('Duplicate of', { exact: true }).fill(String(targetId));
  await page.getByLabel('Update comment', { exact: true }).fill('Browser duplicate explanation');
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.locator('dd').filter({ hasText: 'RESOLVED DUPLICATE' }).first()).toBeVisible();
  await expect(
    page.locator('pre', { hasText: 'Browser duplicate explanation' }).first(),
  ).toBeVisible();
  await expect(
    page.locator('pre', {
      hasText: `*** This bug has been marked as a duplicate of bug ${targetId} ***`,
    }),
  ).toBeVisible();

  await page.goto(`/bugs/${targetId}`);
  await expect(
    page.locator('pre', {
      hasText: `*** Bug ${sourceId} has been marked as a duplicate of this bug. ***`,
    }),
  ).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: USER })).toHaveCount(1);

  await page.goto(`/bugs/${sourceId}`);
  await page.getByLabel('Status', { exact: true }).selectOption('REOPENED');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(
    page
      .locator('dd')
      .filter({ hasText: /^REOPENED$/ })
      .first(),
  ).toBeVisible();
  const history = page
    .getByRole('table')
    .filter({ has: page.getByRole('columnheader', { name: 'Field' }) });
  await expect(history).toContainText('duplicateOfId');
  await expect(history).toContainText('resolution');
});
