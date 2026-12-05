import { expect, test, type APIRequestContext } from '@playwright/test';
import { createConnection, type Connection } from 'mysql2/promise';
import { API, loginAs, PASSWORD, USER } from './helpers';

const NEEDLE = 'task45 time tracking e2e sentinel';
const bugIds: number[] = [];

async function db(): Promise<Connection> {
  return createConnection({
    host: '127.0.0.1',
    port: Number(process.env.E2E_DB_PORT),
    user: 'root',
    database: 'bugzilla_test',
  });
}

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
  const id = (await res.json()).id as number;
  bugIds.push(id);
  return id;
}

async function seedTimes(
  id: number,
  estimated: string,
  remaining: string,
  work: string[],
): Promise<void> {
  const conn = await db();
  try {
    await conn.query('UPDATE Bug SET estimatedTime = ?, remainingTime = ? WHERE id = ?', [
      estimated,
      remaining,
      id,
    ]);
    for (const [index, amount] of work.entries()) {
      await conn.query(
        'INSERT INTO BugComment (bugId, authorEmail, text, workTime) VALUES (?, ?, ?, ?)',
        [id, USER, `seeded work ${index + 1}`, amount],
      );
    }
  } finally {
    await conn.end();
  }
}

test.beforeAll(async () => {
  const conn = await db();
  try {
    await conn.query(
      "INSERT INTO `Group` (name) VALUES ('e2e-time-trackers') ON DUPLICATE KEY UPDATE name = name",
    );
    await conn.query(
      `INSERT INTO GroupMember (userId, groupId)
       SELECT u.id, g.id FROM User u, \`Group\` g
       WHERE u.email = ? AND g.name = 'e2e-time-trackers'
       ON DUPLICATE KEY UPDATE userId = userId`,
      [USER],
    );
    await conn.query(
      `INSERT INTO GroupMember (userId, groupId)
       SELECT u.id, g.id FROM User u, \`Group\` g
       WHERE u.email = ? AND g.name = 'editbugs'
       ON DUPLICATE KEY UPDATE userId = userId`,
      [USER],
    );
    await conn.query(
      'INSERT INTO ProductGroupControl (productId, groupId, editBugs) SELECT 1, id, 1 FROM `Group` WHERE name = ? ON DUPLICATE KEY UPDATE editBugs = 1',
      ['editbugs'],
    );
    await conn.query(
      "INSERT INTO SystemParameter (name, value) VALUES ('timetrackinggroup', 'e2e-time-trackers') ON DUPLICATE KEY UPDATE value = 'e2e-time-trackers'",
    );
  } finally {
    await conn.end();
  }
});

test.afterAll(async () => {
  const conn = await db();
  try {
    if (bugIds.length > 0) {
      const placeholders = bugIds.map(() => '?').join(',');
      await conn.query(`DELETE FROM BugComment WHERE bugId IN (${placeholders})`, bugIds);
      await conn.query(`DELETE FROM BugActivity WHERE bugId IN (${placeholders})`, bugIds);
      await conn.query(`DELETE FROM Bug WHERE id IN (${placeholders})`, bugIds);
    }
    await conn.query("DELETE FROM SystemParameter WHERE name = 'timetrackinggroup'");
    await conn.query(
      "DELETE FROM ProductGroupControl WHERE productId = 1 AND groupId IN (SELECT id FROM `Group` WHERE name = 'editbugs')",
    );
    await conn.query(
      "DELETE gm FROM GroupMember gm JOIN User u ON u.id = gm.userId JOIN `Group` g ON g.id = gm.groupId WHERE u.email = ? AND g.name IN ('editbugs', 'e2e-time-trackers')",
      [USER],
    );
    await conn.query("DELETE FROM `Group` WHERE name = 'e2e-time-trackers'");
  } finally {
    await conn.end();
  }
});

test('a member edits estimates logs comment work and sees derived actual time', async ({
  page,
  playwright,
}) => {
  const api = await apiLogin(playwright);
  const id = await createBug(api, `${NEEDLE} detail`);
  await api.dispose();
  await seedTimes(id, '8.50', '3.00', ['1.25']);
  await loginAs(page, USER);

  await page.goto(`/bugs/${id}`);
  await expect(page.getByLabel('Estimated time')).toBeVisible();
  await page.getByLabel('Estimated time').fill('10.25');
  await page.getByLabel('Remaining time').fill('4.50');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByLabel('Estimated time')).toHaveValue('10.25');
  await expect(page.getByLabel('Remaining time')).toHaveValue('4.50');
  await expect(page.getByLabel('Actual time')).toHaveValue('1.25');

  await page.getByLabel('Comment', { exact: true }).fill('more logged work');
  await page.getByLabel('Work time').fill('2.75');
  await page.getByRole('button', { name: 'Add comment' }).click();

  await expect(page.getByLabel('Actual time')).toHaveValue('4');
});

test('a member sees buglist values and grouped time-summary totals', async ({
  page,
  playwright,
}) => {
  const api = await apiLogin(playwright);
  const id = await createBug(api, `${NEEDLE} reporting`);
  await api.dispose();
  await seedTimes(id, '10.25', '4.50', ['1.25', '0.75']);
  await loginAs(page, USER);

  await page.goto(`/bugs?q=${encodeURIComponent(NEEDLE)}`);
  // Anchor the bug id on word boundaries so e.g. id 12 cannot match row 112/212.
  const bugRow = page.getByRole('row', { name: new RegExp(`\\b${id}\\b`) });
  await expect(page.getByRole('columnheader', { name: 'Estimated time' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Remaining time' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Actual time' })).toBeVisible();
  await expect(bugRow).toContainText('10.25');
  await expect(bugRow).toContainText('4.5');
  await expect(bugRow).toContainText('2');

  await page.goto(
    `/reports?mode=time&groupBy=status&quicksearch=${encodeURIComponent(`${NEEDLE} reporting`)}`,
  );
  const summaryRow = page.getByRole('row', { name: /UNCONFIRMED/ });
  await expect(summaryRow).toContainText('1');
  await expect(summaryRow).toContainText('10.25');
  await expect(summaryRow).toContainText('4.5');
  await expect(summaryRow).toContainText('2');
});
