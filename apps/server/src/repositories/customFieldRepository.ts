import { z } from 'zod';
import {
  buildCustomFieldsSchema,
  customFieldNameSchema,
  customFieldInputSchema,
  customFieldOptionInputSchema,
  customFieldTypeSchema,
  type CustomFieldInput,
  type CustomFieldType,
} from '@typezilla/shared';
import { prisma } from '../db';
import { ConflictError, NotFoundError, ValidationError } from '../errors';
import { prismaCode } from './prismaErrors';

export type CustomFieldOptionView = {
  id: number;
  fieldId: number;
  value: string;
  sortkey: number;
  isActive: boolean;
};

export type CustomFieldView = {
  id: number;
  name: string;
  label: string;
  description: string | null;
  type: CustomFieldType;
  sortkey: number;
  isRequired: boolean;
  isActive: boolean;
  enterBug: boolean;
  isMailhead: boolean;
  isBuglist: boolean;
  visibilityFieldId: number | null;
  valueFieldId: number | null;
  /** Controller option ids that show this field; empty means every controller value. */
  visibilityValues: number[];
  productIds: number[];
  options: CustomFieldOptionView[];
};

/** Mutable attributes plus the immutable `name`/`type`, whose presence is rejected. */
const customFieldPatchSchema = z
  .object({
    name: customFieldNameSchema.optional(),
    type: customFieldTypeSchema.optional(),
    label: z.string().min(1).max(100).optional(),
    description: z.string().max(255).nullable().optional(),
    sortkey: z.number().int().optional(),
    isRequired: z.boolean().optional(),
    isActive: z.boolean().optional(),
    enterBug: z.boolean().optional(),
    isMailhead: z.boolean().optional(),
    isBuglist: z.boolean().optional(),
    visibilityFieldId: z.number().int().nullable().optional(),
    valueFieldId: z.number().int().nullable().optional(),
    visibilityValues: z.array(z.number().int()).optional(),
    productIds: z.array(z.number().int()).optional(),
  })
  .strict();

export type CustomFieldPatch = z.input<typeof customFieldPatchSchema>;

/** Mutable option attributes plus the immutable `value`, whose presence is rejected. */
const customFieldOptionPatchSchema = z
  .object({
    value: z.string().min(1).max(100).optional(),
    sortkey: z.number().int().optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export type CustomFieldOptionPatch = z.input<typeof customFieldOptionPatchSchema>;

const relations = {
  options: { orderBy: [{ sortkey: 'asc' as const }, { id: 'asc' as const }] },
  products: { orderBy: { productId: 'asc' as const } },
  visibilityValues: true,
};

type FieldRow = {
  id: number;
  name: string;
  label: string;
  description: string | null;
  type: CustomFieldType;
  sortkey: number;
  isRequired: boolean;
  isActive: boolean;
  enterBug: boolean;
  isMailhead: boolean;
  isBuglist: boolean;
  visibilityFieldId: number | null;
  valueFieldId: number | null;
  visibilityValues?: { optionId: number }[];
  options: { id: number; fieldId: number; value: string; sortkey: number; isActive: boolean }[];
  products: { productId: number }[];
};

function toView(field: FieldRow): CustomFieldView {
  return {
    id: field.id,
    name: field.name,
    label: field.label,
    description: field.description,
    type: field.type,
    sortkey: field.sortkey,
    isRequired: field.isRequired,
    isActive: field.isActive,
    enterBug: field.enterBug,
    isMailhead: field.isMailhead,
    isBuglist: field.isBuglist,
    visibilityFieldId: field.visibilityFieldId,
    valueFieldId: field.valueFieldId,
    visibilityValues: (field.visibilityValues ?? []).map((v) => v.optionId).sort((a, b) => a - b),
    productIds: field.products.map((p) => p.productId),
    options: field.options.map((o) => ({
      id: o.id,
      fieldId: o.fieldId,
      value: o.value,
      sortkey: o.sortkey,
      isActive: o.isActive,
    })),
  };
}

function optionView(option: {
  id: number;
  fieldId: number;
  value: string;
  sortkey: number;
  isActive: boolean;
}): CustomFieldOptionView {
  return {
    id: option.id,
    fieldId: option.fieldId,
    value: option.value,
    sortkey: option.sortkey,
    isActive: option.isActive,
  };
}

function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) throw new ValidationError('invalid custom field input');
  return parsed.data;
}

