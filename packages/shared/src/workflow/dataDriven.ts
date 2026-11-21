import { z } from 'zod';
import { BugStatus, TRANSITIONS, type ValidationResult } from './index';

/** One administrable bug status. */
export interface WorkflowStatusDef {
  value: string;
  sortkey?: number;
  isActive?: boolean;
  isTerminal?: boolean;
}

/** One legal from/to pair of the admin transition matrix. */
export interface WorkflowTransitionDef {
  from: string;
  to: string;
  commentRequired?: boolean;
}

export interface WorkflowDefinition {
  statuses: WorkflowStatusDef[];
  transitions: WorkflowTransitionDef[];
  startStatus?: string;
}

const statusDefSchema = z.object({
  value: z.string(),
  sortkey: z.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
  isTerminal: z.boolean().optional(),
});

const transitionDefSchema = z.object({
  from: z.string(),
  to: z.string(),
  commentRequired: z.boolean().optional(),
});

/** Parses a WorkflowDefinition, applying the defaults (sortkey 0, isActive true, isTerminal false, commentRequired false, startStatus = first status value). */
export const workflowDefinitionSchema = z
  .object({
    statuses: z.array(statusDefSchema).min(1),
    transitions: z.array(transitionDefSchema).default([]),
    startStatus: z.string().optional(),
  })
  .transform((def) => ({
    statuses: def.statuses.map((s) => ({
      ...s,
      sortkey: s.sortkey ?? 0,
      isActive: s.isActive ?? true,
      isTerminal: s.isTerminal ?? false,
    })),
    transitions: def.transitions.map((t) => ({
      ...t,
      commentRequired: t.commentRequired ?? false,
    })),
    startStatus: def.startStatus ?? def.statuses[0].value,
  }));

export type ParsedWorkflowDefinition = z.output<typeof workflowDefinitionSchema>;

/** The data-driven equivalent of the hard-coded 7-status matrix. */
export const DEFAULT_WORKFLOW: WorkflowDefinition = workflowDefinitionSchema.parse({
  statuses: Object.values(BugStatus).map((value) => ({
    value,
    isTerminal: value === BugStatus.CLOSED,
  })),
  transitions: Object.entries(TRANSITIONS).flatMap(([from, tos]) =>
    tos.map((to) => ({ from, to })),
  ),
  startStatus: BugStatus.UNCONFIRMED,
});

/** Validates structural invariants of a workflow definition. */
export function validateWorkflowDefinition(def: WorkflowDefinition): ValidationResult {
  const values = def.statuses.map((s) => s.value);
  if (values.length === 0) {
    return { ok: false, message: 'workflow needs at least one status' };
  }
  const statusSet = new Set(values);
  if (statusSet.size !== values.length) {
    return { ok: false, message: 'duplicate status values' };
  }
  const start = def.startStatus ?? values[0];
  if (!statusSet.has(start)) {
    return { ok: false, message: `startStatus ${start} is not a defined status` };
  }
  for (const t of def.transitions) {
    if (!statusSet.has(t.from) || !statusSet.has(t.to)) {
      return {
        ok: false,
        message: `transition ${t.from} -> ${t.to} names an undefined status`,
      };
    }
    if (t.from === t.to) {
      return { ok: false, message: `self-transition ${t.from} -> ${t.to}` };
    }
  }
  const matrix = transitionMatrix(def);
  // Reachability from the start status.
  const seen = new Set<string>([start]);
  const queue = [start];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const next of matrix[current]) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  for (const value of values) {
    if (!seen.has(value)) {
      return {
        ok: false,
        message: `status ${value} is not reachable from ${start}`,
      };
    }
    const isTerminal = def.statuses.find((s) => s.value === value)?.isTerminal ?? false;
    if (!isTerminal && matrix[value].length === 0) {
      return {
        ok: false,
        message: `non-terminal status ${value} has no outgoing transition`,
      };
    }
  }
  return { ok: true };
}

/** Folds a definition into a from -> [to] lookup. */
export function transitionMatrix(def: WorkflowDefinition): Record<string, string[]> {
  const matrix: Record<string, string[]> = {};
  for (const s of def.statuses) {
    matrix[s.value] = [];
  }
  for (const t of def.transitions) {
    matrix[t.from]?.push(t.to);
  }
  return matrix;
}
