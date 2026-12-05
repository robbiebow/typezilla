import { expect, test, type APIRequestContext } from '@playwright/test';
import { API, ADMIN, loginAs, PASSWORD, USER } from './helpers';

const PATCH_FIRST = '--- a/file.txt\n+++ b/file.txt\n@@ -1 +1 @@\n-base\n+first\n';
const PATCH_LATEST = '--- a/file.txt\n+++ b/file.txt\n@@ -1 +1 @@\n-first\n+latest\n';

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
  return (await res.json()).id;
}

async function uploadPatch(
  api: APIRequestContext,
  bugId: number,
  filename: string,
  content: string,
  description: string,
  isPrivate = false,
): Promise<number> {
  const multipart: Record<string, string | { name: string; mimeType: string; buffer: Buffer }> = {
    data: { name: filename, mimeType: 'text/plain', buffer: Buffer.from(content) },
    ispatch: '1',
    description,
  };
  if (isPrivate) multipart.is_private = '1';
  const res = await api.post(`/rest/bug/${bugId}/attachment`, { multipart });
  expect(res.status()).toBe(201);
  return (await res.json()).id;
}

/** Makes USER an insider: an admin points `insidergroup` at a fresh group and grants membership. */
async function makeInsider(adminApi: APIRequestContext): Promise<void> {
  const insiderGroup = `insider-e2e-${Date.now()}`;
  expect(
    (await adminApi.put('/rest/param/insidergroup', { data: { value: insiderGroup } })).ok(),
  ).toBeTruthy();
  const group = await adminApi.post('/groups', { data: { name: insiderGroup } });
  expect(group.status()).toBe(201);
  const { data: users } = await (
    await adminApi.get('/rest/user-admin?search=user@example.com')
  ).json();
  const userId = users.find((user: { email: string }) => user.email === USER).id;
  expect(
    (
      await adminApi.post(`/groups/${(await group.json()).id}/members`, { data: { userId } })
    ).status(),
  ).toBe(201);
}

test('attachment page shows metadata, raw patch, previous revision, and obsolete/private badges', async ({
  page,
  playwright,
}) => {
  const api = await apiLogin(playwright, USER);
  const adminApi = await apiLogin(playwright, ADMIN);
  const restore = async () => {
    // Restore the default insider group so later specs in the run are unaffected.
    await adminApi.put('/rest/param/insidergroup', { data: { value: '' } });
    await api.dispose();
    await adminApi.dispose();
  };
  try {
    await makeInsider(adminApi);
    const bug = await createBug(api, 'Attachment page bug');
    // Upload order: the private revision is the oldest, `first` the middle, so
    // `latest`'s immediately older sibling is `first` (newest-first selection).
    const privateId = await uploadPatch(
      api,
      bug,
      'secret.patch',
      PATCH_LATEST,
      'Secret revision',
      true,
    );
    const firstId = await uploadPatch(api, bug, 'first.patch', PATCH_FIRST, 'First revision');
    const latestId = await uploadPatch(api, bug, 'latest.patch', PATCH_LATEST, 'Second revision');
    expect(
      (await api.put(`/rest/attachment/${firstId}`, { data: { isObsolete: true } })).ok(),
    ).toBeTruthy();

    await loginAs(page, USER);

    // Latest revision: metadata, raw patch text, and the previous-revision marker.
    await page.goto(`/attachments/${latestId}`);
    await expect(page.locator('h1')).toContainText('latest.patch');
    await expect(page.locator('h1')).not.toContainText('(obsolete)');
    await expect(page.locator('h1 a').first()).toHaveAttribute(
      'href',
      `/api/attachment/${latestId}`,
    );
    await expect(page.getByText('Second revision', { exact: true })).toBeVisible();
    await expect(page.locator('dd').filter({ hasText: USER })).toBeVisible();
    await expect(
      page.getByText(`text/plain (${Buffer.byteLength(PATCH_LATEST)} bytes)`),
    ).toBeVisible();
    await expect(page.locator(`dd a[href="/bugs/${bug}"]`)).toHaveText(String(bug));
    await expect(page.locator('pre')).toContainText('+latest');
    await expect(page.locator('pre')).not.toContainText('-base');
    await expect(page.getByRole('listitem').filter({ hasText: 'first.patch' })).toHaveText(
      /first\.patch \(obsolete\) — previous revision/,
    );

    // Obsolete revision: the badge appears in the heading.
    await page.goto(`/attachments/${firstId}`);
    await expect(page.locator('h1')).toContainText('(obsolete)');
    await expect(page.locator('pre')).toContainText('+first');

    // Private revision: the badge appears in the heading for an insider.
    await page.goto(`/attachments/${privateId}`);
    await expect(page.locator('h1')).toContainText('(private)');
    await expect(page.locator('pre')).toContainText('+latest');
  } finally {
    await restore();
  }
});