async function assertProductsExist(productIds: number[] | undefined): Promise<number[]> {
  if (productIds === undefined) return [];
  const unique = [...new Set(productIds)].sort((a, b) => a - b);
  if (unique.length === 0) return [];
  const count = await prisma.product.count({ where: { id: { in: unique } } });
  if (count !== unique.length) throw new ValidationError('unknown product');
  return unique;
}

async function getView(id: number): Promise<CustomFieldView> {
  const field = await prisma.customField.findUnique({ where: { id }, include: relations });
  if (!field) throw new NotFoundError('custom field not found');
  return toView(field);
}

async function assertField(id: number) {
  const field = await prisma.customField.findUnique({ where: { id } });
  if (!field) throw new NotFoundError('custom field not found');
  return field;
}

const SELECT_TYPES = ['SELECT', 'MULTI_SELECT'];

/**
 * Validate the 5.2 visibility/value control columns.
 *
 * Bugzilla 5.2 (Bugzilla::Field::_check_visibility_field_id / _check_value_field_id):
 * both `visibility_field_id` and `value_field_id` reference `fielddefs(id)`, so both name
 * FIELD definitions. Each must be a select field. `value_field_id` additionally requires a
 * visibility controller and may not name the field itself (`field_cant_control_self`).
 * `visibilityValues` must be options of the controlling field.
 */
async function assertVisibilityControl(
  selfId: number | null,
  visibilityFieldId: number | null | undefined,
  valueFieldId: number | null | undefined,
  visibilityValues: readonly number[] | undefined,
): Promise<void> {
  if (visibilityFieldId == null) {
    if (valueFieldId != null) throw new ValidationError('valueFieldId needs a visibilityFieldId');
    if (visibilityValues !== undefined && visibilityValues.length > 0)
      throw new ValidationError('visibilityValues need a visibilityFieldId');
    return;
  }
  const controller = await prisma.customField.findUnique({ where: { id: visibilityFieldId } });
  if (!controller || !SELECT_TYPES.includes(controller.type))
    throw new ValidationError('visibility field must be a select field');
  if (selfId != null && visibilityFieldId === selfId)
    throw new ValidationError('a field cannot control itself');
  if (visibilityValues !== undefined && visibilityValues.length > 0) {
    const options = await prisma.customFieldOption.findMany({
      where: { id: { in: [...visibilityValues] }, fieldId: visibilityFieldId },
      select: { id: true },
    });
    if (options.length !== new Set(visibilityValues).size)
      throw new ValidationError('visibility values must be options of the visibility field');
  }
  if (valueFieldId == null) return;
  if (selfId != null && valueFieldId === selfId)
    throw new ValidationError('a field cannot control itself');
  const valueField = await prisma.customField.findUnique({ where: { id: valueFieldId } });
  if (!valueField) throw new ValidationError('value field must be an existing custom field');
  if (!SELECT_TYPES.includes(valueField.type))
    throw new ValidationError('value field must be a select field');
}

