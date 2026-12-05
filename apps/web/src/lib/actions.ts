'use server';
import {
  castVoteSchema,
  createBugSchema,
  createProductSchema,
  GROUP_CONTROLS,
  loginSchema,
  parseQuickSearch,
  quickSearchToChart,
  productGroupControlSchema,
  registerSchema,
  t,
  votePolicySchema,
} from '@typezilla/shared';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SeeAlsoUrlError, normalizeSeeAlsoUrl } from '@typezilla/shared/seeAlso';
import {
  api,
  apiAuthed,
  applicableCustomFields,
  currentUser,
  errorMessage,
  SESSION_COOKIE,
} from './api';
import { customFieldsFromForm } from './customFields';
import { TEMPLATE_FIELDS } from './bugTemplate';
import { getLocale } from './i18n';
import { whineFromForm } from './whines';

const field = (form: FormData, name: string) => String(form.get(name) ?? '');
/** A numeric form field: empty or non-numeric input becomes NaN so Zod rejects it. */
const numberField = (form: FormData, name: string) => {
  const raw = field(form, name).trim();
  return raw === '' ? NaN : Number(raw);
};
/** An optional time field present in the form: absent key returns `undefined`
 * (not sent), an empty value clears to `null`, otherwise a number.
 */
const timeField = (form: FormData, name: string): number | null | undefined => {
  if (!form.has(name)) return undefined;
  const raw = field(form, name).trim();
  return raw === '' ? null : Number(raw);
};
const fail = (path: string, message: string): never =>
  redirect(`${path}${path.includes('?') ? '&' : '?'}error=${encodeURIComponent(message)}`);

