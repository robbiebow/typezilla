import { expect, test, type APIRequestContext } from '@playwright/test';
import { createConnection } from 'mysql2/promise';
import { ADMIN, API, loginAs, PASSWORD, USER } from './helpers';

const ALIAS = 'parity-alias';
const KEYWORD = 'regression';
const MILESTONE = 'M1-e2e';
const ASSIGNEE = 'admin@example.com';
const QA = 'qa@example.com';
const WATCHER = 'parity-watcher@example.com';

async function adminApi(playwright: { request: { newContext(o: object): Promise<APIRequestContext> } }) {
  const api = await playwright.request.newContext({ baseURL: API });
  expect((await api.post('/auth/login', { data: { email: ADMIN, password: PASSWORD } })).ok()).toBeTruthy();
  return api;
}

/** No REST route creates milestones yet, so insert one straight into the e2e database. */
async function createMilestone(name: string, productId = 1): Promise<void> {
  const conn = await createConnection({
    host: '127.0.0.1',
    port: Number(process.env.E2E_DB_PORT),
    user: 'root',
    database: 'bugzilla_test',
  });
  try {
    await conn.query('INSERT INTO Milestone (name, productId) VALUES (?, ?)', [name, productId]);
  } finally {
    await conn.end();
  }
}

test.describe.serial('M1 parity fields journey', () => {
  let bugId: number;

  test.beforeAll(async ({ playwright }) => {
    const api = await adminApi(playwright);
    const res = await api.post('/rest/keyword', { data: { name: KEYWORD } });
    expect([201, 409]).toContain(res.status());
    await api.dispose();
    await createMilestone(MILESTONE);
  });

  test('file a bug with an alias and keywords, and the bug view shows them', async ({ page }) => {
    await loginAs(page, USER);
    await page.goto('/bugs/new');
    await page.getByLabel('Product').selectOption({ label: 'TestProduct' });
    await page.getByLabel('Component').selectOption({ label: 'TestComponent' });
    await page.getByLabel('Version').selectOption({ label: 'unspecified' });
    await page.getByLabel('Summary').fill('Parity bug');
    await page.getByLabel('Description').fill('Parity description');
    await page.getByLabel('Alias').fill(ALIAS);
    await page.getByLabel('Keywords').fill(KEYWORD);
    await page.getByRole('button', { name: 'Create bug' }).click();

    await expect(page).toHaveURL(/\/bugs\/\d+$/);
    bugId = Number(page.url().match(/\/bugs\/(\d+)$/)![1]);
    await expect(page.locator('dd', { hasText: ALIAS })).toBeVisible();
    await expect(page.locator('dd', { hasText: KEYWORD })).toBeVisible();
  });

  test('edit the bug: reassign, set QA contact, whiteboard and milestone, add a CC', async ({ page }) => {
    await loginAs(page, USER);
    await page.goto(`/bugs/${bugId}`);
    await page.getByLabel('Assignee').fill(ASSIGNEE);
    await page.getByLabel('QA contact').fill(QA);
    await page.getByLabel('Whiteboard').fill('needs-triage');
    await page.getByLabel('Target milestone').selectOption({ label: MILESTONE });
    await page.getByRole('button', { name: 'Save changes' }).click();

    await expect(page.locator('dd', { hasText: ASSIGNEE })).toBeVisible();
    await expect(page.locator('dd', { hasText: QA })).toBeVisible();
    await expect(page.locator('dd', { hasText: 'needs-triage' })).toBeVisible();
    await expect(page.locator('dd', { hasText: MILESTONE })).toBeVisible();

    await page.getByLabel('Add CC').fill(WATCHER);
    await page.getByLabel('Add CC').press('Enter');
    await expect(page.getByRole('listitem').filter({ hasText: WATCHER })).toBeVisible();
  });

  test('history shows rows for the reassignment, whiteboard, milestone and CC add', async ({ page }) => {
    await loginAs(page, USER);
    await page.goto(`/bugs/${bugId}`);
    await expect(page.getByRole('heading', { name: 'History', exact: true })).toBeVisible();
    const history = page.locator('table', { has: page.getByRole('columnheader', { name: 'Field' }) });
    await expect(history.getByRole('row', { name: new RegExp(`assigneeEmail.*${ASSIGNEE}`) })).toBeVisible();
    await expect(history.getByRole('row', { name: /whiteboard.*needs-triage/ })).toBeVisible();
    await expect(history.getByRole('row', { name: /targetMilestoneId/ })).toBeVisible();
    await expect(history.getByRole('row', { name: new RegExp(`cc.*${WATCHER}`) })).toBeVisible();
  });

  test('the bug is reachable by its alias', async ({ page }) => {
    await loginAs(page, USER);
    await page.goto(`/bugs/${ALIAS}`);
    await expect(page.getByText('Parity bug').first()).toBeVisible();
    await expect(page.locator('dd', { hasText: ALIAS })).toBeVisible();
  });
});

test('admin creates a keyword and sees it in the list', async ({ page }) => {
  await loginAs(page, ADMIN);
  await page.goto('/admin/keywords');
  await page.getByLabel('Name').fill('e2e-keyword');
  await page.getByRole('button', { name: 'Create keyword' }).click();
  await expect(page.getByRole('cell', { name: 'e2e-keyword' })).toBeVisible();
});

test('non-admin sees a 403 message when creating a keyword', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/admin/keywords');
  await page.getByLabel('Name').fill('nope-keyword');
  await page.getByRole('button', { name: 'Create keyword' }).click();
  await expect(page.getByText('Forbidden')).toBeVisible();
});