export async function createCustomField(input: CustomFieldInput): Promise<CustomFieldView> {
  const data = parse(customFieldInputSchema, input);
  const productIds = await assertProductsExist(data.productIds);
  await assertVisibilityControl(
    null,
    data.visibilityFieldId,
    data.valueFieldId,
    data.visibilityValues,
  );
  const values = data.options?.map((o) => o.value) ?? [];
  if (new Set(values).size !== values.length) throw new ValidationError('duplicate option value');
  if (await prisma.customField.findUnique({ where: { name: data.name } }))
    throw new ConflictError('custom field already exists');
  let id: number;
  try {
    id = await prisma.$transaction(async (tx) => {
      const field = await tx.customField.create({
        data: {
          name: data.name,
          label: data.label,
          description: data.description,
          type: data.type,
          sortkey: data.sortkey,
          isRequired: data.isRequired,
          enterBug: data.enterBug,
          isMailhead: data.isMailhead,
          // Existing admin-created fields have always been list columns; keep that unless opted out.
          isBuglist: data.isBuglist ?? true,
          visibilityFieldId: data.visibilityFieldId,
          valueFieldId: data.valueFieldId,
        },
      });
      if (data.options && data.options.length > 0) {
        await tx.customFieldOption.createMany({
          data: data.options.map((o) => ({
            fieldId: field.id,
            value: o.value,
            sortkey: o.sortkey ?? 0,
          })),
        });
      }
      if (data.visibilityValues && data.visibilityValues.length > 0) {
        await tx.customFieldVisibilityValue.createMany({
          data: [...new Set(data.visibilityValues)].map((optionId) => ({
            fieldId: field.id,
            optionId,
          })),
        });
      }
      if (productIds.length > 0) {
        await tx.customFieldProduct.createMany({
          data: productIds.map((productId) => ({ fieldId: field.id, productId })),
        });
      }
      return field.id;
    });
  } catch (err) {
    // A concurrent create can slip past the name pre-check; the unique index is the guard.
    if (prismaCode(err) === 'P2002') throw new ConflictError('custom field already exists');
    // Transaction write conflicts/deadlocks (P2034) are retryable.
    if (prismaCode(err) === 'P2034')
      throw new ConflictError('concurrent modification — please retry');
    throw err;
  }
  invalidate();
  return getView(id);
}

export async function updateCustomField(
  id: number,
  patch: CustomFieldPatch,
): Promise<CustomFieldView> {
  const data = parse(customFieldPatchSchema, patch);
  if (data.name !== undefined || data.type !== undefined)
    throw new ValidationError('name and type are immutable');
  await assertField(id);
  const productIds = await assertProductsExist(data.productIds);
  if (data.visibilityFieldId !== undefined || data.valueFieldId !== undefined) {
    const existing = await assertField(id);
    await assertVisibilityControl(
      id,
      data.visibilityFieldId !== undefined ? data.visibilityFieldId : existing.visibilityFieldId,
      data.valueFieldId !== undefined ? data.valueFieldId : existing.valueFieldId,
      data.visibilityValues,
    );
  }
  await prisma.$transaction(async (tx) => {
    const scalars: {
      label?: string;
      description?: string | null;
      sortkey?: number;
      isRequired?: boolean;
      isActive?: boolean;
      enterBug?: boolean;
      isMailhead?: boolean;
      isBuglist?: boolean;
      visibilityFieldId?: number | null;
      valueFieldId?: number | null;
    } = {};
    if (data.label !== undefined) scalars.label = data.label;
    if (data.description !== undefined) scalars.description = data.description;
    if (data.sortkey !== undefined) scalars.sortkey = data.sortkey;
    if (data.isRequired !== undefined) scalars.isRequired = data.isRequired;
    if (data.isActive !== undefined) scalars.isActive = data.isActive;
    if (data.enterBug !== undefined) scalars.enterBug = data.enterBug;
    if (data.isMailhead !== undefined) scalars.isMailhead = data.isMailhead;
    if (data.isBuglist !== undefined) scalars.isBuglist = data.isBuglist;
    if (data.visibilityFieldId !== undefined) scalars.visibilityFieldId = data.visibilityFieldId;
    if (data.valueFieldId !== undefined) scalars.valueFieldId = data.valueFieldId;
    if (Object.keys(scalars).length > 0)
      await tx.customField.update({ where: { id }, data: scalars });
    if (data.visibilityValues !== undefined) {
      await tx.customFieldVisibilityValue.deleteMany({ where: { fieldId: id } });
      const optionIds = [...new Set(data.visibilityValues)];
      if (optionIds.length > 0) {
        await tx.customFieldVisibilityValue.createMany({
          data: optionIds.map((optionId) => ({ fieldId: id, optionId })),
        });
      }
    }
    if (data.productIds !== undefined) {
      await tx.customFieldProduct.deleteMany({ where: { fieldId: id } });
      if (productIds.length > 0) {
        await tx.customFieldProduct.createMany({
          data: productIds.map((productId) => ({ fieldId: id, productId })),
        });
      }
    }
  });
  invalidate();
  return getView(id);
}

export async function removeCustomField(id: number): Promise<void> {
  await assertField(id);
  if ((await prisma.bugCustomValue.count({ where: { fieldId: id } })) > 0)
    throw new ConflictError('custom field is in use');
  await prisma.customField.delete({ where: { id } });
  invalidate();
}

