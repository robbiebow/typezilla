import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

interface WorkflowStep {
  run?: string;
  uses?: string;
  with?: {
    'node-version'?: number | string;
  };
}

interface WorkflowJob {
  steps: WorkflowStep[];
}

interface Workflow {
  jobs: Record<string, WorkflowJob | undefined>;
}

let workflow: Workflow;

beforeAll(async () => {
  // Load lazily so a missing parser dependency is a clear test failure rather
  // than an import error that prevents Vitest from discovering these tests.
  const { parse } = await import('yaml');
  const workflowPath = resolve(process.cwd(), '.github/workflows/ci.yml');
  workflow = parse(readFileSync(workflowPath, 'utf8')) as Workflow;
});

describe('CI quality and parity gates', () => {
  it('runs format and lint in a quality job after checkout, Node 22 setup, corepack, and frozen-lockfile install', () => {
    // Arrange
    const quality = workflow.jobs.quality;

    // Act
    const steps = quality?.steps.map((step) => step.uses ?? step.run);

    // Assert
    expect(quality).toBeDefined();
    expect(Number(quality?.steps[1]?.with?.['node-version'])).toBe(22);
    expect(steps).toEqual([
      'actions/checkout@v4',
      'actions/setup-node@v4',
      'corepack enable',
      'corepack pnpm install --frozen-lockfile',
      'corepack pnpm format:check',
      'corepack pnpm lint',
    ]);
  });

  it('runs contract and fidelity suites after install, Prisma generation, and integration tests in the test job', () => {
    // Arrange
    const testJob = workflow.jobs.test;
    const expectedCommandOrder = [
      'corepack pnpm install --frozen-lockfile',
      'corepack pnpm --filter @typezilla/server exec prisma generate',
      'corepack pnpm test:integration',
      'corepack pnpm test:contract',
      'corepack pnpm test:fidelity',
    ];

    // Act
    const orderedGateCommands = testJob?.steps
      .map((step) => step.run)
      .filter((command): command is string =>
        Boolean(command && expectedCommandOrder.includes(command)),
      );

    // Assert
    expect(testJob).toBeDefined();
    expect(orderedGateCommands).toEqual(expectedCommandOrder);
  });
});
