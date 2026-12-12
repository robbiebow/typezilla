import { expect, test } from '@playwright/test';
import { API, loginAs, PASSWORD, USER } from './helpers';

// The list and the detail page need a seeded bug; create one like the
// other milestone specs do (and record its id), so the spec runs standalone.
let bugId: number;
test.beforeAll(async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  const login = await api.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  expect(login.ok()).toBeTruthy();
  const create = await api.post('/rest/bug', {
    data: {
      summary: 'presentation milestone bug',
      productId: 1,
      componentId: 1,
      versionId: 1,
      reporterEmail: USER,
    },
  });
  expect(create.status()).toBe(201);
  bugId = (await create.json()).id as number;
  await api.dispose();
});

test('presents a prominent result count and a dense, keyboard-accessible bug table', async ({
  page,
}) => {
  await loginAs(page, USER);

  const summary = page.locator('.bug-list-summary');
  const table = page.locator('table.bug-list');
  await expect(summary).toBeVisible();
  await expect(summary).toContainText(/of\s+\d+/);
  await expect(table).toBeVisible();

  const summaryFontSize = await summary.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).fontSize),
  );
  const cellPadding = await table
    .locator('tbody td')
    .first()
    .evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingTop));
  expect(summaryFontSize).toBeGreaterThanOrEqual(16);
  expect(cellPadding).toBeGreaterThan(0);
  expect(cellPadding).toBeLessThanOrEqual(8);

  const votes = table.getByRole('link', { name: 'Votes', exact: true });
  await votes.focus();
  await expect(votes).toBeFocused();
});

test('applies visible columns from a collapsible column picker', async ({ page }) => {
  await loginAs(page, USER);

  const picker = page.locator('details.column-picker');
  await picker.locator('summary').click();
  await expect(picker.getByRole('checkbox')).toHaveCount(23);
  const priority = picker.getByRole('checkbox', { name: 'Priority, Columns', exact: true });
  await expect(priority).toBeChecked();
  await priority.uncheck();
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page).toHaveURL(/columns=/);
  const columns = new URL(page.url()).searchParams.get('columns')?.split(',') ?? [];
  expect(columns).toContain('summary');
  expect(columns).not.toContain('priority');
  await picker.locator('summary').click();
  await expect(
    picker.getByRole('checkbox', { name: 'Priority, Columns', exact: true }),
  ).not.toBeChecked();
});

test('organizes list actions into responsive toolbars', async ({ page }) => {
  await loginAs(page, USER);

  await expect(page.locator('.bug-list-controls')).toHaveCSS('display', 'grid');
  await expect(page.locator('.mass-change-controls')).toHaveCSS('display', 'grid');
});

test('groups existing bug metadata into labelled Status, People, Tracking, and Attributes regions', async ({
  page,
}) => {
  await loginAs(page, USER);
  await page.goto(`/bugs/${bugId}`);

  const status = page.getByRole('region', { name: 'Status', exact: true });
  const people = page.getByRole('region', { name: 'People', exact: true });
  const tracking = page.getByRole('region', { name: 'Tracking', exact: true });
  const attributes = page.getByRole('region', { name: 'Attributes', exact: true });

  await expect(page.locator('.bug-metadata')).toHaveCSS('display', 'grid');
  await expect(status).toBeVisible();
  await expect(status.getByRole('heading', { name: 'Status', exact: true })).toBeVisible();
  await expect(status.locator('dt', { hasText: /^Status$/ })).toBeVisible();
  await expect(people).toBeVisible();
  await expect(people.getByRole('heading', { name: 'People', exact: true })).toBeVisible();
  await expect(people.locator('dt', { hasText: /^Reporter$/ })).toBeVisible();
  await expect(
    people.locator('dt', { hasText: /^Reporter$/ }).locator('xpath=following-sibling::dd[1]'),
  ).toContainText(USER);
  await expect(tracking).toBeVisible();
  await expect(tracking.getByRole('heading', { name: 'Tracking', exact: true })).toBeVisible();
  await expect(tracking.locator('dt', { hasText: /^Votes$/ })).toBeVisible();
  await expect(attributes).toBeVisible();
  await expect(attributes.getByRole('heading', { name: 'Attributes', exact: true })).toBeVisible();
  await expect(attributes.locator('dt', { hasText: /^Severity$/ })).toBeVisible();
  await expect(attributes.locator('dt', { hasText: /^Priority$/ })).toBeVisible();
});

test('presents structured comment headers with stable permalinks and working reply behavior', async ({
  page,
  playwright,
}) => {
  await loginAs(page, USER);

  const api = await playwright.request.newContext({ baseURL: API });
  const login = await api.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  expect(login.ok()).toBeTruthy();
  const comment = await api.post(`/rest/bug/${bugId}/comment`, {
    data: { text: 'presentation milestone comment' },
  });
  expect(comment.status()).toBe(201);
  await api.dispose();

  await page.goto(`/bugs/${bugId}`);

  const article = page.locator('article.comment').last();
  const header = article.locator('header.comment-header');
  await expect(header).toBeVisible();
  await expect(header.locator('.comment-author')).toContainText(USER);
  await expect(header.locator('time')).toHaveAttribute('datetime', /.+/);

  const articleId = await article.getAttribute('id');
  expect(articleId).toMatch(/^comment-\d+$/);
  const permalink = header.locator('a.comment-permalink');
  await expect(permalink).toHaveAttribute('href', `#${articleId}`);
  await permalink.click();
  await expect(page).toHaveURL(new RegExp(`#${articleId}$`));

  const reply = header.locator('a.comment-reply');
  await expect(reply).toBeVisible();
  const replyHref = await reply.getAttribute('href');
  expect(replyHref).toMatch(/\?reply=\d+/);
  await reply.click();
  await expect(new URL(page.url()).searchParams.get('reply')).toBe(
    replyHref!.match(/reply=(\d+)/)![1],
  );
  const composer = page.locator('form.stack').filter({
    has: page.getByRole('button', { name: 'Add comment' }),
  });
  await expect(composer.locator('textarea[name="text"]')).toHaveValue(/In reply to/);
  await expect(composer.locator('textarea[name="text"]')).toHaveValue(
    /presentation milestone comment/,
  );
});
