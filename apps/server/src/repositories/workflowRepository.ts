import {
  DEFAULT_WORKFLOW,
  validateWorkflowDefinition,
  workflowDefinitionSchema,
  type WorkflowDefinition,
} from '@typezilla/shared';
import { prisma } from '../db';
import { ConflictError, ValidationError } from '../errors';
import { invalidateParameterCache } from './systemParameterRepository';

type WorkflowDb = Pick<typeof prisma, 'workflowTransition'>;

/** The stored transition for a from/to pair, or the default matrix's when none are stored. */
export async function findTransition(db: WorkflowDb, from: string, to: string) {
  if ((await db.workflowTransition.count()) === 0) {
    const t = DEFAULT_WORKFLOW.transitions.find((x) => x.from === from && x.to === to);
    return t ? { commentRequired: t.commentRequired ?? false } : null;
  }
  return db.workflowTransition.findUnique({
    where: { fromStatus_toStatus: { fromStatus: from, toStatus: to } },
  });
}

/** The matrix has no order column; the admin's transition order is kept as a system parameter. */
const ORDER_PARAM = 'workflow.transitionOrder';
const pairKey = (from: string, to: string) => `${from}>${to}`;

export async function getWorkflowDefinition(): Promise<WorkflowDefinition> {
  const transitions = await prisma.workflowTransition.findMany({
    orderBy: [{ fromStatus: 'asc' }, { toStatus: 'asc' }],
  });
  if (transitions.length === 0) return DEFAULT_WORKFLOW;
  const stored = await prisma.systemParameter.findUnique({ where: { name: ORDER_PARAM } });
  const order: string[] = stored ? JSON.parse(stored.value) : [];
  const rank = (t: { fromStatus: string; toStatus: string }) => {
    const i = order.indexOf(pairKey(t.fromStatus, t.toStatus));
    return i === -1 ? order.length : i;
  };
  transitions.sort((a, b) => rank(a) - rank(b));
  const statuses = await prisma.fieldValue.findMany({
    where: { field: 'status' },
    orderBy: [{ sortkey: 'asc' }, { id: 'asc' }],
  });
  return workflowDefinitionSchema.parse({
    statuses: statuses.map((s) => ({
      value: s.value,
      sortkey: s.sortkey,
      isActive: s.isActive,
      isTerminal: s.isTerminal,
    })),
    transitions: transitions.map((t) => ({
      from: t.fromStatus,
      to: t.toStatus,
      commentRequired: t.commentRequired,
    })),
  });
}

async function assertNoStrandedBugs(def: ReturnType<typeof workflowDefinitionSchema.parse>) {
  const used = await prisma.bug.groupBy({ by: ['status'] });
  for (const { status } of used) {
    const def_ = def.statuses.find((s) => s.value === status);
    if (!def_) throw new ConflictError(`status ${status} is in use by bugs`);
    if (!def_.isTerminal && !def.transitions.some((t) => t.from === status))
      throw new ConflictError(`bugs in status ${status} would have no outgoing transition`);
  }
}

export async function saveWorkflowDefinition(
  input: WorkflowDefinition,
): Promise<WorkflowDefinition> {
  const parsed = workflowDefinitionSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError('invalid workflow definition');
  const def = parsed.data;
  await assertNoStrandedBugs(def);
  const result = validateWorkflowDefinition(def);
  if (!result.ok) throw new ValidationError(result.message);

  await prisma.$transaction(async (tx) => {
    await tx.fieldValue.deleteMany({
      where: { field: 'status', value: { notIn: def.statuses.map((s) => s.value) } },
    });
    for (const s of def.statuses) {
      await tx.fieldValue.upsert({
        where: { field_value: { field: 'status', value: s.value } },
        create: { field: 'status', ...s },
        update: { sortkey: s.sortkey, isActive: s.isActive, isTerminal: s.isTerminal },
      });
    }
    await tx.workflowTransition.deleteMany();
    await tx.workflowTransition.createMany({
      data: def.transitions.map((t) => ({
        fromStatus: t.from,
        toStatus: t.to,
        commentRequired: t.commentRequired,
      })),
    });
    const value = JSON.stringify(def.transitions.map((t) => pairKey(t.from, t.to)));
    await tx.systemParameter.upsert({
      where: { name: ORDER_PARAM },
      create: { name: ORDER_PARAM, value },
      update: { value },
    });
  });
  // The order parameter is cached for the site-params hook; apply the new value at once.
  invalidateParameterCache();
  return getWorkflowDefinition();
}
