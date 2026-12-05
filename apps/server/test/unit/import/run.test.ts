/**
 * M2 task 28: runImport orchestration against a fake source with every writer and the preflight mocked.
 * API: see test/helpers/importRun.ts and test/helpers/fakeSource.ts. runImport composes the existing writer
 * modules and calls them in the documented order; this file asserts the order, batching and abort behavior.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeSource } from '../../helpers/fakeSource';
import { importOptions, loadRun } from '../../helpers/importRun';

const h = vi.hoisted(() => ({
  calls: [] as string[],
  bugBatches: [] as unknown[][],
  userInput: undefined as unknown,
  bugInput: [] as unknown[],
  fail: undefined as string | undefined,
  preflight: { ok: true, failures: [] as unknown[], warnings: [] as unknown[] },
}));

const stage = (name: string) => {
  h.calls.push(name);
  if (h.fail === name) throw new Error(`boom in ${name}`);
};

vi.mock('../../../src/import/preflight', () => ({
  runPreflight: async () => {
    h.calls.push('preflight');
    return h.preflight;
  },
  PreflightError: class PreflightError extends Error {
    name = 'PreflightError';
  },
}));
vi.mock('../../../src/import/writers/users', () => ({
  writeUsersAndGroups: async (ctx: any, input: unknown) => {
    h.userInput = input;
    stage('users');
    ctx.report.written('user', 2);
  },
}));
vi.mock('../../../src/import/writers/taxonomy', () => ({
  writeTaxonomy: async () => stage('taxonomy'),
  writeGroupControls: async () => stage('groupControls'),
}));
vi.mock('../../../src/import/writers/bugs', () => ({
  writeBugBatch: async (_ctx: unknown, input: any) => {
    h.bugInput.push(input);
    stage('bugs');
    return { written: input.bugs.length, skipped: 0 };
  },
}));
vi.mock('../../../src/import/writers/attachments', () => ({
  writeAttachment: async () => {
    stage('attachment');
    return 'written';
  },
}));
vi.mock('../../../src/import/writers/flags', () => ({ writeFlags: async () => stage('flags') }));
vi.mock('../../../src/import/writers/relations', () => ({
  writeRelations: async () => stage('relations'),
}));
vi.mock('../../../src/import/writers/savedSearches', () => ({
  writeSavedSearches: async () => stage('savedSearches'),
}));
vi.mock('../../../src/import/writers/autoIncrement', () => ({
  bumpAutoIncrement: async () => stage('autoIncrement'),
}));

/** Any model/method resolves to []: dry-run may consult the target but the unit test has no database. */
const lenientPrisma = (): any =>
  new Proxy({}, { get: () => new Proxy({}, { get: () => async () => [] }) });

const source = () =>
  fakeSource({
    tables: {
      profiles: [{ userid: 1, login_name: 'a@x.io', realname: 'A', disabledtext: '' }],
      fielddefs: [{ id: 1, name: 'bug_status' }],
      bugs: [{ bug_id: 1 }, { bug_id: 2 }, { bug_id: 3 }],
      attachments: [{ attach_id: 1 }, { attach_id: 2 }],
    },
    blobs: { 1: Buffer.from('a'), 2: Buffer.from('b') },
  });

const run = async (over: Record<string, unknown> = {}) => {
  const { runImport } = await loadRun();
  return runImport({ source: source(), prisma: lenientPrisma(), options: importOptions(over) });
};

beforeEach(() => {
  h.calls.length = 0;
  h.bugInput.length = 0;
  h.fail = undefined;
  h.preflight = { ok: true, failures: [], warnings: [] };
});

