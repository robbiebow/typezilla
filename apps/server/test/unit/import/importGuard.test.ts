/**
 * Static guard (brief section 2, "Bulk path"): nothing under src/import/ may import mail
 * (notifications/*), bugRepository, or the shared workflow validators. The importer inserts
 * statuses and resolutions as data. Passes vacuously while src/import/ has no offending file.
 *
 * `findForbiddenImports` is the guard logic; its own tests below prove it catches each form.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const IMPORT_DIR = fileURLToPath(new URL('../../../src/import/', import.meta.url));

/** Names exported by packages/shared/src/workflow that perform validation or transition rules. */
const WORKFLOW_VALIDATORS = [
  'validateTransition',
  'validateResolution',
  'TRANSITIONS',
  'isReopen',
  'RESOLVED_STATUSES',
];

function specifiers(source: string): { spec: string; clause: string }[] {
  const out: { spec: string; clause: string }[] = [];
  const stat = /(?:import|export)\s+(?:type\s+)?([^'";]*?)\s*from\s*['"]([^'"]+)['"]/gs;
  const bare = /import\s*['"]([^'"]+)['"]/g;
  const dynamic = /(?:import|require)\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const m of source.matchAll(stat)) out.push({ clause: m[1]!, spec: m[2]! });
  for (const m of source.matchAll(bare)) out.push({ clause: '', spec: m[1]! });
  for (const m of source.matchAll(dynamic)) out.push({ clause: '*', spec: m[1]! });
  return out;
}

export function findForbiddenImports(raw: string): string[] {
  const source = raw.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  const hits: string[] = [];
  for (const { spec, clause } of specifiers(source)) {
    if (/(^|\/)notifications(\/|$)/.test(spec)) hits.push(`mail: ${spec}`);
    else if (/repositories\/bugRepository(\.[jt]s)?$/.test(spec))
      hits.push(`bugRepository: ${spec}`);
    else if (/repositories\/customFieldRepository(\.[jt]s)?$/.test(spec))
      hits.push(`customFieldRepository: ${spec}`);
    else if (/^@typezilla\/shared\/(src\/)?workflow/.test(spec)) hits.push(`workflow: ${spec}`);
    else if (
      spec === '@typezilla/shared' &&
      WORKFLOW_VALIDATORS.some((n) => new RegExp(`\\b${n}\\b`).test(clause))
    )
      hits.push(`workflow validator from ${spec}`);
    else if (spec === '@typezilla/shared' && clause === '*') hits.push(`dynamic import of ${spec}`);
  }
  return hits;
}

function tsFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? tsFiles(join(dir, e.name))
      : e.name.endsWith('.ts')
        ? [join(dir, e.name)]
        : [],
  );
}

describe('findForbiddenImports (guard logic)', () => {
  it.each([
    ["import { sendBugMail } from '../notifications/bugmail';"],
    ["import { getTransport } from '../../notifications/transport';"],
    ["import { createBug } from '../repositories/bugRepository';"],
    ["import * as repo from '../repositories/bugRepository.js';"],
    ["import { validateTransition } from '@typezilla/shared';"],
    ["import { BugStatus, validateResolution } from '@typezilla/shared';"],
    ["import {\n  TRANSITIONS,\n  BugStatus,\n} from '@typezilla/shared';"],
    ["export { isReopen } from '@typezilla/shared';"],
    ["import { x } from '@typezilla/shared/workflow';"],
    ["const m = await import('../notifications/bugmail');"],
    ["import '../notifications/transport';"],
  ])('flags %s', (src) => {
    expect(findForbiddenImports(src)).not.toEqual([]);
  });

  it.each([
    ["import { BugStatus, Resolution } from '@typezilla/shared';"],
    ["import { prisma } from '../db';"],
    ["import type { Prisma } from '../generated/prisma/client';"],
    ["import { createBug } from './writers/bugs';"],
    ["// import { sendBugMail } from '../notifications/bugmail' is not allowed here"],
  ])('allows %s', (src) => {
    expect(findForbiddenImports(src)).toEqual([]);
  });
});

describe('src/import/ import guard', () => {
  it('has no file importing mail, bugRepository or workflow validators', () => {
    const offenders = tsFiles(IMPORT_DIR)
      .map((file) => ({ file, hits: findForbiddenImports(readFileSync(file, 'utf8')) }))
      .filter((o) => o.hits.length > 0)
      .map((o) => `${o.file}: ${o.hits.join(', ')}`);

    expect(offenders).toEqual([]);
  });
});