/** Copies the API's new `sid` session cookie (if any) onto the browser session. */
async function adoptSessionCookie(res: { headers: Headers }): Promise<string | undefined> {
  const raw = res.headers.getSetCookie().find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  const value = raw?.split(';')[0]?.slice(SESSION_COOKIE.length + 1);
  if (!value) return undefined;
  (await cookies()).set(SESSION_COOKIE, decodeURIComponent(value), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
  return value;
}

export async function loginAction(form: FormData) {
  const input = loginSchema.safeParse({
    email: field(form, 'email'),
    password: field(form, 'password'),
  });
  if (!input.success) fail('/login', 'error.invalidCredentials');
  const res = await api('/auth/login', { method: 'POST', json: input.data });
  // MFA-required logins continue on the dedicated two-factor step page.
  if (res.status === 401 && (res.body as { mfaRequired?: boolean })?.mfaRequired) {
    const body = res.body as { mfaToken?: string; enrollmentRequired?: boolean };
    const params = new URLSearchParams({ token: body.mfaToken ?? '' });
    if (body.enrollmentRequired) params.set('enroll', '1');
    redirect(`/login/mfa?${params.toString()}`);
  }
  if (!res.ok) {
    const locale = await getLocale();
    fail('/login', errorMessage(res, locale));
  }
  if (!(await adoptSessionCookie(res))) fail('/login', 'error.loginFailed');
  redirect('/bugs');
}

/** Starts TOTP enrollment (session or policy-guided mfaToken) and shows the secret. */
export async function mfaEnrollAction(form: FormData) {
  const mfaToken = field(form, 'mfaToken') || undefined;
  const from = field(form, 'from') || undefined;
  const res = await api('/auth/mfa/enroll', { method: 'POST', json: { mfaToken } });
  if (!res.ok) fail(mfaPath(mfaToken, from), 'login.mfaInvalid');
  const { secret, otpauthUrl } = res.body as { secret: string; otpauthUrl: string };
  const params = new URLSearchParams({ token: mfaToken ?? '', secret, url: otpauthUrl });
  if (from) params.set('from', from);
  redirect(`/login/mfa?${params.toString()}`);
}

/** Activates the pending enrollment with the current TOTP code. */
export async function mfaActivateAction(form: FormData) {
  const mfaToken = field(form, 'mfaToken') || undefined;
  const from = field(form, 'from') || undefined;
  const res = await api('/auth/mfa/activate', {
    method: 'POST',
    json: { code: field(form, 'code'), mfaToken },
  });
  if (!res.ok) {
    const params = new URLSearchParams({ token: mfaToken ?? '', error: 'login.mfaInvalid' });
    if (from) params.set('from', from);
    fail(`/login/mfa?${params.toString()}`, 'login.mfaInvalid');
  }
  // Policy-guided users must log in again with their new second factor; session users stay logged in.
  redirect(from === 'profile' ? '/profile' : '/login?mfa=activated');
}

/** Completes an MFA login with a TOTP code. */
export async function mfaVerifyAction(form: FormData) {
  const mfaToken = field(form, 'mfaToken');
  const res = await api('/auth/mfa/verify', {
    method: 'POST',
    json: { mfaToken, code: field(form, 'code') },
  });
  if (!res.ok) fail(mfaPath(mfaToken), 'login.mfaInvalid');
  if (!(await adoptSessionCookie(res))) fail(mfaPath(mfaToken), 'login.mfaInvalid');
  redirect('/bugs');
}

/** Completes an MFA login with a single-use recovery code. */
export async function mfaRecoveryAction(form: FormData) {
  const mfaToken = field(form, 'mfaToken');
  const res = await api('/auth/mfa/recovery', {
    method: 'POST',
    json: { mfaToken, code: field(form, 'code') },
  });
  if (!res.ok) fail(mfaPath(mfaToken), 'login.mfaInvalid');
  if (!(await adoptSessionCookie(res))) fail(mfaPath(mfaToken), 'login.mfaInvalid');
  redirect('/bugs');
}

/** Path of the two-factor step page for redirecting back after a failure. */
function mfaPath(mfaToken: string | undefined, from?: string): string {
  const params = new URLSearchParams({ token: mfaToken ?? '' });
  if (from) params.set('from', from);
  return `/login/mfa?${params.toString()}`;
}

export async function logoutAction() {
  await api('/auth/logout', { method: 'POST' });
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/login');
}

/** Starts impersonating the given user (admin only, enforced by the API). */
export async function impersonateAction(form: FormData) {
  const email = field(form, 'email');
  const res = await api('/auth/impersonate', { method: 'POST', json: { email } });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/admin/users', errorMessage(res, locale));
  }
  await adoptSessionCookie(res);
  redirect('/admin/users');
}

/** Stops impersonating: the API restores the admin's own session cookie. */
export async function stopImpersonatingAction() {
  const res = await api('/auth/impersonate/stop', { method: 'POST' });
  const restored = res.ok ? await adoptSessionCookie(res) : undefined;
  if (!restored) (await cookies()).delete(SESSION_COOKIE);
  redirect('/admin/users');
}

export async function registerAction(form: FormData) {
  const input = registerSchema.safeParse({
    email: field(form, 'email'),
    password: field(form, 'password'),
  });
  if (!input.success) fail('/register', 'error.invalidRegistration');
  const res = await api('/auth/register', { method: 'POST', json: input.data });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/register', errorMessage(res, locale));
  }
  redirect('/register?sent=1');
}

