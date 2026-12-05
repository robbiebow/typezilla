import { expect, test, type Page } from '@playwright/test';
import { createConnection, type Connection } from 'mysql2/promise';
import { loginAs, USER } from './helpers';

const API = 'http://localhost:3001';

async function db(): Promise<Connection> {
  return createConnection({
    host: '127.0.0.1',
    port: Number(process.env.E2E_DB_PORT),
    user: 'root',
    database: 'bugzilla_test',
  });
}

const bugIds: number[] = [];

async function createBug(page: Page, summary: string) {
  const res = await page.request.post(`${API}/rest/bug`, {
    data: {
      productId: 1,
      componentId: 1,
      versionId: 1,
      reporterEmail: USER,
      summary,
      description: `${summary} description`,
    },
  });
  expect(res.status()).toBe(201);
  const id = (await res.json()).id as number;
  bugIds.push(id);
  return id;
}

test.beforeAll(async () => {
  // Mass change requires the editbugs control on the product; grant it for
  // the suite the way timeTracking.spec.ts does (torn down in afterAll).
  const conn = await db();
  try {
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
  } finally {
    await conn.end();
  }
});

test.afterAll(async () => {
  const conn = await db();
  try {
    if (bugIds.length > 0) {
      const placeholders = bugIds.map(() => '?').join(',');
      // Order matters: BugActivity rows can reference BugComment (attachId),
      // and BugDependency references bugs on both ends; delete the dependents first.
      await conn.query(`DELETE FROM BugActivity WHERE bugId IN (${placeholders})`, bugIds);
      await conn.query(
        `DELETE FROM BugDependency WHERE blockerId IN (${placeholders}) OR blocksId IN (${placeholders})`,
        [...bugIds, ...bugIds],
      );
      await conn.query(`DELETE FROM BugComment WHERE bugId IN (${placeholders})`, bugIds);
      await conn.query(`DELETE FROM BugKeyword WHERE bugId IN (${placeholders})`, bugIds);
      await conn.query(`DELETE FROM Bug WHERE id IN (${placeholders})`, bugIds);
    }
    await conn.query(
      "DELETE FROM ProductGroupControl WHERE productId = 1 AND groupId IN (SELECT id FROM `Group` WHERE name = 'editbugs')",
    );
    await conn.query(
      "DELETE gm FROM GroupMember gm JOIN User u ON u.id = gm.userId JOIN `Group` g ON g.id = gm.groupId WHERE u.email = ? AND g.name = 'editbugs'",
      [USER],
    );
  } finally {
    await conn.end();
  }
});

test('mass change updates only selected bugs, adds shared history, and preserves buglist query state', async ({
  page,
}) => {
  await loginAs(page, USER);
  const first = await createBug(page, 'Mass change selected A');
  const second = await createBug(page, 'Mass change selected B');
  const unselected = await createBug(page, 'Mass change unselected');

  // The change is a single POST; a slow one must still be awaited, never
  // abandoned by navigating away (that aborts the request and silently
  // applies nothing). Real-world latency here is not bounded by the dev server.
  await page.route('**/rest/bug/mass-change', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.continue();
  });

  await page.goto('/bugs?q=Mass%20change&sort=id&dir=asc');
  await page.getByLabel(`Select bug ${first}`).check();
  await page.getByLabel(`Select bug ${second}`).check();
  await page.getByLabel('Priority', { exact: true }).selectOption('P1');
  await page.getByLabel('Mass change comment').fill('bulk triage from browser');

  const applied = page.waitForResponse(
    (res) => res.url().endsWith('/rest/bug/mass-change') && res.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Change selected bugs' }).click();
  expect((await applied).status()).toBe(200);

  await expect(page).toHaveURL(/\/bugs\?.*q=Mass(%20|\+)change.*sort=id.*dir=asc/);
  for (const id of [first, second]) {
    await page.goto(`/bugs/${id}`);
    await expect(page.getByText('P1', { exact: true }).first()).toBeVisible();
    await expect(
      page.locator('pre', { hasText: 'bulk triage from browser' }).first(),
    ).toBeVisible();
    await expect(page.getByText('priority', { exact: false }).first()).toBeVisible();
  }
  await page.goto(`/bugs/${unselected}`);
  await expect(page.getByText('P3', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('bulk triage from browser')).toHaveCount(0);
});

test('clone prefill stays editable', async ({ page }) => {
  await loginAs(page, USER);
  const source = await createBug(page, 'Browser clone source');

  await page.goto(`/bugs/new?cloned_bug_id=${source}`);
  await expect(page.getByLabel('Summary')).toHaveValue('Browser clone source');
  await page.getByLabel('Summary').fill('Edited browser clone');
  await page.getByLabel('Description').fill('Edited clone description');
  await page.getByRole('button', { name: 'Create bug' }).click();
  await expect(page).toHaveURL(/\/bugs\/\d+$/);
  await expect(page.getByText('Edited browser clone')).toBeVisible();
});

test('guided bookmarks reopen with values intact without creating early', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/bugs/new');
  await page.getByLabel('Entry format').selectOption('guided');
  await page.getByLabel('Summary').fill('Bookmarked guided bug');
  await page.getByLabel('Steps to reproduce').fill('Reopen this bookmark');
  await page.getByLabel('Actual results').fill('Values are retained');
  await page.getByLabel('Expected results').fill('No bug is created yet');

  // The bookmark flow must not create the bug before the user submits one.
  const conn = await db();
  try {
    const [rows] = await conn.query('SELECT COUNT(*) AS n FROM Bug WHERE summary = ?', [
      'Bookmarked guided bug',
    ]);
    expect((rows as { n: number }[])[0].n).toBe(0);
  } finally {
    await conn.end();
  }

  await page.getByRole('button', { name: 'Make template' }).click();

  await expect(page).toHaveURL(/\/bugs\/new\/template\?/);
  await expect(page.getByText('Bookmarked guided bug')).toBeVisible();
  await page.getByRole('link', { name: 'Open bookmarkable bug template' }).click();
  await expect(page.getByLabel('Summary')).toHaveValue('Bookmarked guided bug');
  await expect(page.getByLabel('Steps to reproduce')).toHaveValue('Reopen this bookmark');
  await expect(page.getByLabel('Actual results')).toHaveValue('Values are retained');
  await expect(page.getByLabel('Expected results')).toHaveValue('No bug is created yet');
});
