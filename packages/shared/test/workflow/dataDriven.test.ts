/**
 * M2 task 25. Contract for the builder (no implementation exists yet):
 * `packages/shared/src/workflow/dataDriven.ts`, re-exported from the package index, exports:
 * - `WorkflowStatusDef`: { value: string; sortkey?: number; isActive?: boolean;
 *   isTerminal?: boolean } — one administrable bug status.
 * - `WorkflowTransitionDef`: { from: string; to: string; commentRequired?: boolean } — one
 *   legal from/to pair of the admin transition matrix.
 * - `WorkflowDefinition`: { statuses: WorkflowStatusDef[]; transitions: WorkflowTransitionDef[];
 *   startStatus?: string }. `startStatus` defaults to the first status (new bugs start there).
 * - `workflowDefinitionSchema`: parses a WorkflowDefinition and applies the defaults
 *   (sortkey 0, isActive true, isTerminal false, commentRequired false, startStatus = first
 *   status value). Rejects an empty statuses array and a non-string status value.
 * - `DEFAULT_WORKFLOW`: the WorkflowDefinition matching the hard-coded 7-status matrix
 *   (BugStatus / TRANSITIONS); every commentRequired flag is false.
 * - `validateWorkflowDefinition(def)` -> ValidationResult, enforcing:
 *     1. at least one status, with unique values;
 *     2. startStatus names a defined status;
 *     3. every transition endpoint names a defined status;
 *     4. no transition has from === to;
 *     5. every status is reachable from startStatus (an orphan cycle reachable from nowhere
 *        would strand bugs inside it);
 *     6. every non-terminal status has at least one outgoing transition (a status bugs can be
 *        in but never leave strands them); a status with isTerminal true is exempt.
 * - `transitionMatrix(def)` -> Record<string, string[]>: the definition folded into a
 *   from -> [to] lookup, the data-driven replacement for the static TRANSITIONS table.
 */
import { describe, expect, it } from 'vitest';
import {
  BugStatus,
  DEFAULT_WORKFLOW,
  TRANSITIONS,
  transitionMatrix,
  validateWorkflowDefinition,
  workflowDefinitionSchema,
} from '@typezilla/shared';

const ALL = Object.values(BugStatus);

/** A tiny valid definition: one start status and a terminal sink. */
function minimalDefinition() {
  return {
    statuses: [
      { value: 'OPEN' },
      { value: 'DONE', isTerminal: true },
    ],
    transitions: [{ from: 'OPEN', to: 'DONE' }],
  };
}

describe('DEFAULT_WORKFLOW', () => {
  it('contains exactly the seven standard statuses', () => {
    expect(DEFAULT_WORKFLOW.statuses.map((s) => s.value).sort()).toEqual([...ALL].sort());
  });

  it('has a transition matrix identical to the hard-coded TRANSITIONS table', () => {
    expect(transitionMatrix(DEFAULT_WORKFLOW)).toEqual(TRANSITIONS);
  });

  it('marks no transition as comment-required', () => {
    expect(DEFAULT_WORKFLOW.transitions.every((t) => t.commentRequired === false)).toBe(true);
  });
});

describe('workflowDefinitionSchema', () => {
  it('parses a minimal definition and applies the defaults', () => {
    const parsed = workflowDefinitionSchema.safeParse(minimalDefinition());
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.statuses[0]).toEqual({
        value: 'OPEN',
        sortkey: 0,
        isActive: true,
        isTerminal: false,
      });
      expect(parsed.data.transitions[0]).toEqual({
        from: 'OPEN',
        to: 'DONE',
        commentRequired: false,
      });
      expect(parsed.data.startStatus).toBe('OPEN');
    }
  });

  it('keeps explicit values instead of the defaults', () => {
    const parsed = workflowDefinitionSchema.safeParse({
      statuses: [{ value: 'OPEN', sortkey: 5, isActive: false }],
      transitions: [],
      startStatus: 'OPEN',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.statuses[0]).toEqual({
        value: 'OPEN',
        sortkey: 5,
        isActive: false,
        isTerminal: false,
      });
      expect(parsed.data.startStatus).toBe('OPEN');
    }
  });

  it('rejects a definition with no statuses', () => {
    expect(workflowDefinitionSchema.safeParse({ statuses: [], transitions: [] }).success).toBe(
      false,
    );
  });

  it('rejects a non-string status value', () => {
    expect(
      workflowDefinitionSchema.safeParse({
        statuses: [{ value: 7 }],
        transitions: [],
      }).success,
    ).toBe(false);
  });

  it('rejects a non-boolean commentRequired', () => {
    expect(
      workflowDefinitionSchema.safeParse({
        statuses: [{ value: 'A' }, { value: 'B' }],
        transitions: [{ from: 'A', to: 'B', commentRequired: 'yes' }],
      }).success,
    ).toBe(false);
  });
});