export async function createBugAction(form: FormData) {
  const user = await currentUser();
  if (!user) redirect('/login');
  // "Make template" never creates a bug: it bookmarks the current form state
  // as a canonical /bugs/new/template link (tokens and submit markers are
  // never carried into the bookmark).
  if (form.get('maketemplate') !== null) {
    const params = new URLSearchParams();
    for (const key of TEMPLATE_FIELDS) {
      const value = field(form, key);
      if (value !== '') params.set(key, value);
    }
    redirect(`/bugs/new/template?${params.toString()}`);
    // In production redirect() throws and stops here; a test mock does not.
    return;
  }
  const productId = Number(field(form, 'productId'));
  const format = field(form, 'format') === 'guided' ? 'guided' : 'default';
  const intList = (raw: string) =>
    raw
      .split(/[\s,]+/)
      .map((v) => Number(v.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
  const input = createBugSchema.safeParse({
    summary: field(form, 'summary'),
    description: field(form, 'description') || undefined,
    productId,
    componentId: Number(field(form, 'componentId')),
    versionId: Number(field(form, 'versionId')),
    reporterEmail: user!.email,
    alias: field(form, 'alias').trim() || undefined,
    keywords: field(form, 'keywords')
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean),
    customFields: customFieldsFromForm(form, await applicableCustomFields(productId)),
    format,
    ...(format === 'guided'
      ? {
          stepsToReproduce: field(form, 'stepsToReproduce'),
          actualResults: field(form, 'actualResults'),
          expectedResults: field(form, 'expectedResults'),
          additionalInformation: field(form, 'additionalInformation'),
        }
      : {}),
    hardware: field(form, 'hardware').trim() || undefined,
    os: field(form, 'os').trim() || undefined,
    commentIsPrivate: form.get('commentIsPrivate') === 'on',
    cc: field(form, 'cc')
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean),
    dependsOn: intList(field(form, 'dependsOn')),
    blocks: intList(field(form, 'blocks')),
  });
  if (!input.success) fail('/bugs/new', 'error.incompleteBug');
  const res = await apiAuthed('/rest/bug', { method: 'POST', json: input.data });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/bugs/new', errorMessage(res, locale));
  }
  redirect(`/bugs/${res.body.id}`);
}

export async function addCommentAction(bugId: number, form: FormData) {
  const text = field(form, 'text').trim();
  if (!text) fail(`/bugs/${bugId}`, 'error.commentEmpty');
  const workTime = timeField(form, 'workTime');
  const res = await apiAuthed(`/rest/bug/${bugId}/comment`, {
    method: 'POST',
    json: { text, ...(workTime !== undefined ? { workTime } : {}) },
  });
  if (!res.ok) {
    const locale = await getLocale();
    fail(`/bugs/${bugId}`, errorMessage(res, locale));
  }
  redirect(`/bugs/${bugId}`);
}

export async function createProductAction(form: FormData) {
  const input = createProductSchema.safeParse({ name: field(form, 'name').trim() });
  if (!input.success) fail('/admin/products', 'error.nameRequired');
  const res = await apiAuthed('/rest/product', { method: 'POST', json: input.data });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/admin/products', errorMessage(res, locale));
  }
  redirect('/admin/products');
}

const controlField = (form: FormData, name: string) => {
  const value = field(form, name);
  return (GROUP_CONTROLS as readonly string[]).includes(value) ? value : 'NA';
};

export async function saveGroupControlAction(productId: number, groupId: number, form: FormData) {
  const path = `/admin/products/${productId}/groups`;
  const input = productGroupControlSchema.safeParse({
    memberControl: controlField(form, 'memberControl'),
    otherControl: controlField(form, 'otherControl'),
    entry: form.get('entry') === 'on',
    canConfirm: form.get('canConfirm') === 'on',
    editBugs: form.get('editBugs') === 'on',
  });
  if (!input.success) fail(path, 'error.invalidGroupControl');
  const res = await apiAuthed(`/rest/product/${productId}/group/${groupId}`, {
    method: 'PUT',
    json: input.data,
  });
  if (!res.ok) {
    const locale = await getLocale();
    fail(path, errorMessage(res, locale));
  }
  redirect(path);
}

export async function addDependencyAction(bugId: number, form: FormData) {
  const blockerId = Number(field(form, 'blockerId'));
  if (!blockerId || isNaN(blockerId)) fail(`/bugs/${bugId}`, 'error.invalidBugId');
  const res = await apiAuthed(`/rest/bug/${bugId}/dependency`, {
    method: 'POST',
    json: { blockerId },
  });
  if (!res.ok) {
    const locale = await getLocale();
    fail(`/bugs/${bugId}`, errorMessage(res, locale));
  }
  redirect(`/bugs/${bugId}`);
}

export async function removeDependencyAction(bugId: number, blockerId: number) {
  await apiAuthed(`/rest/bug/${bugId}/dependency/${blockerId}`, { method: 'DELETE' });
  redirect(`/bugs/${bugId}`);
}

