/**
 * M3 Wave B tasks 10-12 (integration): createBug/updateBug custom-field write path, activity, and
 * duplicate-row safety. Contract for the builder:
 *
 * - `createBugSchema` (shared) gains a static gate `customFields: z.record(z.string(), z.unknown()).optional()`;
 *   `createBug` passes it (with the bug's productId) through the runtime schema from
 *   `buildCustomFieldsSchema` and stores typed `BugCustomValue` rows inside the existing transaction:
 *   TEXT -> valueText, SELECT/MULTI_SELECT -> optionId (one row per chosen option for multi),
 *   BOOLEAN -> value '1'/'0', DATE -> valueDate. A failure (unknown name, out-of-scope or inactive
 *   field, invalid value, missing required field) throws ValidationError and rolls the bug back.
 * - `BugPatch` gains `customFields?: Record<string, unknown>`; `null` clears. `updateBug` calls
 *   `setBugCustomValues` next to the keywords block and writes exactly ONE recordActivity row per
 *   CHANGED field: field name = the `cf_` name, values as strings — SELECT stores the option VALUE
 *   (not its id), MULTI_SELECT is the sorted comma-joined list, DATE is `YYYY-MM-DD`, BOOLEAN is
 *   'true'/'false'. An unchanged value writes no row. Custom-field edits go through the existing
 *   canEditBug check (403 without editbugs). Clearing a stored value on an inactive field is
 *   allowed; setting one is a ValidationError.
 * - Duplicate-row safety: single-valued fields keep one row per (bug, field) across repeated updates
 *   (delete-then-insert in the transaction); multi-select sync removes dropped options and dedupes
 *   the input list; `UNIQUE(bugId, fieldId, optionId)` rejects duplicate multi rows at the DB level.
 * - Concurrency (task 12, M3 review MAJOR 6): `updateBug` locks the bug row (`SELECT ... FOR UPDATE`)
 *   at the start of the custom-values sync and reads the current rows with a locking read, so two
 *   concurrent updates of one single-valued field both succeed (no deadlock/P2034), leave one row,
 *   and record truthful before values (no stale snapshot).
 * - Required-on-update (MAJOR 3): explicitly clearing a required field (`null`, or `''`/`[]`) is a
 *   ValidationError naming the field; omitting the field is fine.
 * - Deactivated options (MAJOR 5): a save that keeps or clears an option value stored on the bug is
 *   accepted even when the option is now inactive; newly setting it is a ValidationError.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ForbiddenError, ValidationError } from '../../src/errors';
import { createBug, listActivity, updateBug } from '../../src/repositories/bugRepository';
import {
  createCustomField,
  invalidate,
  updateCustomFieldOption,
} from '../../src/repositories/customFieldRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
  type Taxonomy,
} from '../helpers/fixtures';

beforeEach(() => {
  invalidate();
});

const ACTOR = 'editor@x.io';

function input(t: Taxonomy, extra: Record<string, unknown> = {}) {
  return {
    summary: 'S',
    productId: t.product.id,
    componentId: t.component.id,
    versionId: t.version.id,
    reporterEmail: 'r@x.io',
    ...extra,
  };
}

const mkText = (name = 'cf_text') => createCustomField({ name, label: 'Text', type: 'TEXT' });
const mkDate = (name = 'cf_due') => createCustomField({ name, label: 'Due', type: 'DATE' });
const mkBool = (name = 'cf_flag') => createCustomField({ name, label: 'Flag', type: 'BOOLEAN' });
const mkSelect = (name = 'cf_team') =>
  createCustomField({
    name,
    label: 'Team',
    type: 'SELECT',
    options: [{ value: 'A' }, { value: 'B' }],
  });
const mkMulti = (name = 'cf_tags') =>
  createCustomField({
    name,
    label: 'Tags',
    type: 'MULTI_SELECT',
    options: [{ value: 'X' }, { value: 'Y' }, { value: 'Z' }],
  });

const optionId = (field: { options: { id: number; value: string }[] }, value: string) =>
  field.options.find((o) => o.value === value)!.id;

const rowsFor = (bugId: number, fieldId: number) =>
  prisma.bugCustomValue.findMany({ where: { bugId, fieldId }, orderBy: { id: 'asc' } });

const cfActivity = async (bugId: number) =>
  (await listActivity(bugId)).filter((r) => r.field.startsWith('cf_'));

describe('task 10: createBug stores typed custom field rows', () => {
  it('stores one typed row per field (and per option for multi-select)', async () => {
    const t = await createTaxonomy();
    const text = await mkText();
    const team = await mkSelect();
    const multi = await mkMulti();
    const due = await mkDate();
    const flag = await mkBool();

    const bug = await createBug(
      input(t, {
        customFields: {
          cf_text: 'hello',
          cf_team: 'B',
          cf_tags: ['X', 'Z'],
          cf_due: '2024-06-15',
          cf_flag: true,
        },
      }),
    );

    expect(await rowsFor(bug.id, text.id)).toEqual([
      expect.objectContaining({
        fieldId: text.id,
        valueText: 'hello',
        value: null,
        optionId: null,
        valueDate: null,
      }),
    ]);
    expect(await rowsFor(bug.id, team.id)).toEqual([
      expect.objectContaining({
        fieldId: team.id,
        optionId: optionId(team, 'B'),
        value: null,
        valueText: null,
      }),
    ]);
    expect(
      (await rowsFor(bug.id, multi.id)).map((r) => r.optionId).sort((a, b) => a! - b!),
    ).toEqual([optionId(multi, 'X'), optionId(multi, 'Z')].sort((a, b) => a - b));
    expect(await rowsFor(bug.id, due.id)).toEqual([
      expect.objectContaining({ fieldId: due.id, valueDate: new Date('2024-06-15') }),
    ]);
    expect(await rowsFor(bug.id, flag.id)).toEqual([
      expect.objectContaining({ fieldId: flag.id, value: '1' }),
    ]);
  });

  it('stores boolean false as value "0" (distinct from never set)', async () => {
    const t = await createTaxonomy();
    const flag = await mkBool();

    const bug = await createBug(input(t, { customFields: { cf_flag: false } }));

    expect(await rowsFor(bug.id, flag.id)).toEqual([expect.objectContaining({ value: '0' })]);
  });

  it('rejects a missing required field and does not create the bug', async () => {
    const t = await createTaxonomy();
    await createCustomField({ name: 'cf_req', label: 'Req', type: 'TEXT', isRequired: true });

    await expect(createBug(input(t))).rejects.toBeInstanceOf(ValidationError);
    expect(await prisma.bug.count()).toBe(0);
    expect(await prisma.bugCustomValue.count()).toBe(0);
  });

  it('rejects a field scoped away from the bug product and does not create the bug', async () => {
    const t = await createTaxonomy();
    const other = await createTaxonomy('other');
    await createCustomField({
      name: 'cf_away',
      label: 'Away',
      type: 'TEXT',
      productIds: [other.product.id],
    });

    await expect(createBug(input(t, { customFields: { cf_away: 'x' } }))).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.bug.count()).toBe(0);
  });

  it('rejects an inactive field and does not create the bug', async () => {
    const t = await createTaxonomy();
    await createCustomField({ name: 'cf_off', label: 'Off', type: 'TEXT' });
    await prisma.customField.update({ where: { name: 'cf_off' }, data: { isActive: false } });
    invalidate();

    await expect(createBug(input(t, { customFields: { cf_off: 'x' } }))).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.bug.count()).toBe(0);
  });

  it('rejects an unknown field name and does not create the bug', async () => {
    const t = await createTaxonomy();

    await expect(createBug(input(t, { customFields: { cf_nope: 'x' } }))).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.bug.count()).toBe(0);
  });

  it('rejects a select value that is not an option and does not create the bug', async () => {
    const t = await createTaxonomy();
    await mkSelect();

    await expect(createBug(input(t, { customFields: { cf_team: 'Z' } }))).rejects.toBeInstanceOf(
      ValidationError,
    );
    expect(await prisma.bug.count()).toBe(0);
  });
});

describe('task 11: updateBug sets, changes and clears custom fields', () => {
  it('sets every type and writes one activity row per changed field', async () => {
    const t = await createTaxonomy();
    await mkText();
    await mkSelect();
    await mkMulti();
    await mkDate();
    await mkBool();
    const bug = await insertBug(t);

    await updateBug(
      bug.id,
      {
        customFields: {
          cf_text: 'hello',
          cf_team: 'B',
          cf_tags: ['Z', 'X'],
          cf_due: '2024-06-15',
          cf_flag: false,
        },
      },
      ACTOR,
    );

    const rows = await cfActivity(bug.id);
    expect(rows).toHaveLength(5);
    const byField = Object.fromEntries(rows.map((r) => [r.field, r]));
    expect(byField.cf_text).toMatchObject({ actorEmail: ACTOR, oldValue: null, newValue: 'hello' });
    expect(byField.cf_team).toMatchObject({ oldValue: null, newValue: 'B' });
    expect(byField.cf_tags).toMatchObject({ oldValue: null, newValue: 'X,Z' });
    expect(byField.cf_due).toMatchObject({ oldValue: null, newValue: '2024-06-15' });
    expect(byField.cf_flag).toMatchObject({ oldValue: null, newValue: 'false' });
  });

  it('changes a select value and records old and new option values (not ids)', async () => {
    const t = await createTaxonomy();
    const team = await mkSelect();
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_team: 'A' } }, ACTOR);

    await updateBug(bug.id, { customFields: { cf_team: 'B' } }, ACTOR);

    expect(await rowsFor(bug.id, team.id)).toEqual([
      expect.objectContaining({ optionId: optionId(team, 'B') }),
    ]);
    const rows = await cfActivity(bug.id);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({ field: 'cf_team', oldValue: 'A', newValue: 'B' });
  });

  it('clears a single-valued field with null and records newValue null', async () => {
    const t = await createTaxonomy();
    const text = await mkText();
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_text: 'hello' } }, ACTOR);

    await updateBug(bug.id, { customFields: { cf_text: null } }, ACTOR);

    expect(await rowsFor(bug.id, text.id)).toEqual([]);
    const rows = await cfActivity(bug.id);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({ field: 'cf_text', oldValue: 'hello', newValue: null });
  });

  it('clears a multi-select with null and records the sorted list as oldValue', async () => {
    const t = await createTaxonomy();
    const multi = await mkMulti();
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_tags: ['Y', 'X'] } }, ACTOR);

    await updateBug(bug.id, { customFields: { cf_tags: null } }, ACTOR);

    expect(await rowsFor(bug.id, multi.id)).toEqual([]);
    const rows = await cfActivity(bug.id);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({ field: 'cf_tags', oldValue: 'X,Y', newValue: null });
  });

  it('writes no activity row when the value is unchanged', async () => {
    const t = await createTaxonomy();
    await mkText();
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_text: 'hello' } }, ACTOR);

    await updateBug(bug.id, { customFields: { cf_text: 'hello' } }, ACTOR);

    expect(await cfActivity(bug.id)).toHaveLength(1);
  });

  it('rejects a custom field edit with ForbiddenError for a user without editbugs', async () => {
    const t = await createTaxonomy();
    const editors = await createGroupRow('editors');
    await setControl(t.product.id, editors.id, { editBugs: true });
    await mkText();
    const bug = await insertBug(t);
    const outsider = await createUser();

    await expect(
      updateBug(bug.id, { customFields: { cf_text: 'hello' } }, ACTOR, outsider.id),
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect(await prisma.bugCustomValue.count()).toBe(0);
    expect(await cfActivity(bug.id)).toHaveLength(0);
  });

  it('allows an editor in the editbugs group to set a custom field', async () => {
    const t = await createTaxonomy();
    const editors = await createGroupRow('editors');
    await setControl(t.product.id, editors.id, { editBugs: true });
    const text = await mkText();
    const bug = await insertBug(t);
    const actor = await createUser();
    await addToGroup(actor.id, editors.id);

    await updateBug(bug.id, { customFields: { cf_text: 'hello' } }, ACTOR, actor.id);

    expect(await rowsFor(bug.id, text.id)).toEqual([
      expect.objectContaining({ valueText: 'hello' }),
    ]);
  });

  it('allows clearing a stored value on an inactive field', async () => {
    const t = await createTaxonomy();
    const off = await createCustomField({ name: 'cf_off', label: 'Off', type: 'TEXT' });
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_off: 'stored' } }, ACTOR);
    await prisma.customField.update({ where: { id: off.id }, data: { isActive: false } });
    invalidate();

    await updateBug(bug.id, { customFields: { cf_off: null } }, ACTOR);

    expect(await rowsFor(bug.id, off.id)).toEqual([]);
    expect(await cfActivity(bug.id)).toHaveLength(2);
  });

  it('rejects setting a value on an inactive field', async () => {
    const t = await createTaxonomy();
    const off = await createCustomField({ name: 'cf_off', label: 'Off', type: 'TEXT' });
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_off: 'stored' } }, ACTOR);
    await prisma.customField.update({ where: { id: off.id }, data: { isActive: false } });
    invalidate();

    await expect(
      updateBug(bug.id, { customFields: { cf_off: 'new' } }, ACTOR),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(await rowsFor(bug.id, off.id)).toEqual([
      expect.objectContaining({ valueText: 'stored' }),
    ]);
  });

  it('rejects a field scoped away from the bug product', async () => {
    const t = await createTaxonomy();
    const other = await createTaxonomy('other');
    await createCustomField({
      name: 'cf_away',
      label: 'Away',
      type: 'TEXT',
      productIds: [other.product.id],
    });
    const bug = await insertBug(t);

    await expect(
      updateBug(bug.id, { customFields: { cf_away: 'x' } }, ACTOR),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(await prisma.bugCustomValue.count()).toBe(0);
  });

  it('rejects an unknown field name without writing anything', async () => {
    const t = await createTaxonomy();
    const bug = await insertBug(t);

    await expect(
      updateBug(bug.id, { customFields: { cf_nope: 'x' } }, ACTOR),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(await prisma.bugCustomValue.count()).toBe(0);
    expect(await cfActivity(bug.id)).toHaveLength(0);
  });
});

describe('task 12: duplicate-row safety', () => {
  it('two concurrent updates of the same single-valued field both succeed with truthful before values', async () => {
    const t = await createTaxonomy();
    const text = await mkText();
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_text: 'start' } }, ACTOR);

    // Both must succeed (no deadlock/500), one wins the ordering.
    await Promise.all([
      updateBug(bug.id, { customFields: { cf_text: 'one' } }, ACTOR),
      updateBug(bug.id, { customFields: { cf_text: 'two' } }, ACTOR),
    ]);

    // Exactly one row for the single-valued field.
    expect(await rowsFor(bug.id, text.id)).toHaveLength(1);

    const rows = (await cfActivity(bug.id)).filter((r) => r.field === 'cf_text');
    expect(rows).toHaveLength(3); // initial set + two concurrent updates
    const concurrent = rows.slice(1);
    const firsts = concurrent.filter((r) => r.oldValue === 'start');
    // Exactly one of the concurrent updates may see the pre-update value; the other must
    // see the winner's committed value (no stale non-locking snapshot).
    expect(firsts).toHaveLength(1);
    const first = firsts[0]!;
    const other = concurrent.find((r) => r !== first)!;
    expect(other.oldValue).toBe(first.newValue);
    expect([first.newValue, other.newValue].sort()).toEqual(['one', 'two']);
  });

  it('keeps a single row for a single-valued field updated twice', async () => {
    const t = await createTaxonomy();
    const text = await mkText();
    const bug = await insertBug(t);

    await updateBug(bug.id, { customFields: { cf_text: 'one' } }, ACTOR);
    await updateBug(bug.id, { customFields: { cf_text: 'two' } }, ACTOR);

    expect(await rowsFor(bug.id, text.id)).toHaveLength(1);
  });

  it('removes dropped options when a multi-select is synced', async () => {
    const t = await createTaxonomy();
    const multi = await mkMulti();
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_tags: ['X', 'Y'] } }, ACTOR);

    await updateBug(bug.id, { customFields: { cf_tags: ['X'] } }, ACTOR);

    expect((await rowsFor(bug.id, multi.id)).map((r) => r.optionId)).toEqual([
      optionId(multi, 'X'),
    ]);
  });

  it('is idempotent when the same multi-select is set twice', async () => {
    const t = await createTaxonomy();
    const multi = await mkMulti();
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_tags: ['X', 'Y'] } }, ACTOR);

    await updateBug(bug.id, { customFields: { cf_tags: ['X', 'Y'] } }, ACTOR);

    expect(await rowsFor(bug.id, multi.id)).toHaveLength(2);
    expect(await cfActivity(bug.id)).toHaveLength(1);
  });

  it('stores one row per option when the multi-select list repeats an option', async () => {
    const t = await createTaxonomy();
    const multi = await mkMulti();
    const bug = await insertBug(t);

    await updateBug(bug.id, { customFields: { cf_tags: ['X', 'X', 'Y'] } }, ACTOR);

    expect(await rowsFor(bug.id, multi.id)).toHaveLength(2);
  });

  it('rejects duplicate (bugId, fieldId, optionId) rows at the database level', async () => {
    const t = await createTaxonomy();
    const multi = await mkMulti();
    const bug = await insertBug(t);
    await prisma.bugCustomValue.create({
      data: { bugId: bug.id, fieldId: multi.id, optionId: optionId(multi, 'X') },
    });

    await expect(
      prisma.bugCustomValue.create({
        data: { bugId: bug.id, fieldId: multi.id, optionId: optionId(multi, 'X') },
      }),
    ).rejects.toThrow();
  });
});

describe('required fields cannot be cleared on update (enforced-on-update rule)', () => {
  it('rejects clearing a required field and names the field in the error', async () => {
    const t = await createTaxonomy();
    const req = await createCustomField({
      name: 'cf_req',
      label: 'Req',
      type: 'TEXT',
      isRequired: true,
    });
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_req: 'set' } }, ACTOR);

    const err = await updateBug(bug.id, { customFields: { cf_req: null } }, ACTOR).catch(
      (e: unknown) => e,
    );

    expect(err).toBeInstanceOf(ValidationError);
    expect((err as Error).message).toContain('cf_req');
    expect(await rowsFor(bug.id, req.id)).toHaveLength(1);
  });

  it('accepts an update that omits the required field', async () => {
    const t = await createTaxonomy();
    const req = await createCustomField({
      name: 'cf_req',
      label: 'Req',
      type: 'TEXT',
      isRequired: true,
    });
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_req: 'set' } }, ACTOR);

    await updateBug(bug.id, { whiteboard: 'unrelated' }, ACTOR);

    // The unrelated edit landed despite omitting the required field.
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).whiteboard).toBe(
      'unrelated',
    );
    // The stored required-field value survived the update untouched.
    expect(await rowsFor(bug.id, req.id)).toEqual([expect.objectContaining({ valueText: 'set' })]);
  });
});

describe('a deactivated option does not block edits', () => {
  it('saves unrelated edits keeping a stored inactive option, can clear it, but cannot newly set it', async () => {
    const t = await createTaxonomy();
    const team = await mkSelect();
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_team: 'B' } }, ACTOR);
    await updateCustomFieldOption(team.id, optionId(team, 'B'), { isActive: false });

    // Keeping the stored (now inactive) value on an unrelated edit works.
    await updateBug(bug.id, { whiteboard: 'w', customFields: { cf_team: 'B' } }, ACTOR);
    expect(await rowsFor(bug.id, team.id)).toEqual([
      expect.objectContaining({ optionId: optionId(team, 'B') }),
    ]);

    // Clearing it works.
    await updateBug(bug.id, { customFields: { cf_team: null } }, ACTOR);
    expect(await rowsFor(bug.id, team.id)).toHaveLength(0);

    // Newly setting the inactive option is still rejected.
    await expect(
      updateBug(bug.id, { customFields: { cf_team: 'B' } }, ACTOR),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(await rowsFor(bug.id, team.id)).toHaveLength(0);
  });

  it('multi-select: keeps and clears stored inactive options but cannot newly set one', async () => {
    const t = await createTaxonomy();
    const multi = await mkMulti();
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_tags: ['X', 'Y'] } }, ACTOR);
    await updateCustomFieldOption(multi.id, optionId(multi, 'X'), { isActive: false });

    // A list that keeps the inactive stored option is accepted.
    await updateBug(bug.id, { customFields: { cf_tags: ['X', 'Z'] } }, ACTOR);
    expect((await rowsFor(bug.id, multi.id)).map((r) => r.optionId).sort()).toEqual(
      [optionId(multi, 'X'), optionId(multi, 'Z')].sort((a, b) => a - b),
    );

    // Clearing works.
    await updateBug(bug.id, { customFields: { cf_tags: [] } }, ACTOR);
    expect(await rowsFor(bug.id, multi.id)).toHaveLength(0);

    // Newly setting the inactive option is rejected.
    await expect(
      updateBug(bug.id, { customFields: { cf_tags: ['X'] } }, ACTOR),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(await rowsFor(bug.id, multi.id)).toHaveLength(0);
  });
});