describe('validateWorkflowDefinition', () => {
  it('accepts the default workflow', () => {
    expect(validateWorkflowDefinition(DEFAULT_WORKFLOW)).toEqual({ ok: true });
  });

  it('accepts a minimal definition with a terminal sink', () => {
    expect(validateWorkflowDefinition(minimalDefinition())).toEqual({ ok: true });
  });

  it('rejects a non-terminal start status with no outgoing transition', () => {
    // A is the start, is not terminal, and has no way out: bugs there are stranded.
    const result = validateWorkflowDefinition({
      statuses: [{ value: 'A' }, { value: 'B', isTerminal: true }],
      transitions: [],
      startStatus: 'A',
    });
    expect(result.ok).toBe(false);
  });

  it('rejects duplicate status values', () => {
    const result = validateWorkflowDefinition({
      statuses: [{ value: 'A' }, { value: 'A', isTerminal: true }],
      transitions: [{ from: 'A', to: 'A' }],
    });
    expect(result.ok).toBe(false);
  });

  it('rejects a startStatus that names no defined status', () => {
    const result = validateWorkflowDefinition({
      ...minimalDefinition(),
      startStatus: 'NOPE',
    });
    expect(result.ok).toBe(false);
  });

  it('rejects a transition whose endpoint is not a defined status', () => {
    const result = validateWorkflowDefinition({
      statuses: [{ value: 'OPEN' }, { value: 'DONE', isTerminal: true }],
      transitions: [
        { from: 'OPEN', to: 'DONE' },
        { from: 'OPEN', to: 'GHOST' },
      ],
    });
    expect(result.ok).toBe(false);
  });

  it('rejects a self-transition', () => {
    const result = validateWorkflowDefinition({
      statuses: [{ value: 'OPEN' }],
      transitions: [{ from: 'OPEN', to: 'OPEN' }],
    });
    expect(result.ok).toBe(false);
  });

  it('rejects an orphan cycle unreachable from the start status', () => {
    // X and Y form a cycle but nothing leads into it from the start status A.
    const result = validateWorkflowDefinition({
      statuses: [{ value: 'A' }, { value: 'X' }, { value: 'Y', isTerminal: true }],
      transitions: [
        { from: 'X', to: 'Y' },
        { from: 'Y', to: 'X' },
      ],
      startStatus: 'A',
    });
    expect(result.ok).toBe(false);
  });

  it('rejects a non-terminal status with no outgoing transition (bugs would be stranded)', () => {
    const result = validateWorkflowDefinition({
      statuses: [{ value: 'OPEN' }, { value: 'STUCK' }, { value: 'DONE', isTerminal: true }],
      transitions: [
        { from: 'OPEN', to: 'STUCK' },
        { from: 'OPEN', to: 'DONE' },
      ],
    });
    expect(result.ok).toBe(false);
  });

  it('allows a terminal status with no outgoing transition', () => {
    const result = validateWorkflowDefinition({
      statuses: [{ value: 'OPEN' }, { value: 'DONE', isTerminal: true }],
      transitions: [{ from: 'OPEN', to: 'DONE' }],
    });
    expect(result).toEqual({ ok: true });
  });

});

describe('transitionMatrix', () => {
  it('folds a definition into a from -> sorted-to lookup', () => {
    const def = {
      statuses: [
        { value: 'A' },
        { value: 'B' },
        { value: 'C', isTerminal: true },
      ],
      transitions: [
        { from: 'A', to: 'B' },
        { from: 'A', to: 'C' },
        { from: 'B', to: 'C' },
      ],
    };
    expect(transitionMatrix(def)).toEqual({
      A: ['B', 'C'],
      B: ['C'],
      C: [],
    });
  });

  it('includes statuses with no transitions as empty arrays', () => {
    expect(transitionMatrix(minimalDefinition())).toEqual({
      OPEN: ['DONE'],
      DONE: [],
    });
  });
});
