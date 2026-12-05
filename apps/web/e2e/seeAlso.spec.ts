import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { createConnection, type Connection } from 'mysql2/promise';
import { API, ADMIN, loginAs, PASSWORD, USER } from './helpers';

async function apiLogin(
  playwright: { request: { newContext(o: object): Promise<APIRequestContext> } },
  email: string,
): Promise<APIRequestContext> {
  const api = await playwright.request.newContext({ baseURL: API });
  expect(
    (await api.post('/auth/login', { data: { email, password: PASSWORD } })).ok(),
  ).toBeTruthy();
  return api;
}

async function createBug(api: APIRequestContext, summary: string): Promise<number> {
  const res = await api.post('/rest/bug', {
    data: { summary, productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
  });
  expect(res.status()).toBe(201);
  const id = (await res.json()).id as number;
  createdBugs.push(id);
  return id;
}

async function db(): Promise<Connection> {
  return createConnection({
    host: '127.0.0.1',
    port: Number(process.env.E2E_DB_PORT),
    user: 'root',
    database: 'bugzilla_test',
  });
}

const createdBugs: number[] = [];

test.afterAll(async () => {
  const conn = await db();
  try {
    if (createdBugs.length > 0) {
      const placeholders = createdBugs.map(() => '?').join(',');
      // Order matters: BugActivity rows can reference BugComment (attachId).
      await conn.query(`DELETE FROM BugActivity WHERE bugId IN (${placeholders})`, createdBugs);
      await conn.query(`DELETE FROM BugSeeAlso WHERE bugId IN (${placeholders})`, createdBugs);
      await conn.query(`DELETE FROM BugComment WHERE bugId IN (${placeholders})`, createdBugs);
      await conn.query(`DELETE FROM Bug WHERE id IN (${placeholders})`, createdBugs);
    }
  } finally {
    await conn.end();
  }
});

test('add a see also link, see its tracker, and remove it', async ({ page, playwright }) => {
  const api = await apiLogin(playwright, USER);
  const bug = await createBug(api, 'See also add/remove bug');
  await api.dispose();
  await loginAs(page, USER);
  await page.goto(`/bugs/${bug}`);
  await expect(page.getByRole('heading', { name: 'See also', exact: true })).toBeVisible();
  await expect(page.getByText('No links')).toBeVisible();

  // A non-tracker URL is stored as-is and classified Generic.
  await page.getByLabel('See also URL').fill('https://example.com/issue/42');
  await page.getByRole('button', { name: 'Add link' }).click();
  await expect(
    page.getByRole('listitem').filter({ hasText: 'https://example.com/issue/42' }),
  ).toBeVisible();
  await expect(page.getByText('(Generic)')).toBeVisible();

  // A known-tracker URL is canonicalized and classified.
  await page.getByLabel('See also URL').fill('launchpad.net/bugs/1234');
  await page.getByRole('button', { name: 'Add link' }).click();
  await expect(
    page.getByRole('listitem').filter({ hasText: 'https://launchpad.net/bugs/1234' }),
  ).toBeVisible();
  await expect(page.getByText('(Launchpad)')).toBeVisible();

  await page
    .getByRole('listitem')
    .filter({ hasText: 'https://example.com/issue/42' })
    .getByRole('button', { name: 'Remove' })
    .click();
  // Scope to the see-also list: the history table legitimately keeps the URL.
  await expect(
    page.getByRole('listitem').filter({ hasText: 'https://example.com/issue/42' }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('listitem').filter({ hasText: 'https://launchpad.net/bugs/1234' }),
  ).toBeVisible();
});

test('an invalid URL shows the server error and keeps the entered value', async ({
  page,
  playwright,
}) => {
  const api = await apiLogin(playwright, USER);
  const bug = await createBug(api, 'See also invalid URL bug');
  await api.dispose();
  await loginAs(page, USER);
  await page.goto(`/bugs/${bug}`);
  const input = page.getByLabel('See also URL');
  await input.fill('ftp://example.com/1');
  await page.getByRole('button', { name: 'Add link' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'see also URL must be absolute HTTP(S)' }),
  ).toBeVisible();
  await expect(input).toHaveValue('ftp://example.com/1');
  await expect(page.getByText('No links')).toBeVisible();
});

test('a permission error shows the message and keeps the entered value', async ({
  page,
  playwright,
}) => {
  const api = await apiLogin(playwright, USER);
  const bug = await createBug(api, 'See also permission bug');
  await api.dispose();
  const setup = await db();
  await setup.query(
    'INSERT INTO ProductGroupControl (productId, groupId, editBugs) SELECT 1, id, 1 FROM `Group` WHERE name = ? ON DUPLICATE KEY UPDATE editBugs = 1',
    ['editbugs'],
  );
  await setup.end();
  try {
    await loginAs(page, USER);
    await page.goto(`/bugs/${bug}`);
    const input = page.getByLabel('See also URL');
    await input.fill('https://example.com/blocked');
    await page.getByRole('button', { name: 'Add link' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Forbidden' })).toBeVisible();
    await expect(input).toHaveValue('https://example.com/blocked');
    await expect(page.getByText('No links')).toBeVisible();
  } finally {
    const cleanup = await db();
    await cleanup.query(
      "DELETE FROM ProductGroupControl WHERE productId = 1 AND groupId IN (SELECT id FROM `Group` WHERE name = 'editbugs')",
    );
    await cleanup.end();
  }
});

test('a local link places the reciprocal row on the target, surfaced on refresh', async ({
  page,
  playwright,
}) => {
  const api = await apiLogin(playwright, USER);
  const adminApi = await apiLogin(playwright, ADMIN);
  try {
    expect((await adminApi.put('/rest/param/urlbase', { data: { value: API } })).ok()).toBeTruthy();
    const a = await createBug(api, 'See also reciprocal A');
    const b = await createBug(api, 'See also reciprocal B');

    await loginAs(page, USER);
    await page.goto(`/bugs/${a}`);
    await page.getByLabel('See also URL').fill(`${API}/show_bug.cgi?id=${b}`);
    await page.getByRole('button', { name: 'Add link' }).click();
    // A local show_bug.cgi URL classifies as Bugzilla.
    await expect(
      page.getByRole('listitem').filter({ hasText: `${API}/show_bug.cgi?id=${b}` }),
    ).toBeVisible();
    await expect(page.getByText('(Bugzilla)')).toBeVisible();

    // Refreshing the target bug surfaces the reciprocal row.
    await page.goto(`/bugs/${b}`);
    await expect(
      page.getByRole('listitem').filter({ hasText: `${API}/show_bug.cgi?id=${a}` }),
    ).toBeVisible();

    // Removing the local link also clears the reciprocal row on the target.
    await page.goto(`/bugs/${a}`);
    await page
      .getByRole('listitem')
      .filter({ hasText: `${API}/show_bug.cgi?id=${b}` })
      .getByRole('button', { name: 'Remove' })
      .click();
    // Scope to the see-also list: the history table legitimately keeps the URL.
    await page.goto(`/bugs/${b}`);
    await expect(
      page.getByRole('listitem').filter({ hasText: `${API}/show_bug.cgi?id=${a}` }),
    ).toHaveCount(0);
    await expect(page.getByText('No links')).toBeVisible();
  } finally {
    expect((await adminApi.put('/rest/param/urlbase', { data: { value: '' } })).ok()).toBeTruthy();
    await api.dispose();
    await adminApi.dispose();
  }
});

test('use_see_also=0 keeps the list but hides the forms behind a disabled notice', async ({
  page,
  playwright,
}) => {
  const api = await apiLogin(playwright, USER);
  const adminApi = await apiLogin(playwright, ADMIN);
  try {
    const bug = await createBug(api, 'See also disabled bug');
    const added = await api.post(`/rest/bug/${bug}/see_also`, {
      data: { url: 'https://example.com/disabled-check' },
    });
    expect([200, 201]).toContain(added.status());

    expect(
      (await adminApi.put('/rest/param/use_see_also', { data: { value: '0' } })).ok(),
    ).toBeTruthy();

    await loginAs(page, USER);
    await page.goto(`/bugs/${bug}`);
    await expect(page.getByRole('heading', { name: 'See also', exact: true })).toBeVisible();
    await expect(page.getByText('See also is disabled.')).toBeVisible();
    await expect(page.getByLabel('See also URL')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Add link' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Remove' })).toHaveCount(0);
    // Reads still work: the stored link is listed (the history table also
    // keeps it, so scope to the list's anchor).
    await expect(
      page.getByRole('link', { name: 'https://example.com/disabled-check' }),
    ).toBeVisible();
  } finally {
    expect(
      (await adminApi.put('/rest/param/use_see_also', { data: { value: '1' } })).ok(),
    ).toBeTruthy();
    await api.dispose();
    await adminApi.dispose();
  }
});
