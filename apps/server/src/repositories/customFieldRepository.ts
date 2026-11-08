import { z } from 'zod';
import {
  customFieldNameSchema,
  customFieldInputSchema,
  customFieldOptionInputSchema,
  customFieldTypeSchema,
  type CustomFieldInput,
  type CustomFieldType,
} from '@bugzilla/shared';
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
  const id = await prisma.$transaction(async (tx) => {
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

// Definitions change rarely; cached in-process and cleared by invalidate() after admin writes.
let cached: CustomFieldView[] | null = null;

export function invalidate(): void {
  cached = null;
}

export async function loadDefinitions(): Promise<CustomFieldView[]> {
  if (cached !== null) return cached;
  cached = await listCustomFields({ includeInactive: true });
  return cached;
}
