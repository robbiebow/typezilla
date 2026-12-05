import { expect, test } from '@playwright/test';
import { createConnection } from 'mysql2/promise';
import { ADMIN, API, loginAs, PASSWORD, USER } from './helpers';

const REPORTED_SUMMARY = 'M4 my reported bug';
const ASSIGNED_SUMMARY = 'M4 my assigned bug';
const VOTED_SUMMARY = 'M4 my voted bug';
const REQUEST_SUMMARY = 'M4 my requested review';
const FLAG_TYPE = 'm4-user-pages-review';

let reportedBugId: number;
let assignedBugId: number;
let votedBugId: number;
let requestBugId: number;

async function prepareDatabase(): Promise<{
  flagTypeId: number;
  productId: number;
  componentId: number;
  versionId: number;
}> {
  const connection = await createConnection({
    host: '127.0.0.1',
    port: Number(process.env.E2E_DB_PORT),
    user: 'root',
    database: 'bugzilla_test',
  });
  try {
    // Dedicated product for this journey: the shared TestProduct's vote
    // budget belongs to the voting journey, so it must not be touched here.
    const [classRows] = await connection.query(
      "SELECT id FROM Classification WHERE name = 'Unclassified'",
    );
    const classificationId = (classRows as { id: number }[])[0]!.id;
    await connection.query(
      `INSERT INTO Product (name, classificationId, votesPerUser, votesToConfirm)
       VALUES ('M4 User Pages Product', ?, 10, 0)
       ON DUPLICATE KEY UPDATE name = name`,
      [classificationId],
    );
    const [productRows] = await connection.query(
      "SELECT id FROM Product WHERE name = 'M4 User Pages Product'",
    );
    const productId = (productRows as { id: number }[])[0]!.id;
    await connection.query(
      "INSERT INTO Component (name, productId, defaultAssignee) VALUES ('M4 User Pages Component', ?, 'triage@example.com') ON DUPLICATE KEY UPDATE name = name",
      [productId],
    );
    const [componentRows] = await connection.query('SELECT id FROM Component WHERE productId = ?', [
      productId,
    ]);
    const componentId = (componentRows as { id: number }[])[0]!.id;
    await connection.query(
      "INSERT INTO Version (name, productId) VALUES ('unspecified', ?) ON DUPLICATE KEY UPDATE name = name",
      [productId],
    );
    const [versionRows] = await connection.query('SELECT id FROM Version WHERE productId = ?', [
      productId,
    ]);
    const versionId = (versionRows as { id: number }[])[0]!.id;

    await connection.query(
      `INSERT INTO FlagType (name, description, isActive, isRequestable, isRequesteeEnabled,
                             targetBugs, targetAttachments, sortkey, ccList)
       VALUES (?, '', 1, 1, 1, 1, 1, 0, '')
       ON DUPLICATE KEY UPDATE description = ''`,
      [FLAG_TYPE],
    );
    const [rows] = await connection.query('SELECT id FROM FlagType WHERE name = ?', [FLAG_TYPE]);
    return { flagTypeId: (rows as { id: number }[])[0]!.id, productId, componentId, versionId };
  } finally {
    await connection.end();
  }
}

