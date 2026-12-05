import { type EditableFieldName, type FieldValueInput } from '@typezilla/shared';
import { prisma } from '../db';
import { ConflictError, NotFoundError, ValidationError } from '../errors';
import { prismaCode } from './prismaErrors';

/** The Bug column that holds each administered field's value. */
const BUG_COLUMN: Record<
  EditableFieldName,
  'status' | 'resolution' | 'severity' | 'priority' | 'hardware' | 'os'
> = {
  status: 'status',
  resolution: 'resolution',
  severity: 'severity',
  priority: 'priority',
  platform: 'hardware',
  os: 'os',
};

export function listFieldValues(
  field: string,
  { onlyActive = false }: { onlyActive?: boolean } = {},
) {
  return prisma.fieldValue.findMany({
    where: { field, ...(onlyActive ? { isActive: true } : {}) },
    orderBy: [{ sortkey: 'asc' }, { value: 'asc' }],
  });
}

async function assertVisibilityValue(field: string, visibilityValue: string | null | undefined) {
  if (visibilityValue == null) return;
  if (
    !(await prisma.fieldValue.findUnique({
      where: { field_value: { field, value: visibilityValue } },
    }))
  )
    throw new ValidationError(`visibilityValue ${visibilityValue} is not a value of ${field}`);
}

export async function createFieldValue(
  field: string,
  input: Partial<FieldValueInput> & { value: string },
) {
  await assertVisibilityValue(field, input.visibilityValue);
  try {
    // Without an explicit sortkey a new value sorts after the existing ones.
    const sortkey =
      input.sortkey ??
      ((await prisma.fieldValue.aggregate({ where: { field }, _max: { sortkey: true } }))._max
        .sortkey ?? -1) + 1;
    return await prisma.fieldValue.create({ data: { ...input, sortkey, field } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('field value already exists');
    throw err;
  }
}

async function findOrThrow(field: string, id: number) {
  const row = await prisma.fieldValue.findFirst({ where: { id, field } });
  if (!row) throw new NotFoundError('field value not found');
  return row;
}

export async function updateFieldValue(field: string, id: number, patch: Partial<FieldValueInput>) {
  await findOrThrow(field, id);
  await assertVisibilityValue(field, patch.visibilityValue);
  try {
    return await prisma.fieldValue.update({ where: { id }, data: patch });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('field value already exists');
    throw err;
  }
}

export async function deleteFieldValue(field: string, id: number): Promise<void> {
  const row = await findOrThrow(field, id);
  const column = BUG_COLUMN[field as EditableFieldName];
  const inUse = column ? await prisma.bug.count({ where: { [column]: row.value } }) : 0;
  if (inUse > 0) throw new ConflictError('field value is in use by bugs');
  if (await prisma.fieldValue.count({ where: { field, visibilityValue: row.value } }))
    throw new ConflictError('field value controls the visibility of another value');
  await prisma.fieldValue.delete({ where: { id } });
}
