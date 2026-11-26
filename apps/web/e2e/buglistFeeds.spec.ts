import { expect, test } from '@playwright/test';
import { API, loginAs, PASSWORD, USER } from './helpers';

/**
 * Bug list feed journey (M4 task 65/77): the /bugs page links to the Atom, iCal
 * and RDF feeds through the web proxy, and each returns its content type.
 */

const NEEDLE = 'feed journey sentinel';

test.beforeAll(async ({ playwright }) => {
  const api = await playwright.request.newContext({ baseURL: API });
  expect((await api.post('/auth/login', { data: { email: USER, password: PASSWORD } })).ok()).toBeTruthy();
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

  const atom = await page.request.get(`/api/buglist/atom?quicksearch=${encodeURIComponent(NEEDLE)}`);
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
