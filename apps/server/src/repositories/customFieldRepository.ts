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

export async function createCustomField(input: CustomFieldInput): Promise<CustomFieldView> {
  const data = parse(customFieldInputSchema, input);
  const productIds = await assertProductsExist(data.productIds);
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
      },
    });
    if (data.options && data.options.length > 0) {
      await tx.customFieldOption.createMany({
        data: data.options.map((o) => ({ fieldId: field.id, value: o.value, sortkey: o.sortkey ?? 0 })),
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
    if (prismaCode(err) === 'P2034') throw new ConflictError('concurrent modification — please retry');
    throw err;
  }
  invalidate();
  return getView(id);
}

export async function updateCustomField(id: number, patch: CustomFieldPatch): Promise<CustomFieldView> {
  const data = parse(customFieldPatchSchema, patch);
  if (data.name !== undefined || data.type !== undefined)
    throw new ValidationError('name and type are immutable');
  await assertField(id);
  const productIds = await assertProductsExist(data.productIds);
  await prisma.$transaction(async (tx) => {
    const scalars: {
      label?: string;
      description?: string | null;
      sortkey?: number;
      isRequired?: boolean;
      isActive?: boolean;
    } = {};
    if (data.label !== undefined) scalars.label = data.label;
    if (data.description !== undefined) scalars.description = data.description;
    if (data.sortkey !== undefined) scalars.sortkey = data.sortkey;
    if (data.isRequired !== undefined) scalars.isRequired = data.isRequired;
    if (data.isActive !== undefined) scalars.isActive = data.isActive;
    if (Object.keys(scalars).length > 0) await tx.customField.update({ where: { id }, data: scalars });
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

export async function listCustomFields(opts: { includeInactive?: boolean } = {}): Promise<CustomFieldView[]> {
  const fields = await prisma.customField.findMany({
    where: opts.includeInactive ? undefined : { isActive: true },
    include: relations,
    orderBy: [{ sortkey: 'asc' }, { id: 'asc' }],
  });
  return fields.map(toView);
}

export async function listApplicableCustomFields(productId: number): Promise<CustomFieldView[]> {
  const fields = await listCustomFields();
  return fields.filter((f) => f.productIds.length === 0 || f.productIds.includes(productId));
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

type CustomValueTx = Pick<typeof prisma, 'bugCustomValue' | '$queryRaw'>;

type ValueRow = {
  fieldId: number;
  value: string | null;
  valueText: string | null;
  valueDate: Date | null;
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
  const rows = await tx.$queryRaw<{
    fieldId: number;
    value: string | null;
    valueText: string | null;
    valueDate: string | null;
    optionValue: string | null;
  }[]>`
    SELECT v.fieldId AS fieldId, v.value AS value, v.valueText AS valueText,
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
    option: r.optionValue == null ? null : { value: String(r.optionValue) },
  }));
}

export type CustomValueChange = { name: string; before: string | null; after: string | null };

/** The stored-value representation of one field's rows, as activity strings. */
function beforeValue(def: CustomFieldView, rows: { value: string | null; valueText: string | null; valueDate: Date | null; option: { value: string } | null }[]): string | null {
  switch (def.type) {
    case 'TEXT':
      return rows[0]?.valueText ?? null;
    case 'SELECT':
      return rows[0]?.option?.value ?? null;
    case 'MULTI_SELECT':
      return rows.length === 0 ? null : rows.map((r) => r.option?.value ?? '').filter(Boolean).sort().join(',');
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
      return value === '' ? null : String(value);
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
function valueRows(def: CustomFieldView, value: unknown): { valueText?: string; optionId?: number; valueDate?: Date; value?: string }[] {
  if (value == null) return [];
  switch (def.type) {
    case 'TEXT':
      return value === '' ? [] : [{ valueText: String(value) }];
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
      stored[def.name] = current.map((r) => r.option?.value ?? '').filter(Boolean).sort();
  }
  const parsed = buildCustomFieldsSchema(defs, { productId, mode: opts.mode, stored }).safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const key =
      issue && typeof issue.path[0] === 'string'
        ? issue.path[0]
        : issue && 'keys' in issue && Array.isArray(issue.keys) && typeof issue.keys[0] === 'string'
          ? issue.keys[0] // zod reports unknown names as `unrecognized_keys` with an empty path
          : undefined;
    throw new ValidationError(
      typeof key === 'string' ? `invalid custom field ${key}: ${issue.message}` : 'invalid custom fields',
    );
  }
  const byName = new Map(defs.map((d) => [d.name, d]));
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