export async function addCcAction(bugId: number, form: FormData) {
  const email = field(form, 'email');
  if (!email) fail(`/bugs/${bugId}`, 'error.emailRequired');
  const res = await apiAuthed(`/rest/bug/${bugId}/cc`, { method: 'POST', json: { email } });
  if (!res.ok) {
    const locale = await getLocale();
    fail(`/bugs/${bugId}`, errorMessage(res, locale));
  }
  redirect(`/bugs/${bugId}`);
}

export async function removeCcAction(bugId: number, email: string) {
  await apiAuthed(`/rest/bug/${bugId}/cc/${encodeURIComponent(email)}`, { method: 'DELETE' });
  redirect(`/bugs/${bugId}`);
}

/**
 * Adds a see-also link (M3). A refused request (invalid URL, disabled
 * feature, no edit permission) returns the display message instead of
 * redirecting, so the add form keeps the entered value. A success redirects
 * so the page re-renders and reciprocal local rows are surfaced.
 */
export async function addSeeAlsoAction(bugId: number, form: FormData): Promise<{ error?: string }> {
  const locale = await getLocale();
  const rawUrl = field(form, 'url').trim();
  if (!rawUrl) return { error: t('error.seeAlsoUrlRequired', undefined, locale) };
  // Validate with the shared rule before the round-trip so the form surfaces
  // the readable reason (the REST body schema reports a raw Zod issue list).
  try {
    normalizeSeeAlsoUrl(rawUrl);
  } catch (err) {
    if (err instanceof SeeAlsoUrlError) return { error: err.message };
    throw err;
  }
  const res = await apiAuthed(`/rest/bug/${bugId}/see_also`, {
    method: 'POST',
    json: { url: rawUrl },
  });
  if (!res.ok) return { error: errorMessage(res, locale) };
  redirect(`/bugs/${bugId}`);
}

/** Removes a see-also link (M3); the stored (normalized) URL travels back. */
export async function removeSeeAlsoAction(bugId: number, url: string) {
  const res = await apiAuthed(`/rest/bug/${bugId}/see_also`, { method: 'DELETE', json: { url } });
  if (!res.ok) {
    const locale = await getLocale();
    fail(`/bugs/${bugId}`, errorMessage(res, locale));
  }
  redirect(`/bugs/${bugId}`);
}

/** Saves the caller's Bugzilla 5.2 user preferences atomically (M4 user pages). */
export async function saveUserPreferencesAction(form: FormData) {
  const locale = await getLocale();
  const res = await apiAuthed<{ data: { name: string }[] }>('/rest/setting/preferences');
  if (!res.ok || !res.body?.data) {
    fail('/profile', errorMessage(res, locale));
  }
  const values: Record<string, string> = {};
  for (const row of res.body.data) {
    const value = field(form, row.name);
    if (!value) continue;
    values[row.name] = value;
  }
  const save = await apiAuthed('/rest/setting/preferences', {
    method: 'POST',
    json: { values },
  });
  if (!save.ok) {
    const locale = await getLocale();
    fail('/profile', errorMessage(save, locale));
  }
  redirect('/profile?saved=1');
}

export async function savePreferenceAction(event: string, enabled: boolean) {
  await apiAuthed('/rest/user/preferences', { method: 'PUT', json: { event, enabled } });
  redirect('/profile');
}

/**
 * Saves the caller's full bugmail matrix atomically (M5 profile email page).
 * The server's current cell set is the authoritative surface: the form
 * supplies each cell's desired state (a checkbox is present when checked),
 * so every cell is persisted, not only the ones changed.
 */