test.beforeAll(async ({ playwright }) => {
  const { flagTypeId, productId, componentId, versionId } = await prepareDatabase();
  const admin = await playwright.request.newContext({ baseURL: API });
  expect(
    (await admin.post('/auth/login', { data: { email: ADMIN, password: PASSWORD } })).ok(),
  ).toBeTruthy();

  const createBug = async (summary: string, assigneeEmail?: string, reporterEmail = USER) => {
    const response = await admin.post('/rest/bug', {
      data: {
        summary,
        productId,
        componentId,
        versionId,
        reporterEmail,
        ...(assigneeEmail ? { assigneeEmail } : {}),
      },
    });
    expect(response.status()).toBe(201);
    return (await response.json()).id as number;
  };

  reportedBugId = await createBug(REPORTED_SUMMARY);
  // The assigned bug is reported by the admin: it is a bug assigned to the
  // caller ("my assigned bug"), not one the caller reported.
  assignedBugId = await createBug(ASSIGNED_SUMMARY, USER, ADMIN);
  votedBugId = await createBug(VOTED_SUMMARY);
  requestBugId = await createBug(REQUEST_SUMMARY);

  // The queue fixture uses direct SQL because flag-type administration is not
  // part of this user-pages journey.
  await admin.dispose();

  const user = await playwright.request.newContext({ baseURL: API });
  expect(
    (await user.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok(),
  ).toBeTruthy();
  // The request is made by the caller (requestee is the admin, who reviews it).
  const request = await user.post(`/rest/bug/${requestBugId}/flag`, {
    data: { flagTypeId, status: '?', requestee: ADMIN },
  });
  expect(request.status()).toBe(201);
  const vote = await user.post(`/rest/bug/${votedBugId}/vote`, { data: { count: 2 } });
  expect(vote.status()).toBe(201);
  await user.dispose();
});

test.afterAll(async ({ playwright: pw }) => {
  // Clean up the vote cast for the journey: the shared /bugs list must
  // stay in the state the voting journey expects.
  const user = await pw.request.newContext({ baseURL: API });
  await user.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  await user.delete(`/rest/bug/${votedBugId}/vote`);
  await user.dispose();
});

test('my bugs filters by personal role', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/my/bugs?role=reporter');

  await expect(page.getByRole('heading', { name: 'My bugs' })).toBeVisible();
  await expect(page.getByRole('link', { name: REPORTED_SUMMARY })).toHaveAttribute(
    'href',
    `/bugs/${reportedBugId}`,
  );
  await expect(page.getByRole('link', { name: ASSIGNED_SUMMARY })).toHaveCount(0);

  await page.getByLabel('Role').selectOption('assignee');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page.getByRole('link', { name: ASSIGNED_SUMMARY })).toHaveAttribute(
    'href',
    `/bugs/${assignedBugId}`,
  );
  await expect(page.getByRole('link', { name: REPORTED_SUMMARY })).toHaveCount(0);
});

test('my votes shows only my vote count and links to the voted bug', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/my/votes');

  await expect(page.getByRole('heading', { name: 'My votes' })).toBeVisible();
  const row = page.getByRole('row', { name: new RegExp(VOTED_SUMMARY) });
  await expect(row.getByRole('link', { name: VOTED_SUMMARY })).toHaveAttribute(
    'href',
    `/bugs/${votedBugId}`,
  );
  await expect(row.getByRole('cell', { name: '2', exact: true })).toBeVisible();
  await expect(page.getByRole('row', { name: new RegExp(ASSIGNED_SUMMARY) })).toHaveCount(0);
});

test('my requests filters requests I made from requests assigned to me', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/my/requests?role=requester');

  await expect(page.getByRole('heading', { name: 'My requests' })).toBeVisible();
  const row = page.getByRole('row', { name: new RegExp(REQUEST_SUMMARY) });
  await expect(row.getByRole('link', { name: REQUEST_SUMMARY })).toHaveAttribute(
    'href',
    `/bugs/${requestBugId}`,
  );
  await expect(row.getByRole('cell', { name: FLAG_TYPE })).toBeVisible();

  await page.getByLabel('Role').selectOption('requestee');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page.getByText('No requests match these filters.')).toBeVisible();
});

test('profile shows 16 preference controls and comment sort order and email format edits persist after reload', async ({
  page,
}) => {
  await loginAs(page, USER);
  await page.goto('/profile');

  await expect(page.getByRole('heading', { name: 'Preferences' })).toBeVisible();
  for (const label of [
    'Display quips',
    'Comment sort order',
    'After creating a bug',
    'CSV column separator',
    'Zoom text areas',
    'Add myself to CC',
    'Skin',
    'Language',
    'Quote replies',
    'Comment box position',
    'Timezone',
    'Quicksearch full text',
    'Email format',
    'Requestee CC',
    'New bugmail prefix',
    'Possible duplicates',
  ]) {
    await expect(page.getByLabel(label, { exact: true })).toBeVisible();
  }

  await page.getByLabel('Comment sort order', { exact: true }).selectOption('newest_to_oldest');
  await page.getByLabel('Email format', { exact: true }).selectOption('text_only');
  await page.getByRole('button', { name: 'Save preferences' }).click();
  await expect(page.getByText('Preferences saved.')).toBeVisible();

  await page.reload();
  await expect(page.getByLabel('Comment sort order', { exact: true })).toHaveValue(
    'newest_to_oldest',
  );
  await expect(page.getByLabel('Email format', { exact: true })).toHaveValue('text_only');
});