export async function addCustomFieldOption(
  fieldId: number,
  input: { value: string; sortkey?: number },
): Promise<CustomFieldOptionView> {
  const data = parse(customFieldOptionInputSchema, input);
  const field = await assertField(fieldId);
  if (!SELECT_TYPES.includes(field.type)) throw new ValidationError('options need a select field');
  if (await prisma.customFieldOption.findFirst({ where: { fieldId, value: data.value } }))
    throw new ConflictError('option already exists');
  const option = await prisma.customFieldOption.create({
    data: { fieldId, value: data.value, sortkey: data.sortkey ?? 0 },
  });
  invalidate();
  return optionView(option);
}

export async function updateCustomFieldOption(
  fieldId: number,
  optionId: number,
  patch: CustomFieldOptionPatch,
): Promise<CustomFieldOptionView> {
  const data = parse(customFieldOptionPatchSchema, patch);
  if (data.value !== undefined) throw new ValidationError('option value is immutable');
  const option = await prisma.customFieldOption.findFirst({ where: { id: optionId, fieldId } });
  if (!option) throw new NotFoundError('option not found');
  const scalars: { sortkey?: number; isActive?: boolean } = {};
  if (data.sortkey !== undefined) scalars.sortkey = data.sortkey;
  if (data.isActive !== undefined) scalars.isActive = data.isActive;
  const updated =
    Object.keys(scalars).length > 0
      ? await prisma.customFieldOption.update({ where: { id: optionId }, data: scalars })
      : option;
  invalidate();
  return optionView(updated);
}

export async function removeCustomFieldOption(fieldId: number, optionId: number): Promise<void> {
  const option = await prisma.customFieldOption.findFirst({ where: { id: optionId, fieldId } });
  if (!option) throw new NotFoundError('option not found');
  if ((await prisma.bugCustomValue.count({ where: { optionId } })) > 0)
    throw new ConflictError('option is in use');
  await prisma.customFieldOption.delete({ where: { id: optionId } });
  invalidate();
}

export async function listCustomFields(
  opts: { includeInactive?: boolean } = {},
): Promise<CustomFieldView[]> {
  const fields = await prisma.customField.findMany({
    where: opts.includeInactive ? undefined : { isActive: true },
    include: relations,
    orderBy: [{ sortkey: 'asc' }, { id: 'asc' }],
  });
  return fields.map(toView);
}

export async function listApplicableCustomFields(productId: number): Promise<CustomFieldView[]> {
  const fields = await listCustomFields();
  return fields.filter(
    (f) => f.enterBug && (f.productIds.length === 0 || f.productIds.includes(productId)),
  );
}

// Definitions change rarely; cached in-process and cleared by invalidate() after admin
// writes. The 30s TTL is the multi-instance safety net (see README: the cache is
// per-process, so a second instance sees admin writes at most one TTL late).
const CACHE_TTL_MS = 30_000;
let cached: CustomFieldView[] | null = null;
let cachedAt = 0;

export function invalidate(): void {
  cached = null;
}

export async function loadDefinitions(): Promise<CustomFieldView[]> {
  if (cached !== null && Date.now() - cachedAt < CACHE_TTL_MS) return cached;
  cached = await listCustomFields({ includeInactive: true });
  cachedAt = Date.now();
  return cached;
}

// ── bug value write path (M3 Wave B) ─────────────────────────────────────────

type CustomValueTx = Pick<typeof prisma, 'bugCustomValue' | 'bug' | '$queryRaw'>;

type ValueRow = {
  fieldId: number;
  value: string | null;
  valueText: string | null;
  valueDate: Date | null;
  valueInt: number | null;
  option: { value: string } | null;
};

/**
 * Reads the bug's current custom-value rows (option values included). With `lock`, the
 * read is a locking `SELECT ... FOR UPDATE`: it serialises concurrent syncs and reads the
 * latest committed rows, so the activity `before` values are truthful — a plain SELECT
 * would see the transaction's stale REPEATABLE READ snapshot.
 */