export async function saveEmailMatrixAction(form: FormData) {
  const locale = await getLocale();
  const current = await apiAuthed<{ data: Record<string, boolean> }>('/rest/user/email-matrix');
  if (!current.ok) {
    fail('/profile/email', errorMessage(current, locale));
  }
  const cells: Record<string, boolean> = {};
  for (const cellKey of Object.keys(current.body.data)) {
    cells[cellKey] = form.get(`email-${cellKey.replace(':', '-')}`) === 'on';
  }
  const save = await apiAuthed('/rest/user/email-matrix', { method: 'PUT', json: { cells } });
  if (!save.ok) {
    fail('/profile/email', errorMessage(save, locale));
  }
  redirect('/profile/email?saved=1');
}

/** Saves email_format/timezone/bugmail_delivery through the user preferences API. */
export async function saveEmailSettingsAction(form: FormData) {
  const locale = await getLocale();
  const values: Record<string, string> = {};
  for (const name of ['email_format', 'timezone', 'bugmail_delivery']) {
    const value = field(form, name);
    if (value) values[name] = value;
  }
  const save = await apiAuthed('/rest/setting/preferences', { method: 'POST', json: { values } });
  if (!save.ok) {
    fail('/profile/email', errorMessage(save, locale));
  }
  redirect('/profile/email?saved=1');
}

export async function removeWatchAction(userId: number) {
  await apiAuthed(`/rest/user/watch/${userId}`, { method: 'DELETE' });
  redirect('/profile');
}

/** Subscribes the session user to all bugmail of a component (M5 component watch). */
export async function addComponentWatchAction(form: FormData) {
  const componentId = Number(numberField(form, 'componentId'));
  const res = await apiAuthed('/rest/user/component-watch', {
    method: 'POST',
    json: { componentId, flagRequestsOnly: form.get('flagRequestsOnly') === '1' },
  });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/profile/watch', errorMessage(res, locale));
  }
  redirect('/profile/watch');
}

export async function removeComponentWatchAction(componentId: number) {
  await apiAuthed(`/rest/user/component-watch/${componentId}`, { method: 'DELETE' });
  redirect('/profile/watch');
}

export async function createSavedSearchAction(form: FormData) {
  const name = field(form, 'name');
  const q = field(form, 'q');
  const isShared = form.get('isShared') === '1';
  if (!name) fail('/saved-searches', 'error.nameRequired');
  // Each quicksearch clause becomes its own AND-ed group; a malformed query is a
  // normal form error, never a 500 envelope.
  let chart!: ReturnType<typeof quickSearchToChart>;
  try {
    chart = quickSearchToChart(parseQuickSearch(q));
  } catch {
    fail('/saved-searches', 'error.invalidSavedSearch');
  }
  const res = await apiAuthed('/rest/saved-search', {
    method: 'POST',
    json: { name, chart, isShared },
  });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/saved-searches', errorMessage(res, locale));
  }
  redirect('/saved-searches');
}

export async function deleteSavedSearchAction(id: number) {
  const res = await apiAuthed(`/rest/saved-search/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 403 && res.status !== 404) {
    const locale = await getLocale();
    fail('/saved-searches', errorMessage(res, locale));
  }
  redirect('/saved-searches');
}

export async function createWhineAction(form: FormData) {
  const res = await apiAuthed('/rest/whine', { method: 'POST', json: whineFromForm(form) });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/whines', errorMessage(res, locale));
  }
  redirect('/whines');
}

export async function deleteWhineAction(id: number) {
  const res = await apiAuthed(`/rest/whine/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 403 && res.status !== 404) {
    const locale = await getLocale();
    fail('/whines', errorMessage(res, locale));
  }
  redirect('/whines');
}

export async function editCommentAction(bugId: number, commentId: number, form: FormData) {
  const text = field(form, 'text');
  if (!text) fail(`/bugs/${bugId}`, 'error.commentTextEmpty');
  const res = await apiAuthed(`/rest/bug/${bugId}/comment/${commentId}`, {
    method: 'PUT',
    json: { text },
  });
  if (!res.ok) {
    const locale = await getLocale();
    fail(`/bugs/${bugId}`, errorMessage(res, locale));
  }
  redirect(`/bugs/${bugId}`);
}

