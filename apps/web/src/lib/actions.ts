'use server';
import {
  createBugSchema,
  createProductSchema,
  GROUP_CONTROLS,
  loginSchema,
  productGroupControlSchema,
  registerSchema,
} from '@bugzilla/shared';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { api, apiAuthed, currentUser, errorMessage, SESSION_COOKIE } from './api';

const field = (form: FormData, name: string) => String(form.get(name) ?? '');
const fail = (path: string, message: string): never =>
  redirect(`${path}${path.includes('?') ? '&' : '?'}error=${encodeURIComponent(message)}`);

export async function loginAction(form: FormData) {
  const input = loginSchema.safeParse({ email: field(form, 'email'), password: field(form, 'password') });
  if (!input.success) fail('/login', 'Enter a valid email and password');
  const res = await api('/auth/login', { method: 'POST', json: input.data });
  if (!res.ok) fail('/login', errorMessage(res));
  const raw = res.headers.getSetCookie().find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  const value = raw?.split(';')[0]?.slice(SESSION_COOKIE.length + 1);
  if (!value) fail('/login', 'Login failed');
  (await cookies()).set(SESSION_COOKIE, decodeURIComponent(value!), { httpOnly: true, sameSite: 'lax', path: '/' });
  redirect('/bugs');
}

export async function logoutAction() {
  await api('/auth/logout', { method: 'POST' });
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/login');
}

export async function registerAction(form: FormData) {
  const input = registerSchema.safeParse({ email: field(form, 'email'), password: field(form, 'password') });
  if (!input.success) fail('/register', 'Enter a valid email and a password of at least 8 characters');
  const res = await api('/auth/register', { method: 'POST', json: input.data });
  if (!res.ok) fail('/register', errorMessage(res));
  redirect('/register?sent=1');
}

export async function createBugAction(form: FormData) {
  const user = await currentUser();
  if (!user) redirect('/login');
  const input = createBugSchema.safeParse({
    summary: field(form, 'summary'),
    description: field(form, 'description') || undefined,
    productId: Number(field(form, 'productId')),
    componentId: Number(field(form, 'componentId')),
    versionId: Number(field(form, 'versionId')),
    reporterEmail: user!.email,
  });
  if (!input.success) fail('/bugs/new', 'Fill in product, component, version and summary');
  const res = await apiAuthed('/rest/bug', { method: 'POST', json: input.data });
  if (!res.ok) fail('/bugs/new', errorMessage(res));
  redirect(`/bugs/${res.body.id}`);
}

export async function addCommentAction(bugId: number, form: FormData) {
  const text = field(form, 'text').trim();
  if (!text) fail(`/bugs/${bugId}`, 'Comment cannot be empty');
  const res = await apiAuthed(`/rest/bug/${bugId}/comment`, { method: 'POST', json: { text } });
  if (!res.ok) fail(`/bugs/${bugId}`, errorMessage(res));
  redirect(`/bugs/${bugId}`);
}

export async function createProductAction(form: FormData) {
  const input = createProductSchema.safeParse({ name: field(form, 'name').trim() });
  if (!input.success) fail('/admin/products', 'Name is required');
  const res = await apiAuthed('/rest/product', { method: 'POST', json: input.data });
  if (!res.ok) fail('/admin/products', errorMessage(res));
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
  if (!input.success) fail(path, 'Invalid group control');
  const res = await apiAuthed(`/rest/product/${productId}/group/${groupId}`, {
    method: 'PUT',
    json: input.data,
  });
  if (!res.ok) fail(path, errorMessage(res));
  redirect(path);
}