async function readValueRows(tx: CustomValueTx, bugId: number, lock: boolean): Promise<ValueRow[]> {
  if (!lock) {
    return tx.bugCustomValue.findMany({
      where: { bugId },
      include: { option: { select: { value: true } } },
      orderBy: { id: 'asc' },
    });
  }
  const rows = await tx.$queryRaw<
    {
      fieldId: number;
      value: string | null;
      valueText: string | null;
      valueDate: string | null;
      valueInt: number | null;
      optionValue: string | null;
    }[]
  >`
    SELECT v.fieldId AS fieldId, v.value AS value, v.valueText AS valueText, v.valueInt AS valueInt,
           DATE_FORMAT(v.valueDate, '%Y-%m-%d') AS valueDate, o.value AS optionValue
    FROM BugCustomValue v LEFT JOIN CustomFieldOption o ON o.id = v.optionId
    WHERE v.bugId = ${bugId}
    ORDER BY v.id
    FOR UPDATE`;
  return rows.map((r) => ({
    fieldId: Number(r.fieldId),
    value: r.value,
    valueText: r.valueText,
    valueDate: r.valueDate ? new Date(`${r.valueDate}T00:00:00.000Z`) : null,
    valueInt: r.valueInt == null ? null : Number(r.valueInt),
    option: r.optionValue == null ? null : { value: String(r.optionValue) },
  }));
}

export type CustomValueChange = { name: string; before: string | null; after: string | null };

/** The stored-value representation of one field's rows, as activity strings. */
function beforeValue(
  def: CustomFieldView,
  rows: {
    value: string | null;
    valueText: string | null;
    valueDate: Date | null;
    valueInt: number | null;
    option: { value: string } | null;
  }[],
): string | null {
  switch (def.type) {
    case 'TEXT':
    case 'LARGE_TEXT':
    case 'BUG_URLS':
      return rows[0]?.valueText ?? null;
    case 'BUG_ID':
      return rows[0]?.valueInt == null ? null : String(rows[0].valueInt);
    case 'SELECT':
      return rows[0]?.option?.value ?? null;
    case 'MULTI_SELECT':
      return rows.length === 0
        ? null
        : rows
            .map((r) => r.option?.value ?? '')
            .filter(Boolean)
            .sort()
            .join(',');
    case 'DATE':
      return rows[0]?.valueDate ? rows[0].valueDate.toISOString().slice(0, 10) : null;
    case 'BOOLEAN':
      return rows[0] ? (rows[0].value === '1' ? 'true' : 'false') : null;
  }
}

/** The activity string for a new input value; `null` means "clear". */
function afterValue(def: CustomFieldView, value: unknown): string | null {
  if (value == null) return null;
  switch (def.type) {
    case 'TEXT':
    case 'LARGE_TEXT':
      return value === '' ? null : String(value);
    case 'BUG_ID':
      return String(value);
    case 'BUG_URLS':
      return (value as string[]).length === 0 ? null : (value as string[]).join(URL_SEPARATOR);
    case 'SELECT':
      return String(value);
    case 'MULTI_SELECT': {
      const values = [...new Set(value as string[])].sort();
      return values.length === 0 ? null : values.join(',');
    }
    case 'DATE':
      return String(value);
    case 'BOOLEAN':
      return value ? 'true' : 'false';
  }
}

/** The typed rows to store for a new input value; `[]` means "clear". */
/** BUG_URLS lists are stored in `valueText`, one URL per line. */
export const URL_SEPARATOR = '\n';

function valueRows(
  def: CustomFieldView,
  value: unknown,
): {
  valueText?: string;
  optionId?: number;
  valueDate?: Date;
  value?: string;
  valueInt?: number;
}[] {
  if (value == null) return [];
  switch (def.type) {
    case 'TEXT':
    case 'LARGE_TEXT':
      return value === '' ? [] : [{ valueText: String(value) }];
    case 'BUG_ID':
      return [{ valueInt: Number(value) }];
    case 'BUG_URLS':
      return (value as string[]).length === 0
        ? []
        : [{ valueText: (value as string[]).join(URL_SEPARATOR) }];
    case 'SELECT': {
      const option = def.options.find((o) => o.value === value);
      return option ? [{ optionId: option.id }] : [];
    }
    case 'MULTI_SELECT': {
      const values = [...new Set(value as string[])];
      return values.flatMap((v) => {
        const option = def.options.find((o) => o.value === v);
        return option ? [{ optionId: option.id }] : [];
      });
    }
    case 'DATE':
      return [{ valueDate: new Date(`${String(value)}T00:00:00.000Z`) }];
    case 'BOOLEAN':
      return [{ value: value ? '1' : '0' }];
  }
}