/** Full-replacement tag editor: the comma-separated list replaces the comment's tags. */
export async function tagCommentAction(bugId: number, commentId: number, form: FormData) {
  const tags = field(form, 'tags')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
  const res = await apiAuthed(`/rest/bug/${bugId}/comment/${commentId}`, {
    method: 'PUT',
    json: { tags },
  });
  if (!res.ok) {
    const locale = await getLocale();
    fail(`/bugs/${bugId}`, errorMessage(res, locale));
  }
  redirect(`/bugs/${bugId}`);
}

export async function createFlagTypeAction(form: FormData) {
  const name = field(form, 'name');
  const description = field(form, 'description');
  if (!name) fail('/admin/flag-types', 'error.nameRequired');
  const res = await apiAuthed('/rest/flag-type', { method: 'POST', json: { name, description } });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/admin/flag-types', errorMessage(res, locale));
  }
  redirect('/admin/flag-types');
}

export async function updateFlagTypeAction(form: FormData) {
  const id = Number(field(form, 'id'));
  const json = {
    sortkey: Number(field(form, 'sortkey') || 0),
    ccList: field(form, 'ccList'),
    isRequesteeEnabled: form.get('isRequesteeEnabled') === 'on',
  };
  const res = await apiAuthed(`/rest/flag-type/${id}`, { method: 'PATCH', json });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/admin/flag-types', errorMessage(res, locale));
  }
  redirect('/admin/flag-types');
}

export async function toggleObsoleteAction(
  bugId: number,
  attachmentId: number,
  isObsolete: boolean,
) {
  const res = await apiAuthed(`/rest/attachment/${attachmentId}`, {
    method: 'PUT',
    json: { isObsolete },
  });
  if (!res.ok) {
    const locale = await getLocale();
    fail(`/bugs/${bugId}`, errorMessage(res, locale));
  }
  redirect(`/bugs/${bugId}`);
}

/** The rendered bug values the action diffs the status/resolution/duplicate triple against. */
export interface EditBugSnapshot {
  id: number;
  productId: number;
  componentId: number;
  versionId: number;
  status: string;
  resolution: string | null;
  duplicateOfId: number | null;
  /** Rendered version for mid-air protection (from GET /rest/bug/:id). */
  deltaTs?: string;
  updateToken?: string;
}

export async function updateBugAction(bug: EditBugSnapshot, form: FormData) {
  const milestone = field(form, 'targetMilestoneId');
  const estimatedTime = timeField(form, 'estimatedTime');
  const remainingTime = timeField(form, 'remainingTime');
  const comment = field(form, 'comment').trim();
  const productId = Number(field(form, 'productId')) || bug.productId;
  const componentId = Number(field(form, 'componentId')) || bug.componentId;
  const versionId = Number(field(form, 'versionId')) || bug.versionId;
  const json: Record<string, unknown> = {
    assigneeEmail: field(form, 'assigneeEmail').trim() || null,
    qaContactEmail: field(form, 'qaContactEmail').trim() || null,
    whiteboard: field(form, 'whiteboard') || null,
    targetMilestoneId: milestone ? Number(milestone) : null,
    customFields: customFieldsFromForm(form, await applicableCustomFields(productId), {
      mode: 'update',
    }),
    ...(estimatedTime !== undefined ? { estimatedTime } : {}),
    ...(remainingTime !== undefined ? { remainingTime } : {}),
  };
  // The taxonomy triple travels only when it differs from the rendered values:
  // a move sends all three (they cascade together), and an unrelated edit skips
  // the server's three tuple-consistency queries.
  if (productId !== bug.productId) json.productId = productId;
  if (componentId !== bug.componentId) json.componentId = componentId;
  if (versionId !== bug.versionId) json.versionId = versionId;
  // Status/resolution/duplicateOfId travel only when they differ from the
  // rendered values: a reopen must not re-submit the pair the server would
  // clear anyway, and an unchanged pair must stay a no-op.
  const status = field(form, 'status');
  if (status && status !== bug.status) json.status = status;
  const resolution = field(form, 'resolution') || null;
  if (resolution !== bug.resolution) json.resolution = resolution;
  const duplicateRaw = field(form, 'duplicateOfId').trim();
  const duplicateOfId = duplicateRaw ? Number(duplicateRaw) : null;
  if (duplicateOfId !== bug.duplicateOfId) json.duplicateOfId = duplicateOfId;
  if (comment) json.comment = comment;
  // The rendered version travels with the update so the server can detect a
  // mid-air change (delta_ts + token must match the current bug version).
  if (bug.deltaTs !== undefined && bug.updateToken !== undefined) {
    json.delta_ts = bug.deltaTs;
    json.token = bug.updateToken;
  }
  const res = await apiAuthed(`/rest/bug/${bug.id}`, { method: 'PUT', json });
  if (!res.ok) {
    // A mid-air collision carries the bug's fresh version; bounce back with
    // the submitted delta so the page can warn and rebase the edit.
    if (
      res.status === 409 &&
      (res.body as { code?: string } | null)?.code === 'midair_collision' &&
      bug.deltaTs !== undefined
    ) {
      redirect(`/bugs/${bug.id}?midair=${encodeURIComponent(bug.deltaTs)}`);
    }
    const locale = await getLocale();
    fail(`/bugs/${bug.id}`, errorMessage(res, locale));
  }
  redirect(`/bugs/${bug.id}`);
}

