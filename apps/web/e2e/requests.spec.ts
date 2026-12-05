import { expect, test } from '@playwright/test';
import { createConnection } from 'mysql2/promise';
import { ADMIN, API, loginAs, PASSWORD, USER } from './helpers';

/**
 * Request queue journey (M4 task 69): a pending flag request appears in /requests
 * grouped by requestee, and the status filter switches to fulfilled requests.
 *
 * The flag type is inserted directly: creating one needs `editbugs`, which the
 * seeded e2e users deliberately do not have. Everything else goes through the API.
 */

const TYPE = 'e2e-review';
const SUMMARY = 'request queue e2e bug';

async function insertFlagType(): Promise<number> {
  const conn = await createConnection({
    host: '127.0.0.1',
    port: Number(process.env.E2E_DB_PORT),
    user: 'root',
    database: 'bugzilla_test',
  });
  try {
    const [result] = await conn.query(
      `INSERT INTO FlagType (name, description, isActive, isRequestable, isRequesteeEnabled,
                             targetBugs, targetAttachments, sortkey, ccList)
       VALUES (?, '', 1, 1, 1, 1, 1, 0, '')`,
      [TYPE],
    );
    return (result as { insertId: number }).insertId;
  } finally {
    await conn.end();
  }
}

test.beforeAll(async ({ playwright }) => {
  const flagTypeId = await insertFlagType();
  const api = await playwright.request.newContext({ baseURL: API });
  expect(
    (await api.post('/auth/login', { data: { email: ADMIN, password: PASSWORD } })).ok(),
  ).toBeTruthy();
  // Fresh e2e DB: the seeded product, component and version all have id 1.
  const bug = await api.post('/rest/bug', {
    data: { summary: SUMMARY, productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
  });
  expect(bug.status()).toBe(201);
  const bugId = (await bug.json()).id as number;
  const request = await api.post(`/rest/bug/${bugId}/flag`, {
    data: { flagTypeId, status: '?', requestee: ADMIN },
  });
  expect(request.status()).toBe(201);
  await api.dispose();
});

test('shows a pending request grouped by its requestee and filters by status', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/requests');

  await expect(page.getByRole('heading', { name: 'Flag requests' })).toBeVisible();
  await expect(page.getByRole('heading', { name: ADMIN })).toBeVisible();
  const row = page.getByRole('row', { name: new RegExp(SUMMARY) });
  await expect(row).toBeVisible();
  await expect(row.getByRole('cell', { name: TYPE })).toBeVisible();
  await expect(row.getByRole('cell', { name: 'Pending' })).toBeVisible();

  // Fulfilled is empty until someone grants it.
  await page.goto('/requests?status=%2B-');
  await expect(page.getByText('No requests match these filters.')).toBeVisible();
});