/**
 * Makes the bug's custom values match `input`, validated against the cached
 * definitions by `buildCustomFieldsSchema`, which also receives the values currently
 * stored on the bug (`stored`) so that keeping a deactivated option value is accepted.
 * Single-valued fields are delete-then-inserted (one row per bug and field); multi-select
 * rows are synced. Returns one entry per CHANGED field with activity strings.
 * Runs inside the caller's transaction, so a ValidationError rolls it back.
 */
export async function setBugCustomValues(
  tx: CustomValueTx,
  bugId: number,
  productId: number,
  input: Record<string, unknown>,
  opts: { mode: 'create' | 'update' },
): Promise<CustomValueChange[]> {
  const defs = await loadDefinitions();
  const rows = await readValueRows(tx, bugId, opts.mode === 'update');
  // The option values currently stored on the bug (only select types consult `stored`).
  const stored: Record<string, unknown> = {};
  for (const def of defs) {
    const current = rows.filter((r) => r.fieldId === def.id);
    if (def.type === 'SELECT') stored[def.name] = current[0]?.option?.value ?? null;
    if (def.type === 'MULTI_SELECT')
      stored[def.name] = current
        .map((r) => r.option?.value ?? '')
        .filter(Boolean)
        .sort();
  }
  const parsed = buildCustomFieldsSchema(defs, { productId, mode: opts.mode, stored }).safeParse(
    input,
  );
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const key =
      issue && typeof issue.path[0] === 'string'
        ? issue.path[0]
        : issue && 'keys' in issue && Array.isArray(issue.keys) && typeof issue.keys[0] === 'string'
          ? issue.keys[0] // zod reports unknown names as `unrecognized_keys` with an empty path
          : undefined;
    throw new ValidationError(
      typeof key === 'string'
        ? `invalid custom field ${key}: ${issue.message}`
        : 'invalid custom fields',
    );
  }
  const byName = new Map(defs.map((d) => [d.name, d]));
  const byId = new Map(defs.map((d) => [d.id, d]));
  const effective = (name: string): unknown =>
    name in parsed.data ? parsed.data[name] : stored[name];
  for (const [name, value] of Object.entries(parsed.data)) {
    const def = byName.get(name)!;
    if (value == null) continue;
    if (def.visibilityFieldId != null) {
      // Bugzilla 5.2: the controlling field must currently hold a value that shows this
      // field. `visibilityValues` names the controller options that show it; with none
      // set the field is visible for every value, and never when the controller is unset.
      const controller = byId.get(def.visibilityFieldId);
      const held = controller ? effective(controller.name) : undefined;
      const heldValues = Array.isArray(held) ? held : held == null ? [] : [String(held)];
      const allowed = new Set(
        (controller?.options ?? [])
          .filter((o) => (def.visibilityValues ?? []).includes(o.id))
          .map((o) => o.value),
      );
      const visible =
        heldValues.length > 0 && (allowed.size === 0 || heldValues.some((v) => allowed.has(v)));
      if (!visible)
        throw new ValidationError(
          `invalid custom field ${name}: not visible for the controlling field value`,
        );
    }
    if (def.type === 'BUG_ID' && (await tx.bug.count({ where: { id: Number(value) } })) === 0)
      throw new ValidationError(
        `invalid custom field ${name}: bug ${String(value)} does not exist`,
      );
  }
  const changes: CustomValueChange[] = [];
  for (const [name, value] of Object.entries(parsed.data)) {
    const def = byName.get(name)!;
    const current = rows.filter((r) => r.fieldId === def.id);
    const before = beforeValue(def, current);
    const after = afterValue(def, value);
    if (before === after) continue;
    await tx.bugCustomValue.deleteMany({ where: { bugId, fieldId: def.id } });
    const inserts = valueRows(def, value);
    if (inserts.length > 0) {
      await tx.bugCustomValue.createMany({
        data: inserts.map((row) => ({ bugId, fieldId: def.id, ...row })),
      });
    }
    changes.push({ name, before, after });
  }
  return changes;
}