export async function createKeywordAction(form: FormData) {
  const name = field(form, 'name').trim();
  if (!name) fail('/admin/keywords', 'error.nameRequired');
  const res = await apiAuthed('/rest/keyword', { method: 'POST', json: { name } });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/admin/keywords', errorMessage(res, locale));
  }
  redirect('/admin/keywords');
}

export async function createCustomFieldAction(form: FormData) {
  const name = field(form, 'name').trim();
  const label = field(form, 'label').trim();
  const type = field(form, 'type');
  if (!name || !label) fail('/admin/custom-fields', 'error.nameAndLabelRequired');
  const productIds = form
    .getAll('productIds')
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0);
  const json: Record<string, unknown> = {
    name,
    label,
    type,
    isRequired: form.get('isRequired') === 'on',
    enterBug: form.get('enterBug') === 'on',
    isMailhead: form.get('isMailhead') === 'on',
    isBuglist: form.get('isBuglist') === 'on',
    productIds,
  };
  if (type === 'SELECT' || type === 'MULTI_SELECT') {
    json.options = field(form, 'options')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)
      .map((value) => ({ value }));
  }
  const res = await apiAuthed('/rest/field/custom', { method: 'POST', json });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/admin/custom-fields', errorMessage(res, locale));
  }
  redirect('/admin/custom-fields');
}

/** Sets the caller's vote count on a bug (M5); budget errors surface the server message. */
export async function saveVoteAction(bugId: number, form: FormData) {
  const input = castVoteSchema.safeParse({ count: numberField(form, 'count') });
  if (!input.success) fail(`/bugs/${bugId}`, 'error.invalidVoteCount');
  const res = await apiAuthed(`/rest/bug/${bugId}/vote`, { method: 'POST', json: input.data });
  if (!res.ok) {
    const locale = await getLocale();
    fail(`/bugs/${bugId}`, errorMessage(res, locale));
  }
  redirect(`/bugs/${bugId}`);
}

/** Idempotently removes the caller's own vote (M5). */
export async function removeVoteAction(bugId: number) {
  const res = await apiAuthed(`/rest/bug/${bugId}/vote`, { method: 'DELETE' });
  if (!res.ok) {
    const locale = await getLocale();
    fail(`/bugs/${bugId}`, errorMessage(res, locale));
  }
  redirect(`/bugs/${bugId}`);
}

/** Saves a product's vote policy (M5) via the hidden admin `PUT /rest/product/:id`. */
export async function saveVotePolicyAction(productId: number, form: FormData) {
  const input = votePolicySchema.safeParse({
    votesPerUser: numberField(form, 'votesPerUser'),
    votesToConfirm: numberField(form, 'votesToConfirm'),
  });
  if (!input.success) fail('/admin/products', 'error.invalidVoteCounts');
  const res = await apiAuthed(`/rest/product/${productId}`, { method: 'PUT', json: input.data });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/admin/products', errorMessage(res, locale));
  }
  redirect('/admin/products');
}

