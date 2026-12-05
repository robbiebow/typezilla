import type { MappedFieldValue } from '../transform/values';
import type { WriterContext } from './context';

/** Creates FieldValue rows by their (field, value) natural key; existing rows count as skipped. */
export async function writeFieldValues(
  ctx: WriterContext,
  rows: MappedFieldValue[],
): Promise<void> {
  const { prisma, report } = ctx;
  for (const row of rows) {
    const { field, value } = row;
    if (await prisma.fieldValue.findUnique({ where: { field_value: { field, value } } })) {
      report.skipped('fieldValue');
      continue;
    }
    await prisma.fieldValue.create({ data: row });
    report.written('fieldValue');
  }
}

export async function writeWorkflowTransitions(
  ctx: WriterContext,
  rows: { fromStatus: string; toStatus: string; commentRequired: boolean }[],
): Promise<void> {
  const { prisma, report } = ctx;
  for (const row of rows) {
    const { fromStatus, toStatus } = row;
    if (
      await prisma.workflowTransition.findUnique({
        where: { fromStatus_toStatus: { fromStatus, toStatus } },
      })
    ) {
      report.skipped('workflowTransition');
      continue;
    }
    await prisma.workflowTransition.create({ data: row });
    report.written('workflowTransition');
  }
}
