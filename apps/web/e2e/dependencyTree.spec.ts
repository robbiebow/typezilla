import { expect, test, type APIRequestContext } from '@playwright/test';
import { API, loginAs, PASSWORD, USER } from './helpers';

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
  return (await res.json()).id;
}

async function dependsOn(api: APIRequestContext, bug: number, blocker: number) {
  const res = await api.post(`/rest/bug/${bug}/dependency`, { data: { blockerId: blocker } });
  expect(res.status()).toBe(201);
}

test('navigates from a bug to a dependency tree and applies depth and hide-resolved controls', async ({
  page,
  playwright,
}) => {
  const api = await apiLogin(playwright);
  const root = await createBug(api, 'Tree root');
  const direct = await createBug(api, 'Open direct blocker');
  const deeper = await createBug(api, 'Open grandchild blocker');
  const resolved = await createBug(api, 'Resolved direct blocker');
  const blocked = await createBug(api, 'Directly blocked bug');
  await dependsOn(api, root, direct);
  await dependsOn(api, direct, deeper);
  await dependsOn(api, root, resolved);
  await dependsOn(api, blocked, root);
  const resolve = await api.put(`/rest/bug/${resolved}`, {
    data: { status: 'RESOLVED', resolution: 'FIXED' },
  });
  expect(resolve.ok()).toBeTruthy();
  await api.dispose();
  await loginAs(page, USER);

  await page.goto(`/bugs/${root}`);
  await page.getByRole('link', { name: 'Dependency tree' }).click();

  await expect(page).toHaveURL(`/bugs/${root}/tree`);
  await expect(page.getByRole('heading', { name: 'Depends on', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Blocks', exact: true })).toBeVisible();
  for (const [id, summary] of [
    [direct, 'Open direct blocker'],
    [deeper, 'Open grandchild blocker'],
    [resolved, 'Resolved direct blocker'],
    [blocked, 'Directly blocked bug'],
  ]) {
    await expect(page.getByRole('link', { name: new RegExp(`${id}.*${summary}`) })).toBeVisible();
  }
  await expect(page.getByText('RESOLVED FIXED', { exact: false })).toBeVisible();

  await page.getByLabel('Maximum depth').fill('1');
  await page.getByLabel('Hide resolved').check();
  await page.getByRole('button', { name: 'Apply', exact: true }).click();

  await expect(page).toHaveURL(new RegExp(`/bugs/${root}/tree\\?.*maxdepth=1`));
  await expect(page).toHaveURL(/hide_resolved=1/);
  await expect(
    page.getByRole('link', { name: new RegExp(`${direct}.*Open direct blocker`) }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: new RegExp(`${blocked}.*Directly blocked bug`) }),
  ).toBeVisible();
  await expect(page.getByText('Open grandchild blocker')).toHaveCount(0);
  await expect(page.getByText('Resolved direct blocker')).toHaveCount(0);
});