export async function setCustomFieldActiveAction(id: number, isActive: boolean) {
  const res = await apiAuthed(`/rest/field/custom/${id}`, { method: 'PUT', json: { isActive } });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/admin/custom-fields', errorMessage(res, locale));
  }
  redirect('/admin/custom-fields');
}

/** Saves one system parameter via the admin REST surface (task 33). */
export async function setParamAction(form: FormData) {
  const name = field(form, 'name');
  // Unchecked boolean checkboxes submit no `value`; treat that as '0'.
  const value = form.has('value') ? field(form, 'value') : '0';
  const res = await apiAuthed(`/rest/param/${encodeURIComponent(name)}`, {
    method: 'PUT',
    json: { value },
  });
  if (!res.ok) {
    const locale = await getLocale();
    fail('/admin/params', errorMessage(res, locale));
  }
  redirect('/admin/params');
}

/** Sends an admin CRUD request and returns to `back`, surfacing API errors. */
async function adminCrud(
  back: string,
  path: string,
  method: 'POST' | 'PUT' | 'DELETE',
  json?: unknown,
) {
  const res = await apiAuthed(path, { method, json });
  if (!res.ok) {
    const locale = await getLocale();
    fail(back, errorMessage(res, locale));
  }
  redirect(back);
}

const optionalNumber = (form: FormData, name: string) => {
  const n = numberField(form, name);
  return Number.isNaN(n) ? 0 : n;
};

export async function createClassificationAction(form: FormData) {
  await adminCrud('/admin/classifications', '/rest/classification', 'POST', {
    name: field(form, 'name'),
    sortKey: optionalNumber(form, 'sortKey'),
  });
}

export async function createComponentAction(productId: number, form: FormData) {
  await adminCrud(`/admin/products/${productId}`, `/rest/product/${productId}/component`, 'POST', {
    name: field(form, 'name'),
    defaultAssignee: field(form, 'defaultAssignee'),
    defaultQaContact: field(form, 'defaultQaContact') || null,
    ccList: field(form, 'ccList')
      .split(/[\s,]+/)
      .filter(Boolean),
    sortKey: optionalNumber(form, 'sortKey'),
    isActive: true,
  });
}

export async function createProductChildAction(
  productId: number,
  kind: 'version' | 'milestone',
  form: FormData,
) {
  await adminCrud(`/admin/products/${productId}`, `/rest/product/${productId}/${kind}`, 'POST', {
    name: field(form, 'name'),
    sortKey: optionalNumber(form, 'sortKey'),
    isActive: true,
  });
}

export async function saveProductSettingsAction(productId: number, form: FormData) {
  await adminCrud(`/admin/products/${productId}`, `/rest/product/${productId}`, 'PUT', {
    classificationId: numberField(form, 'classificationId'),
    allowsUnconfirmed: form.has('allowsUnconfirmed'),
    defaultMilestone: field(form, 'defaultMilestone') || null,
  });
}

/** Toggles the session user's per-series subscription (M4 charts). */
export async function toggleSeriesSubscriptionAction(form: FormData) {
  const seriesId = Number(field(form, 'seriesId'));
  const lines = field(form, 'lines');
  const query = lines ? `?lines=${encodeURIComponent(lines)}` : '';
  if (!Number.isInteger(seriesId) || seriesId <= 0) redirect(`/charts${query}`);
  const subscribed = field(form, 'subscribed') === '1';
  const res = await apiAuthed(`/rest/series/${seriesId}/subscription`, {
    method: subscribed ? 'DELETE' : 'POST',
  });
  if (!res.ok) {
    const locale = await getLocale();
    fail(`/charts${query}`, errorMessage(res, locale));
  }
  redirect(`/charts${query}`);
}
