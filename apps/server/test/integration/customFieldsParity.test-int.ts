/**
 * M2 task 29 (pv3-019-parallel-plan): Bugzilla 5.2 custom-field parity. RED specification
 * for the builder (task 38). The contract, mirroring Bugzilla 5.2 `fielddefs` exactly:
 *
 * 1. Real 5.2 custom types. Bugzilla's custom-field types are Free Text, Large Text
 *    (FIELD_TYPE_TEXTAREA), Drop Down, Multi-Select, Date, Bug ID (FIELD_TYPE_BUG_ID) and
 *    Bug URLs (FIELD_TYPE_BUG_URLS). BOOLEAN/KEYWORDS are NOT real Bugzilla custom-field
 *    types, so no behavior for them is specified here (and none may be invented — the
 *    `fielddefs` source columns stay exactly the real 5.2 set, below).
 *    - `LARGE_TEXT`: a textarea field whose value round-trips beyond the TEXT bound
 *      (65,535 characters).
 *    - `BUG_ID`: an integer referencing an existing bug; a non-bug value is a 400 naming
 *      the field.
 *    - `BUG_URLS`: a list of http(s) URLs; a non-URL entry is a 400 naming the field.
 *    - Import shape: SOURCE_COLUMNS.fielddefs covers every real 5.2 column from
 *      test/fidelity/bz52-full.sql (`id, name, type, custom, description, long_desc,
 *      mailhead, sortkey, obsolete, enter_bug, buglist, visibility_field_id, value_field_id,
 *      reverse_desc, is_mandatory, is_numeric`).
 *
 * 2. `visibility_field_id` / `value_field_id` (5.2 column names): Bugzilla 5.2
 *    `Bugzilla::Field::_check_value_field_id` names ANOTHER FIELD-DEFINITION ROW, not an
 *    option: `value_field_id REFERENCES fielddefs(id)`, and `value_field` returns a
 *    `Bugzilla::Field`. A set `value_field_id` must be a SELECT field and may not be the
 *    field itself. `visibility_field_id` likewise names a SELECT field-definition row.
 *    A field that is controlled by another select field only appears and validates on a
 *    bug whose controlling field currently holds a value that the controlled field lists
 *    in `value_control_field_id`; setting it otherwise is a 400 naming the controlled
 *    field. `visibility_values` selects which controller options show the field; when a
 *    field sets `visibility_field_id` but no values, it is visible for every value of
 *    the controller.
 *
 * 3. `enter_bug`, `mailhead`, `buglist` and `sortkey` (5.2 columns, admin input camelCase
 *    `enterBug`, `isMailhead`, `isBuglist`):
 *    - enter_bug: a field with enterBug=false is not on the bug entry form — setting it at
 *      bug creation is a 400 naming the field; it is settable after entry via update.
 *      GET /rest/field/custom/applicable lists only enter_bug fields for the entry form.
 *    - mailhead: a field flagged mailhead renders in the bugmail header form
 *      (`cf_x: newValue`, no arrow) ahead of non-mailhead custom-field change lines,
 *      which keep the diff form (`old → new`).
 *    - buglist: a cf_* column is accepted by the bug list only when the field is flagged
 *      isBuglist; otherwise it is an unknown column (400).
 *    - sortkey: the admin field list and the applicable list are ordered by sortkey.
 *
 * Admin authorization: the custom-field admin routes stay admin-only (401 anonymous,
 * 403 authenticated non-admin), including for the new attributes.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { SOURCE_COLUMNS } from '../../src/import/source/columns';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { updateBug } from '../../src/repositories/bugRepository';
import { invalidate } from '../../src/repositories/customFieldRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  invalidate();
  clearSentMails();
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function authed(admin: boolean) {
  const user = await createUser();
  if (admin) {
    const group =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(user.id, group.id);
  }
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

async function adminPost(data: Record<string, unknown>) {
  return app.inject({
    method: 'POST',
    url: '/rest/field/custom',
    headers: await authed(true),
    payload: data,
  });
}

async function newBugBody(t: Awaited<ReturnType<typeof createTaxonomy>>) {
  return {
    summary: 'parity bug',
    productId: t.product.id,
    componentId: t.component.id,
    versionId: t.version.id,
    reporterEmail: 'reporter@example.com',
    description: 'd',
    severity: 'minor',
    priority: 'P3',
    op_sys: 'Linux',
    hardware: 'PC',
  };
}

const LARGE = 'x'.repeat(70_000);

describe('task 29: real 5.2 custom-field types', () => {
  it('accepts LARGE_TEXT and stores a value beyond the TEXT bound', async () => {
    const t = await createTaxonomy();
    const create = await adminPost({ name: 'cf_notes', label: 'Notes', type: 'LARGE_TEXT' });
    expect(create.statusCode).toBe(201);
    expect(create.json().type).toBe('LARGE_TEXT');

    const headers = await authed(false);
    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_notes: LARGE } },
    });
    expect(res.statusCode).toBe(201);
    const get = await app.inject({ method: 'GET', url: `/rest/bug/${res.json().id}`, headers });
    expect(get.statusCode).toBe(200);
    expect(get.json().customFields.cf_notes).toBe(LARGE);
  });

  it('BUG_ID accepts an existing bug id and rejects a non-bug', async () => {
    const t = await createTaxonomy();
    const target = await insertBug(t);
    await adminPost({ name: 'cf_master', label: 'Master', type: 'BUG_ID' });

    const headers = await authed(false);
    const ok = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_master: target.id } },
    });
    expect(ok.statusCode).toBe(201);
    const okGet = await app.inject({ method: 'GET', url: `/rest/bug/${ok.json().id}`, headers });
    expect(okGet.json().customFields.cf_master).toBe(target.id);

    const bad = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_master: 99_999_999 } },
    });
    expect(bad.statusCode).toBe(400);
    expect(bad.json().message).toContain('cf_master');
  });

  it('BUG_URLS accepts a list of http(s) URLs and rejects a non-URL entry', async () => {
    const t = await createTaxonomy();
    await adminPost({ name: 'cf_links', label: 'Links', type: 'BUG_URLS' });

    const headers = await authed(false);
    const ok = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: {
        ...(await newBugBody(t)),
        customFields: { cf_links: ['https://x.example/1', 'http://y.example/2'] },
      },
    });
    expect(ok.statusCode).toBe(201);
    const okGet = await app.inject({ method: 'GET', url: `/rest/bug/${ok.json().id}`, headers });
    expect(okGet.json().customFields.cf_links).toEqual([
      'https://x.example/1',
      'http://y.example/2',
    ]);

    const bad = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_links: ['not a url'] } },
    });
    expect(bad.statusCode).toBe(400);
    expect(bad.json().message).toContain('cf_links');
  });
});

describe('task 29: import shape of fielddefs', () => {
  it('reads every real Bugzilla 5.2 fielddefs column (and invents none)', async () => {
    // Ground truth: test/fidelity/bz52-full.sql CREATE TABLE `fielddefs`.
    expect([...SOURCE_COLUMNS.fielddefs].sort()).toEqual(
      [
        'id',
        'name',
        'type',
        'custom',
        'description',
        'long_desc',
        'mailhead',
        'sortkey',
        'obsolete',
        'enter_bug',
        'buglist',
        'visibility_field_id',
        'value_field_id',
        'reverse_desc',
        'is_mandatory',
        'is_numeric',
      ].sort(),
    );
  });
});

describe('task 29: visibility_field and value_field', () => {
  async function mkController() {
    const res = await adminPost({
      name: 'cf_ctrl',
      label: 'Controller',
      type: 'SELECT',
      options: [{ value: 'A' }, { value: 'B' }],
    });
    expect(res.statusCode).toBe(201);
    return res.json();
  }

  // Bugzilla 5.2: fielddefs.value_field_id REFERENCES fielddefs(id). It names a field
  // definition, so a 5.2 import (and admin input) carries a field id, never an option id.
  it('accepts another select field as valueFieldId and stores the field id', async () => {
    const ctrl = await mkController();
    const decider = await adminPost({
      name: 'cf_decider',
      label: 'Decider',
      type: 'SELECT',
      options: [{ value: 'D' }],
    });
    expect(decider.statusCode).toBe(201);

    const res = await adminPost({
      name: 'cf_kid',
      label: 'Kid',
      type: 'SELECT',
      options: [{ value: 'X' }, { value: 'Y' }],
      visibilityFieldId: ctrl.id,
      valueFieldId: decider.json().id,
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().visibilityFieldId).toBe(ctrl.id);
    expect(res.json().valueFieldId).toBe(decider.json().id);

    // The column's FK must resolve to a CustomField row, which is what makes a stored value
    // meaningful: an option id would have no CustomField to match.
    const target = await prisma.customField.findUnique({ where: { id: res.json().valueFieldId } });
    expect(target?.name).toBe('cf_decider');
  });

  it('keeps valueFieldId independent of visibilityFieldId', async () => {
    const ctrl = await mkController();
    const decider = await adminPost({
      name: 'cf_decider',
      label: 'Decider',
      type: 'SELECT',
      options: [{ value: 'D' }],
    });
    expect(decider.statusCode).toBe(201);
    const res = await adminPost({
      name: 'cf_kid2',
      label: 'Kid2',
      type: 'TEXT',
      visibilityFieldId: ctrl.id,
      valueFieldId: decider.json().id,
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().valueFieldId).toBe(decider.json().id);
  });

  it('rejects a valueFieldId that is not a field definition', async () => {
    const ctrl = await mkController();
    const res = await adminPost({
      name: 'cf_kid3',
      label: 'Kid3',
      type: 'TEXT',
      visibilityFieldId: ctrl.id,
      valueFieldId: 99_999_999,
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().message).toMatch(/value/i);
  });

  it('rejects a valueFieldId that is not a select field', async () => {
    const ctrl = await mkController();
    const plain = await adminPost({
      name: 'cf_plain_v',
      label: 'Plain',
      type: 'TEXT',
      visibilityFieldId: ctrl.id,
    });
    expect(plain.statusCode).toBe(201);
    const res = await adminPost({
      name: 'cf_kid4',
      label: 'Kid4',
      type: 'TEXT',
      visibilityFieldId: ctrl.id,
      valueFieldId: plain.json().id,
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().message).toMatch(/select/i);
  });

  it('accepts a visibility field without any value field', async () => {
    const ctrl = await mkController();
    const res = await adminPost({
      name: 'cf_any',
      label: 'Any',
      type: 'TEXT',
      visibilityFieldId: ctrl.id,
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().valueFieldId).toBeNull();
  });

  it('rejects a valueFieldId with no visibilityFieldId', async () => {
    const ctrl = await mkController();
    const res = await adminPost({
      name: 'cf_orphan',
      label: 'Orphan',
      type: 'TEXT',
      valueFieldId: ctrl.id,
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().message).toMatch(/visibility/i);
  });

  it('rejects a visibilityFieldId that is not a select field', async () => {
    const text = await adminPost({ name: 'cf_plain', label: 'Plain', type: 'TEXT' });
    expect(text.statusCode).toBe(201);
    const res = await adminPost({
      name: 'cf_badkid',
      label: 'Bad',
      type: 'SELECT',
      options: [{ value: 'X' }],
      visibilityFieldId: text.json().id,
    });
    expect(res.statusCode).toBe(400);
    // Not the generic strict-schema rejection: the error must say the controller is not a
    // select field.
    expect(res.json().message).toMatch(/select/i);
  });

  it('a controlled field validates only when the controller holds the value_field option', async () => {
    const t = await createTaxonomy();
    const ctrl = await mkController();
    const optA = ctrl.options.find((o: { value: string }) => o.value === 'A');
    const kid = await adminPost({
      name: 'cf_kid',
      label: 'Kid',
      type: 'SELECT',
      options: [{ value: 'X' }, { value: 'Y' }],
      visibilityFieldId: ctrl.id,
      valueFieldId: ctrl.id,
      visibilityValues: [optA.id],
    });
    expect(kid.statusCode).toBe(201);
    expect(kid.json().visibilityFieldId).toBe(ctrl.id);
    expect(kid.json().valueFieldId).toBe(ctrl.id);

    const headers = await authed(false);
    const visible = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_ctrl: 'A', cf_kid: 'X' } },
    });
    expect(visible.statusCode).toBe(201);

    // Controller set to a value outside visibilityValues: the controlled field must not validate.
    const hidden = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_ctrl: 'B', cf_kid: 'X' } },
    });
    expect(hidden.statusCode).toBe(400);
    expect(hidden.json().message).toContain('cf_kid');

    // Controller unset: still not visible.
    const unset = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_kid: 'X' } },
    });
    expect(unset.statusCode).toBe(400);
    expect(unset.json().message).toContain('cf_kid');
  });

  it('a controlled field with no visibilityValues shows for every controller value', async () => {
    const t = await createTaxonomy();
    const ctrl = await mkController();
    const kid = await adminPost({
      name: 'cf_kid5',
      label: 'Kid5',
      type: 'TEXT',
      visibilityFieldId: ctrl.id,
      valueFieldId: ctrl.id,
    });
    expect(kid.statusCode).toBe(201);

    const headers = await authed(false);
    const res = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_ctrl: 'B', cf_kid5: 'v' } },
    });
    expect(res.statusCode).toBe(201);
  });
});

describe('task 29: enter_bug, mailhead, buglist and sortkey', () => {
  it('enter_bug=false fields are rejected at bug entry but settable afterwards', async () => {
    const t = await createTaxonomy();
    await adminPost({ name: 'cf_entry', label: 'Entry', type: 'TEXT', enterBug: true });
    await adminPost({ name: 'cf_later', label: 'Later', type: 'TEXT', enterBug: false });

    const headers = await authed(false);
    const ok = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_entry: 'e' } },
    });
    expect(ok.statusCode).toBe(201);

    const early = await app.inject({
      method: 'POST',
      url: '/rest/bug',
      headers,
      payload: { ...(await newBugBody(t)), customFields: { cf_later: 'v' } },
    });
    expect(early.statusCode).toBe(400);
    expect(early.json().message).toContain('cf_later');

    const bugId = ok.json().id;
    const put = await app.inject({
      method: 'PUT',
      url: `/rest/bug/${bugId}`,
      headers,
      payload: { customFields: { cf_later: 'v' } },
    });
    expect(put.statusCode).toBe(200);
    expect(put.json().customFields.cf_later).toBe('v');
  });

  it('the applicable entry-form list exposes only enter_bug fields, ordered by sortkey', async () => {
    const t = await createTaxonomy();
    await adminPost({ name: 'cf_s30', label: 'S30', type: 'TEXT', sortkey: 30, enterBug: false });
    await adminPost({ name: 'cf_s10', label: 'S10', type: 'TEXT', sortkey: 10, enterBug: true });
    await adminPost({ name: 'cf_s20', label: 'S20', type: 'TEXT', sortkey: 20, enterBug: true });

    const headers = await authed(false);
    const res = await app.inject({
      method: 'GET',
      url: `/rest/field/custom/applicable?productId=${t.product.id}`,
      headers,
    });
    expect(res.statusCode).toBe(200);
    const names = res.json().data.map((f: { name: string }) => f.name);
    expect(names).toEqual(['cf_s10', 'cf_s20']);
  });

  it('a mailhead field leads the bugmail in header form, ahead of diff-form custom lines', async () => {
    const t = await createTaxonomy('1');
    const assignee = 'parity-cf-assignee@x.io';
    const actor = 'parity-cf-actor@x.io';
    const bug = await insertBug(t, { assigneeEmail: assignee });
    await createUser({ email: actor });
    await createUser({ email: assignee });
    await adminPost({ name: 'cf_head', label: 'Head', type: 'TEXT', isMailhead: true });
    await adminPost({ name: 'cf_tail', label: 'Tail', type: 'TEXT' });

    await updateBug(bug.id, { customFields: { cf_head: 'h1', cf_tail: 't1' } }, actor);
    clearSentMails();
    await updateBug(bug.id, { customFields: { cf_head: 'h2', cf_tail: 't2' } }, actor);

    const mails = getSentMails().filter((m) => String(m.to) === assignee);
    expect(mails).toHaveLength(1);
    const text = String(mails[0].text);
    const headLine = text.split('\n').find((l) => l.includes('cf_head'));
    const tailLine = text.split('\n').find((l) => l.includes('cf_tail'));
    expect(headLine).toBeDefined();
    expect(tailLine).toBeDefined();
    // Header form (current value only, no arrow) for mailhead, diff form for the rest.
    expect(headLine).toBe('cf_head: h2');
    expect(tailLine).toBe('cf_tail: t1 → t2');
    // The mailhead line precedes the non-mailhead custom-field line.
    expect(text.indexOf('cf_head')).toBeLessThan(text.indexOf('cf_tail'));
  });

  it('buglist columns only accept fields flagged isBuglist', async () => {
    await adminPost({ name: 'cf_list', label: 'Listed', type: 'TEXT', isBuglist: true });
    await adminPost({ name: 'cf_nolist', label: 'Unlisted', type: 'TEXT', isBuglist: false });

    const headers = await authed(false);
    const ok = await app.inject({
      method: 'GET',
      url: '/rest/bug?columns=bug_id,cf_list',
      headers,
    });
    expect(ok.statusCode).toBe(200);
    expect(JSON.stringify(ok.json())).toContain('cf_list');

    const bad = await app.inject({
      method: 'GET',
      url: '/rest/bug?columns=bug_id,cf_nolist',
      headers,
    });
    expect(bad.statusCode).toBe(400);
    expect(bad.json().message).toContain('cf_nolist');
  });

  it('the admin field list is ordered by sortkey', async () => {
    await adminPost({ name: 'cf_a30', label: 'A30', type: 'TEXT', sortkey: 30 });
    await adminPost({ name: 'cf_a10', label: 'A10', type: 'TEXT', sortkey: 10 });
    await adminPost({ name: 'cf_a20', label: 'A20', type: 'TEXT', sortkey: 20 });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/field/custom',
      headers: await authed(true),
    });
    expect(res.statusCode).toBe(200);
    const names = res.json().data.map((f: { name: string }) => f.name);
    expect(names.indexOf('cf_a10')).toBeLessThan(names.indexOf('cf_a20'));
    expect(names.indexOf('cf_a20')).toBeLessThan(names.indexOf('cf_a30'));
  });
});

describe('task 29: admin authorization for the parity attributes', () => {
  it('keeps the admin routes admin-only', async () => {
    const anon = await app.inject({
      method: 'POST',
      url: '/rest/field/custom',
      payload: { name: 'cf_anon', label: 'Anon', type: 'LARGE_TEXT' },
    });
    expect(anon.statusCode).toBe(401);
    expect(anon.json()).toEqual(envelope(401));

    const userHeaders = await authed(false);
    const forbidden = await app.inject({
      method: 'POST',
      url: '/rest/field/custom',
      headers: userHeaders,
      payload: { name: 'cf_peon', label: 'Peon', type: 'LARGE_TEXT' },
    });
    expect(forbidden.statusCode).toBe(403);
    expect(forbidden.json()).toEqual(envelope(403));
  });
});
