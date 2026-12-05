import { expect, test } from '@playwright/test';
import { API, loginAs, PASSWORD, USER } from './helpers';

/**
 * Bug list feed journey (M4 task 65/77): the /bugs page links to the Atom, iCal
 * and RDF feeds through the web proxy, and each returns its content type.
 */

const NEEDLE = 'feed journey sentinel';

test.beforeAll(async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  expect(
    (await api.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok(),
  ).toBeTruthy();
  const bug = await api.post('/rest/bug', {
    data: { summary: NEEDLE, productId: 1, componentId: 1, versionId: 1, reporterEmail: USER },
  });
  expect(bug.status()).toBe(201);
  await api.dispose();
});

test('serves the Atom, iCal and RDF feeds for the current search', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto(`/bugs?q=${encodeURIComponent(NEEDLE)}`);

  await expect(page.getByRole('link', { name: 'Atom' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'iCalendar' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'RDF' })).toBeVisible();

  const atom = await page.request.get(
    `/api/buglist/atom?quicksearch=${encodeURIComponent(NEEDLE)}`,
  );
  expect(atom.ok()).toBeTruthy();
  expect(atom.headers()['content-type']).toContain('application/atom+xml');
  expect(await atom.text()).toContain(NEEDLE);

  const ics = await page.request.get(`/api/buglist/ics?quicksearch=${encodeURIComponent(NEEDLE)}`);
  expect(ics.ok()).toBeTruthy();
  expect(ics.headers()['content-type']).toContain('text/calendar');
  expect(await ics.text()).toContain('BEGIN:VTODO');

  const rdf = await page.request.get(`/api/buglist/rdf?quicksearch=${encodeURIComponent(NEEDLE)}`);
  expect(rdf.ok()).toBeTruthy();
  expect(rdf.headers()['content-type']).toContain('application/rdf+xml');
  expect(await rdf.text()).toContain('<bz:bugs>');
});

// ---------------------------------------------------------------------------
// Bug list sorting/pagination (moved from voting.spec.ts): /bugs sort state is
// generic bug-list behavior, including toggling the votes sort column.
// ---------------------------------------------------------------------------

test('bug list ignores unsupported sort and its direction parameter', async ({
  page,
  playwright,
}) => {
  const api = await playwright.request.newContext({ baseURL: API });
  expect(
    (await api.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok(),
  ).toBeTruthy();
  for (const suffix of ['one', 'two']) {
    const created = await api.post('/rest/bug', {
      data: {
        summary: `Invalid sort ${suffix}`,
        productId: 1,
        componentId: 1,
        versionId: 1,
        reporterEmail: USER,
      },
    });
    expect(created.status()).toBe(201);
  }
  await api.dispose();

  await loginAs(page, USER);
  await page.goto('/bugs?limit=1&sort=not-a-column&dir=desc');

  await expect(page.getByRole('heading', { name: 'Bugs', exact: true })).toBeVisible();
  await expect(page.locator('.error')).toHaveCount(0);
  await expect(page.getByRole('columnheader', { name: 'Votes', exact: true })).toBeVisible();
  const href = await page.getByRole('link', { name: 'Next', exact: true }).getAttribute('href');
  const params = new URL(href!, 'http://localhost').searchParams;
  expect(params.has('sort')).toBe(false);
  expect(params.has('dir')).toBe(false);
});

test('bug list pagination preserves valid votes sorting', async ({ page, playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  expect(
    (await api.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok(),
  ).toBeTruthy();
  for (const suffix of ['one', 'two']) {
    const created = await api.post('/rest/bug', {
      data: {
        summary: `Sorted pagination ${suffix}`,
        productId: 1,
        componentId: 1,
        versionId: 1,
        reporterEmail: USER,
      },
    });
    expect(created.status()).toBe(201);
  }
  await api.dispose();

  await loginAs(page, USER);
  await page.goto('/bugs?limit=1&offset=0&sort=votes&dir=desc');
  const href = await page.getByRole('link', { name: 'Next', exact: true }).getAttribute('href');
  const params = new URL(href!, 'http://localhost').searchParams;
  expect(params.get('limit')).toBe('1');
  expect(params.get('offset')).toBe('1');
  expect(params.get('sort')).toBe('votes');
  expect(params.get('dir')).toBe('desc');
});

test('votes sorting resets the offset and preserves search and page size', async ({ page }) => {
  await loginAs(page, USER);
  await page.goto('/bugs?limit=1&offset=1&q=Voting&sort=votes&dir=desc');
  await page.getByRole('link', { name: 'Votes', exact: true }).click();
  await expect(page).toHaveURL(/dir=asc/);

  const params = new URL(page.url()).searchParams;
  expect(params.get('sort')).toBe('votes');
  expect(params.get('dir')).toBe('asc');
  expect(params.get('q')).toBe('Voting');
  expect(params.get('limit')).toBe('1');
  expect(params.has('offset')).toBe(false);
});
