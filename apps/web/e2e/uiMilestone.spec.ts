import { expect, test } from '@playwright/test';
import { API, loginAs, PASSWORD, USER } from './helpers';

const NEEDLE = 'ui milestone needle';
const OPEN_SUMMARY = `${NEEDLE} open`;
const CLOSED_SUMMARY = `${NEEDLE} closed`;
let openId: number;
let closedId: number;

test.beforeAll(async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  const login = await api.post('/auth/login', { data: { email: USER, password: PASSWORD } });
  expect(login.ok()).toBeTruthy();

  const create = async (summary: string, status?: 'RESOLVED') => {
    const response = await api.post('/rest/bug', {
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
    expect(response.status()).toBe(201);
    return (await response.json()).id as number;
  };

  openId = await create(OPEN_SUMMARY);
  closedId = await create(CLOSED_SUMMARY, 'RESOLVED');
  await api.dispose();
});

test.beforeEach(async ({ page }) => {
  await loginAs(page, USER);
});

test('header quick search finds a bug and keeps narrow navigation usable', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`/bugs/${openId}`);

  const search = page.locator('nav.nav').getByRole('searchbox', { name: 'Quick search' });
  await search.fill(OPEN_SUMMARY);
  await search.press('Enter');

  await expect(page).toHaveURL(/\/bugs\?q=/);
  await expect(new URL(page.url()).searchParams.get('q')).toBe(OPEN_SUMMARY);
  await expect(page.getByText(OPEN_SUMMARY, { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Bugs', exact: true })).toBeVisible();
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test('Open, Closed, and All select the correct bugs and preserve URL state', async ({ page }) => {
  await page.goto(`/bugs?q=${encodeURIComponent(NEEDLE)}&offset=50`);

  await page.getByRole('link', { name: 'Open', exact: true }).click();
  await expect(page).toHaveURL(/chart=/);
  let params = new URL(page.url()).searchParams;
  expect(params.has('q')).toBe(false);
  expect(params.has('offset')).toBe(false);
  expect(params.get('chart')).toContain('UNCONFIRMED');
  await expect(page.getByText(OPEN_SUMMARY, { exact: true })).toBeVisible();
  await expect(page.getByText(CLOSED_SUMMARY, { exact: true })).toHaveCount(0);
  const atomHref = await page.getByRole('link', { name: 'Atom', exact: true }).getAttribute('href');
  expect(new URL(atomHref!, 'http://localhost').searchParams.get('chart')).toBe(
    params.get('chart'),
  );

  await page.getByRole('link', { name: 'Closed', exact: true }).click();
  await page.waitForFunction(() =>
    decodeURIComponent(new URL(location.href).searchParams.get('chart') ?? '').includes('RESOLVED'),
  );
  params = new URL(page.url()).searchParams;
  expect(params.has('q')).toBe(false);
  expect(params.has('offset')).toBe(false);
  expect(params.get('chart')).toContain('RESOLVED');
  await expect(page.getByText(CLOSED_SUMMARY, { exact: true })).toBeVisible();
  await expect(page.getByText(OPEN_SUMMARY, { exact: true })).toHaveCount(0);

  await page.getByRole('link', { name: 'All', exact: true }).click();
  await page.waitForFunction(() => !new URL(location.href).searchParams.has('chart'));
  params = new URL(page.url()).searchParams;
  // Open/Closed remove the quicksearch text from the URL by design, so no q is
  // known at this point; "All" drops the chart filter and shows every bug.
  expect(params.has('q')).toBe(false);
  expect(params.has('chart')).toBe(false);
  await expect(page.getByText(OPEN_SUMMARY, { exact: true })).toBeVisible();
  await expect(page.getByText(CLOSED_SUMMARY, { exact: true })).toBeVisible();
});

test('supported headers sort ascending, toggle direction, and reset offset', async ({ page }) => {
  await page.goto(`/bugs?q=${encodeURIComponent(NEEDLE)}&sort=summary&dir=asc&offset=1`);
  const idHeader = page.getByRole('link', { name: 'ID', exact: true });

  await idHeader.click();
  await expect(page).toHaveURL(/sort=id/);
  let params = new URL(page.url()).searchParams;
  expect(params.get('sort')).toBe('id');
  expect(params.get('dir')).toBe('asc');
  expect(params.get('q')).toBe(NEEDLE);
  expect(params.has('offset')).toBe(false);
  await expect(page.locator('tbody tr td:nth-child(2) a')).toHaveText([
    String(Math.min(openId, closedId)),
    String(Math.max(openId, closedId)),
  ]);

  await idHeader.click();
  await expect(page).toHaveURL(/dir=desc/);
  params = new URL(page.url()).searchParams;
  expect(params.get('sort')).toBe('id');
  expect(params.get('dir')).toBe('desc');
  expect(params.has('offset')).toBe(false);
  await expect(page.locator('tbody tr td:nth-child(2) a')).toHaveText([
    String(Math.max(openId, closedId)),
    String(Math.min(openId, closedId)),
  ]);

  await page.getByRole('link', { name: 'Votes', exact: true }).click();
  await expect(page).toHaveURL(/sort=votes/);
  params = new URL(page.url()).searchParams;
  expect(params.get('sort')).toBe('votes');
  expect(params.get('dir')).toBe('desc');
  expect(params.has('offset')).toBe(false);
});