describe('runImport stage order', () => {
  it('runs preflight, groups/users, taxonomy, group controls, bugs, attachments, flags, relations, saved searches, auto-increment in that order', async () => {
    await run();

    expect(h.calls).toEqual([
      'preflight',
      'users',
      'taxonomy',
      'groupControls',
      'bugs',
      'attachment',
      'attachment',
      'flags',
      'relations',
      'savedSearches',
      'autoIncrement',
    ]);
  });

  it('returns a report with dryRun=false and an empty preflight section on success', async () => {
    const report = await run();

    expect(report).toMatchObject({ dryRun: false, preflight: { failures: [] } });
  });

  it('includes what the stages wrote in the returned report', async () => {
    const report = await run();

    expect(report.entities.user.written).toBe(2);
  });

  it('writes bugs in batches of options.batchSize', async () => {
    await run({ batchSize: 2 });

    expect((h.bugInput as any[]).map((i) => i.bugs.map((b: any) => b.bug_id))).toEqual([
      [1, 2],
      [3],
    ]);
  });

  it('gives the bug writer userEmail and fieldName lookups built from profiles and fielddefs', async () => {
    await run();
    const { lookups } = h.bugInput[0] as any;

    expect([lookups.userEmail(1), lookups.userEmail(99), lookups.fieldName(1)]).toEqual([
      'a@x.io',
      null,
      'bug_status',
    ]);
  });

  it('passes the insider group name from the options to the users writer', async () => {
    await run({ insiderGroup: 'secretsquad' });

    expect(h.userInput).toMatchObject({ insiderGroup: 'secretsquad' });
  });
});

describe('runImport failure handling', () => {
  it('aborts when a stage throws: no later stage runs', async () => {
    h.fail = 'bugs';
    await expect(run()).rejects.toThrow();

    expect(h.calls).toEqual(['preflight', 'users', 'taxonomy', 'groupControls', 'bugs']);
  });

  it('rejects with an ImportStageError naming the failed stage and keeping the cause message', async () => {
    h.fail = 'flags';

    await expect(run()).rejects.toMatchObject({
      name: 'ImportStageError',
      stage: 'flags',
      message: expect.stringContaining('boom in flags'),
    });
  });

  it('attaches the report so far to the stage error', async () => {
    h.fail = 'bugs';

    await expect(run()).rejects.toMatchObject({
      report: { dryRun: false, entities: { user: { written: 2 } } },
    });
  });

  it('never bumps auto-increment after a failed stage', async () => {
    h.fail = 'relations';
    await expect(run()).rejects.toThrow();

    expect(h.calls).toContain('relations');
    expect(h.calls).not.toContain('autoIncrement');
  });
});

describe('runImport preflight handling', () => {
  const issue = { code: 'ID_COLLISION', message: 'bug ids collide', entity: 'bug', ids: [2] };

  it('rejects with a PreflightError and runs no writer when preflight fails (not dry-run)', async () => {
    h.preflight = { ok: false, failures: [issue], warnings: [] };

    await expect(run()).rejects.toMatchObject({ name: 'PreflightError' });
    expect(h.calls).toEqual(['preflight']);
  });

  it('copies preflight warnings into report.warnings', async () => {
    h.preflight = {
      ok: true,
      failures: [],
      warnings: [{ code: 'CHARSET_MISMATCH', message: 'latin1 vs utf8mb4' }],
    };
    const report = await run();

    expect(report.warningCounts.CHARSET_MISMATCH).toBe(1);
  });
});

describe('runImport dry-run', () => {
  it('calls no writer and no auto-increment bump', async () => {
    await run({ dryRun: true });

    expect(h.calls).toEqual(['preflight']);
  });

  it('reports dryRun=true and the number of rows read', async () => {
    const report = await run({ dryRun: true });

    expect(report).toMatchObject({
      dryRun: true,
      entities: { bug: { read: 3, written: 0 }, attachment: { read: 2, written: 0 } },
    });
  });

  it('resolves (does not throw) when preflight fails and lists the blockers on the report', async () => {
    const issue = { code: 'UNMAPPED_BUG_GROUPS', message: 'unmapped', ids: [1] };
    h.preflight = { ok: false, failures: [issue], warnings: [] };
    const report = await run({ dryRun: true });

    expect(report.preflight.failures).toEqual([issue]);
  });
});
