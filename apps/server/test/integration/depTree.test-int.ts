import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ValidationError } from '../../src/errors';
import {
  getDependencies,
  getDependencyTree,
  type DependencyTreeNode,
} from '../../src/repositories/dependencyRepository';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
  type Taxonomy,
} from '../helpers/fixtures';

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });
const ids = (nodes: DependencyTreeNode[]) => nodes.map((node) => node.id);

let app: ReturnType<typeof buildApp>;
let savedDotStdinFile: string | undefined;

beforeEach(() => {
  app = buildApp();
  savedDotStdinFile = process.env.DOT_STDIN_FILE;
});

afterEach(async () => {
  await app.close();
  await prisma.systemParameter.deleteMany({ where: { name: { in: ['webdotbase', 'font_file'] } } });
  if (savedDotStdinFile === undefined) delete process.env.DOT_STDIN_FILE;
  else process.env.DOT_STDIN_FILE = savedDotStdinFile;
});

async function makeBugs(
  count: number,
  suffix: string,
): Promise<{ taxonomy: Taxonomy; bugs: Array<Awaited<ReturnType<typeof insertBug>>> }> {
  const taxonomy = await createTaxonomy(suffix);
  const bugs = [];
  for (let index = 0; index < count; index += 1) {
    bugs.push(await insertBug(taxonomy, { summary: `${suffix} bug ${index}` }));
  }
  return { taxonomy, bugs };
}

/** blocker blocks blocked; direct Prisma writes also permit corrupted cyclic fixtures. */
async function link(blockerId: number, blockedId: number) {
  await prisma.bugDependency.create({ data: { blockerId, blocksId: blockedId } });
}

function makeFakeDot(exitCode = 0) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'tz-dep-tree-dot-'));
  const stdinFile = path.join(directory, 'stdin.log');
  const dotPath = path.join(directory, exitCode === 0 ? 'dot' : 'private-failing-dot');
  fs.writeFileSync(
    dotPath,
    [
      '#!/usr/bin/env node',
      `let source = '';`,
      `process.stdin.on('data', chunk => { source += chunk; });`,
      `process.stdin.on('end', () => {`,
      `  try { require('fs').appendFileSync(process.env.DOT_STDIN_FILE, JSON.stringify({ argv: process.argv.slice(2), source }) + '\\n'); } catch {}`,
      exitCode === 0
        ? `  process.stdout.write('FAKE-DOT-OUTPUT');`
        : `  process.stderr.write('private renderer diagnostic'); process.exit(${exitCode});`,
      `});`,
      '',
    ].join('\n'),
  );
  fs.chmodSync(dotPath, 0o755);
  const calls = (): Array<{ argv: string[]; source: string }> => {
    if (!fs.existsSync(stdinFile)) return [];
    return fs
      .readFileSync(stdinFile, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  };
  return { dotPath, stdinFile, calls };
}

async function configureDot(exitCode = 0) {
  const fake = makeFakeDot(exitCode);
  process.env.DOT_STDIN_FILE = fake.stdinFile;
  await setSystemParameter('webdotbase', fake.dotPath);
  return fake;
}

describe('getDependencyTree direct nodes', () => {
  it('returns rooted dependsOn and blocked trees with bug metadata', async () => {
    const { bugs } = await makeBugs(3, 'direct');
    const [blocker, root, blocked] = bugs;
    await prisma.bug.update({
      where: { id: blocker!.id },
      data: { summary: 'Blocker metadata', status: 'CONFIRMED', resolution: null },
    });
    await prisma.bug.update({
      where: { id: blocked!.id },
      data: { summary: 'Blocked metadata', status: 'RESOLVED', resolution: 'FIXED' },
    });
    await link(blocker!.id, root!.id);
    await link(root!.id, blocked!.id);

    const tree = await getDependencyTree(root!.id);

    expect(tree).toMatchObject({
      bugId: root!.id,
      maxdepth: 0,
      hideResolved: false,
      dependsOn: {
        id: root!.id,
        children: [
          {
            id: blocker!.id,
            summary: 'Blocker metadata',
            status: 'CONFIRMED',
            resolution: null,
            children: [],
          },
        ],
      },
      blocked: {
        id: root!.id,
        children: [
          {
            id: blocked!.id,
            summary: 'Blocked metadata',
            status: 'RESOLVED',
            resolution: 'FIXED',
            children: [],
          },
        ],
      },
    });
  });

  it('orders children open first and then by ascending bug ID', async () => {
    const { taxonomy, bugs } = await makeBugs(5, 'ordering');
    // Creation order is id order, so openLowId (index 1) must precede openHighId (index 2).
    const [resolvedLowId, openLowId, openHighId, root, blocked] = bugs;
    await prisma.bug.update({
      where: { id: resolvedLowId!.id },
      data: { status: 'RESOLVED', resolution: 'FIXED' },
    });
    await prisma.bug.update({ where: { id: openHighId!.id }, data: { status: 'CONFIRMED' } });
    await prisma.bug.update({ where: { id: openLowId!.id }, data: { status: 'IN_PROGRESS' } });
    await link(openHighId!.id, root!.id);
    await link(resolvedLowId!.id, root!.id);
    await link(openLowId!.id, root!.id);
    await link(root!.id, blocked!.id);

    const tree = await getDependencyTree(root!.id);

    expect(ids(tree!.dependsOn.children)).toEqual([
      openLowId!.id,
      openHighId!.id,
      resolvedLowId!.id,
    ]);
    expect(ids(tree!.blocked.children)).toEqual([blocked!.id]);
  });

  it('leaves the legacy getDependencies arrays and contract unchanged', async () => {
    const { bugs } = await makeBugs(3, 'legacy');
    const [blocker, root, blocked] = bugs;
    await link(blocker!.id, root!.id);
    await link(root!.id, blocked!.id);

    expect(await getDependencies(root!.id)).toEqual({
      dependsOn: [blocker!.id],
      blocks: [blocked!.id],
    });
  });
});

describe('getDependencyTree depth', () => {
  async function threeLevelChain() {
    const { bugs } = await makeBugs(4, 'depth');
    const [root, direct, grandchild, blocked] = bugs;
    await link(direct!.id, root!.id);
    await link(grandchild!.id, direct!.id);
    await link(root!.id, blocked!.id);
    return { root: root!, direct: direct!, grandchild: grandchild!, blocked: blocked! };
  }

  it('uses unlimited traversal and Bugzilla realdepth when maxdepth is zero', async () => {
    const { root, direct, grandchild } = await threeLevelChain();

    const tree = await getDependencyTree(root.id, { maxdepth: 0 });

    expect(tree!.realdepth).toBe(3);
    expect(tree!.dependsOn.children[0]).toMatchObject({
      id: direct.id,
      children: [{ id: grandchild.id, children: [] }],
    });
  });

  it('includes direct dependencies but excludes grandchildren at maxdepth one', async () => {
    const { root, direct, grandchild } = await threeLevelChain();

    const tree = await getDependencyTree(root.id, { maxdepth: 1 });

    expect(tree!.maxdepth).toBe(1);
    expect(tree!.realdepth).toBe(2);
    expect(tree!.dependsOn.children[0]).toMatchObject({ id: direct.id, children: [] });
    expect(JSON.stringify(tree)).not.toContain(`\"id\":${grandchild.id}`);
  });

  it('includes grandchildren at maxdepth two', async () => {
    const { root, grandchild } = await threeLevelChain();

    const tree = await getDependencyTree(root.id, { maxdepth: 2 });

    expect(tree!.realdepth).toBe(3);
    expect(tree!.dependsOn.children[0]!.children[0]!.id).toBe(grandchild.id);
  });

  it('reports realdepth one for an isolated root', async () => {
    const { bugs } = await makeBugs(1, 'isolated');

    const tree = await getDependencyTree(bugs[0]!.id);

    expect(tree!.realdepth).toBe(1);
    expect(tree!.dependsOn.children).toEqual([]);
    expect(tree!.blocked.children).toEqual([]);
  });
});

describe('getDependencyTree hideResolved', () => {
  it('omits RESOLVED VERIFIED and CLOSED dependencies while retaining open statuses', async () => {
    const { bugs } = await makeBugs(7, 'hide-status');
    const [root, resolved, verified, closed, unconfirmed, confirmed, reopened] = bugs;
    for (const [bug, status] of [
      [resolved!, 'RESOLVED'],
      [verified!, 'VERIFIED'],
      [closed!, 'CLOSED'],
    ] as const) {
      await prisma.bug.update({ where: { id: bug.id }, data: { status, resolution: 'FIXED' } });
    }
    for (const [bug, status] of [
      [unconfirmed!, 'UNCONFIRMED'],
      [confirmed!, 'CONFIRMED'],
      [reopened!, 'REOPENED'],
    ] as const) {
      await prisma.bug.update({ where: { id: bug.id }, data: { status, resolution: null } });
    }
    for (const dependency of [resolved, verified, closed, unconfirmed, confirmed, reopened]) {
      await link(dependency!.id, root!.id);
    }

    const tree = await getDependencyTree(root!.id, { hideResolved: true });

    expect(tree!.hideResolved).toBe(true);
    expect(ids(tree!.dependsOn.children)).toEqual([unconfirmed!.id, confirmed!.id, reopened!.id]);
  });

  it('keeps a resolved root visible', async () => {
    const { bugs } = await makeBugs(1, 'resolved-root');
    await prisma.bug.update({
      where: { id: bugs[0]!.id },
      data: { status: 'RESOLVED', resolution: 'FIXED' },
    });

    const tree = await getDependencyTree(bugs[0]!.id, { hideResolved: true });

    expect(tree!.dependsOn).toMatchObject({
      id: bugs[0]!.id,
      status: 'RESOLVED',
      resolution: 'FIXED',
    });
    expect(tree!.blocked.id).toBe(bugs[0]!.id);
  });

  it('prunes an open grandchild behind a resolved intermediate', async () => {
    const { bugs } = await makeBugs(3, 'hide-prune');
    const [root, resolved, openGrandchild] = bugs;
    await prisma.bug.update({
      where: { id: resolved!.id },
      data: { status: 'RESOLVED', resolution: 'FIXED' },
    });
    await link(resolved!.id, root!.id);
    await link(openGrandchild!.id, resolved!.id);

    const tree = await getDependencyTree(root!.id, { hideResolved: true });

    expect(tree!.dependsOn.children).toEqual([]);
    expect(JSON.stringify(tree)).not.toContain(openGrandchild!.summary);
  });
});

describe('getDependencyTree size guard', () => {
  async function twoDeepChain() {
    const { bugs } = await makeBugs(3, 'size-guard');
    const [root, direct, grandchild] = bugs;
    await link(direct!.id, root!.id);
    await link(grandchild!.id, direct!.id);
    return { root: root!, direct: direct!, grandchild: grandchild! };
  }

  it('rejects a direction tree that exceeds maxNodes with ValidationError', async () => {
    const { root } = await twoDeepChain();

    // root + direct fit; the grandchild would be the third node, so the bounded
    // traversal must abort with the standard 400-mapped error, not keep querying.
    await expect(getDependencyTree(root.id, { maxNodes: 2 })).rejects.toThrowError(
      new ValidationError('dependency tree exceeds the 2-bug limit'),
    );
  });

  it('accepts a direction tree that fits exactly at maxNodes', async () => {
    const { root, direct, grandchild } = await twoDeepChain();

    const tree = await getDependencyTree(root.id, { maxNodes: 3 });

    expect(tree!.realdepth).toBe(3);
    expect(tree!.dependsOn.children[0]!.id).toBe(direct.id);
    expect(tree!.dependsOn.children[0]!.children[0]!.id).toBe(grandchild.id);
  });
});

describe('getDependencyTree visibility and cycles', () => {
  async function restrictedDependencyFixture() {
    const { taxonomy, bugs } = await makeBugs(3, 'visibility');
    const [root, hidden, visibleGrandchild] = bugs;
    const group = await createGroupRow('dependency-tree-secret');
    await prisma.bugGroup.create({ data: { bugId: hidden!.id, groupId: group.id } });
    await prisma.bug.update({
      where: { id: hidden!.id },
      data: { summary: 'SECRET dependency summary' },
    });
    await link(hidden!.id, root!.id);
    await link(visibleGrandchild!.id, hidden!.id);
    return { taxonomy, group, root: root!, hidden: hidden!, visibleGrandchild: visibleGrandchild! };
  }

  it('omits an invisible dependency and does not traverse through it anonymously', async () => {
    const { root, hidden, visibleGrandchild } = await restrictedDependencyFixture();

    const tree = await getDependencyTree(root.id);

    expect(tree!.dependsOn.children).toEqual([]);
    expect(JSON.stringify(tree)).not.toContain(String(hidden.id));
    expect(JSON.stringify(tree)).not.toContain('SECRET dependency summary');
    expect(JSON.stringify(tree)).not.toContain(visibleGrandchild.summary);
  });

  it('omits invisible dependencies for an authenticated non-member', async () => {
    const { root, hidden } = await restrictedDependencyFixture();
    const outsider = await createUser({ email: 'tree-outsider@x.io' });

    const tree = await getDependencyTree(root.id, {
      viewerUserId: outsider.id,
      viewerEmail: outsider.email,
    });

    expect(tree!.dependsOn.children).toEqual([]);
    expect(JSON.stringify(tree)).not.toContain(String(hidden.id));
  });

  it('returns no tree for a restricted root', async () => {
    const { taxonomy } = await makeBugs(0, 'restricted-root');
    const root = await insertBug(taxonomy, { summary: 'restricted root' });
    const group = await createGroupRow('restricted-tree-root');
    await prisma.bugGroup.create({ data: { bugId: root.id, groupId: group.id } });
    const outsider = await createUser();

    expect(await getDependencyTree(root.id)).toBeNull();
    expect(
      await getDependencyTree(root.id, {
        viewerUserId: outsider.id,
        viewerEmail: outsider.email,
      }),
    ).toBeNull();
  });

  it('returns the restricted dependency to a group member', async () => {
    const { root, hidden, group } = await restrictedDependencyFixture();
    const member = await createUser();
    await addToGroup(member.id, group.id);

    const tree = await getDependencyTree(root.id, {
      viewerUserId: member.id,
      viewerEmail: member.email,
    });

    expect(tree!.dependsOn.children[0]!.id).toBe(hidden.id);
  });

  it('terminates imported cycles without repeating an already visited node', async () => {
    const { bugs } = await makeBugs(2, 'cycle');
    const [root, other] = bugs;
    await link(other!.id, root!.id);
    await link(root!.id, other!.id);

    const tree = await getDependencyTree(root!.id);

    expect(tree!.dependsOn.children).toHaveLength(1);
    expect(tree!.dependsOn.children[0]).toMatchObject({ id: other!.id, children: [] });
    expect(tree!.blocked.children[0]).toMatchObject({ id: other!.id, children: [] });
  });

  it('deduplicates a shared descendant in a diamond deterministically', async () => {
    const { bugs } = await makeBugs(4, 'diamond');
    const [root, left, right, shared] = bugs;
    await link(left!.id, root!.id);
    await link(right!.id, root!.id);
    await link(shared!.id, left!.id);
    await link(shared!.id, right!.id);

    const tree = await getDependencyTree(root!.id);

    expect(
      tree!.dependsOn.children.map((node) => ({
        id: node.id,
        children: ids(node.children),
      })),
    ).toEqual([
      { id: left!.id, children: [shared!.id] },
      { id: right!.id, children: [] },
    ]);
  });
});

describe('GET /rest/bug/:id/dependencytree', () => {
  it('returns both repository trees with unlimited depth and resolved nodes by default', async () => {
    const { bugs } = await makeBugs(3, 'tree-route');
    const [root, direct, grandchild] = bugs;
    await prisma.bug.update({
      where: { id: direct!.id },
      data: { status: 'RESOLVED', resolution: 'FIXED' },
    });
    await link(direct!.id, root!.id);
    await link(grandchild!.id, direct!.id);

    const res = await app.inject({ method: 'GET', url: `/rest/bug/${root!.id}/dependencytree` });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      bugId: root!.id,
      maxdepth: 0,
      hideResolved: false,
      realdepth: 3,
      dependsOn: { id: root!.id, children: [{ id: direct!.id }] },
      blocked: { id: root!.id, children: [] },
    });
  });

  it.each(['invalid', '-1', '1.5'])(
    'normalizes invalid maxdepth %s to unlimited',
    async (maxdepth) => {
      const { bugs } = await makeBugs(3, 'invalid-depth');
      await link(bugs[1]!.id, bugs[0]!.id);
      await link(bugs[2]!.id, bugs[1]!.id);

      const res = await app.inject({
        method: 'GET',
        url: `/rest/bug/${bugs[0]!.id}/dependencytree?maxdepth=${maxdepth}`,
      });

      expect(res.statusCode).toBe(200);
      expect(res.json()).toMatchObject({ maxdepth: 0, realdepth: 3 });
    },
  );

  it.each([
    ['absent', '', false],
    ['empty', '?hide_resolved=', false],
    ['zero', '?hide_resolved=0', false],
    ['one', '?hide_resolved=1', true],
  ])('normalizes hide_resolved %s', async (_label, query, expected) => {
    const { bugs } = await makeBugs(1, 'hide-query');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bugs[0]!.id}/dependencytree${query}`,
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().hideResolved).toBe(expected);
  });

  it('applies maxdepth and hide_resolved to route traversal', async () => {
    const { bugs } = await makeBugs(4, 'tree-controls');
    const [root, open, deeper, resolved] = bugs;
    await prisma.bug.update({
      where: { id: resolved!.id },
      data: { status: 'RESOLVED', resolution: 'FIXED' },
    });
    await link(open!.id, root!.id);
    await link(deeper!.id, open!.id);
    await link(resolved!.id, root!.id);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${root!.id}/dependencytree?maxdepth=1&hide_resolved=1`,
    });

    expect(res.statusCode).toBe(200);
    expect(ids(res.json().dependsOn.children)).toEqual([open!.id]);
    expect(JSON.stringify(res.json())).not.toContain(deeper!.summary);
    expect(JSON.stringify(res.json())).not.toContain(resolved!.summary);
  });

  it.each(['not-a-number', '0', '-2'])(
    'returns a 400 envelope for invalid bug ID %s',
    async (id) => {
      const res = await app.inject({ method: 'GET', url: `/rest/bug/${id}/dependencytree` });

      expect(res.statusCode).toBe(400);
      expect(res.json()).toEqual(envelope(400));
    },
  );

  it('returns indistinguishable 404 envelopes for missing and invisible roots', async () => {
    const { taxonomy, bugs } = await makeBugs(1, 'tree-hidden-root');
    const hidden = await insertBug(taxonomy);
    const group = await createGroupRow('tree-route-hidden-root');
    await prisma.bugGroup.create({ data: { bugId: hidden.id, groupId: group.id } });
    const outsider = await createUser();
    const cookie = await loginAs(app, outsider);

    const visible = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bugs[0]!.id}/dependencytree`,
    });
    const missing = await app.inject({ method: 'GET', url: '/rest/bug/999999/dependencytree' });
    const anonymousInvisible = await app.inject({
      method: 'GET',
      url: `/rest/bug/${hidden.id}/dependencytree`,
    });
    const authenticatedInvisible = await app.inject({
      method: 'GET',
      url: `/rest/bug/${hidden.id}/dependencytree`,
      headers: { cookie },
    });

    // The visible control prevents an absent route from satisfying the 404 assertions.
    expect(visible.statusCode).toBe(200);
    for (const response of [missing, anonymousInvisible, authenticatedInvisible]) {
      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual(envelope(404));
    }
    expect(anonymousInvisible.json()).toEqual(missing.json());
    expect(authenticatedInvisible.json()).toEqual(missing.json());
  });
});

describe('dependency graph format and renderer configuration', () => {
  it('renders SVG with the configured absolute executable and font arguments', async () => {
    const fake = await configureDot();
    await setSystemParameter('font_file', '/fonts/DependencyTree.ttf');
    const { bugs } = await makeBugs(1, 'svg');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bugs[0]!.id}/dependencygraph?format=svg`,
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('image/svg+xml');
    expect(res.body).toContain('FAKE-DOT-OUTPUT');
    expect(fake.calls()[0]!.argv).toEqual([
      '-Tsvg',
      '-Nfontname=/fonts/DependencyTree.ttf',
      '-Efontname=/fonts/DependencyTree.ttf',
      '-Gfontname=/fonts/DependencyTree.ttf',
    ]);
  });

  it('retains PNG as the default format', async () => {
    const fake = await configureDot();
    const { bugs } = await makeBugs(1, 'png-default');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bugs[0]!.id}/dependencygraph`,
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('image/png');
    expect(fake.calls()[0]!.argv).toContain('-Tpng');
  });

  it('returns a 400 envelope for an unsupported format without invoking dot', async () => {
    const fake = await configureDot();
    const { bugs } = await makeBugs(1, 'bad-format');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bugs[0]!.id}/dependencygraph?format=jpg`,
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(fake.calls()).toEqual([]);
  });

  it.each(['', 'relative/dot'])('returns a 404 envelope for webdotbase %s', async (webdotbase) => {
    await setSystemParameter('webdotbase', webdotbase);
    const { bugs } = await makeBugs(1, 'bad-webdot');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bugs[0]!.id}/dependencygraph`,
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
  });

  it('masks renderer failures in a standard 500 envelope', async () => {
    const fake = await configureDot(23);
    const { bugs } = await makeBugs(1, 'failed-dot');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bugs[0]!.id}/dependencygraph`,
    });

    expect(res.statusCode).toBe(500);
    expect(res.json()).toEqual(envelope(500));
    expect(res.body).not.toContain(fake.dotPath);
    expect(res.body).not.toContain('private renderer diagnostic');
  });
});

describe('dependency graph transitive DOT', () => {
  it('emits blocker and blocked edges in blockedBug to blockerBug direction without duplicates', async () => {
    const fake = await configureDot();
    const { bugs } = await makeBugs(5, 'dot-tree');
    const [root, blocker, grandblocker, blocked, shared] = bugs;
    await link(blocker!.id, root!.id);
    await link(grandblocker!.id, blocker!.id);
    await link(root!.id, blocked!.id);
    await link(shared!.id, root!.id);
    await link(shared!.id, blocker!.id);

    const res = await app.inject({ method: 'GET', url: `/rest/bug/${root!.id}/dependencygraph` });

    expect(res.statusCode).toBe(200);
    const source = fake.calls()[0]!.source;
    expect(source).toContain(`${root!.id} -> ${blocker!.id};`);
    expect(source).toContain(`${blocker!.id} -> ${grandblocker!.id};`);
    expect(source).toContain(`${blocked!.id} -> ${root!.id};`);
    expect(source.match(new RegExp(`${root!.id} -> ${shared!.id};`, 'g'))).toHaveLength(1);
    expect(source).toContain('node [shape=box]');
  });

  it('applies depth and hide_resolved controls to DOT traversal', async () => {
    const fake = await configureDot();
    const { bugs } = await makeBugs(4, 'dot-controls');
    const [root, open, deeper, resolved] = bugs;
    await prisma.bug.update({
      where: { id: resolved!.id },
      data: { status: 'RESOLVED', resolution: 'FIXED' },
    });
    await link(open!.id, root!.id);
    await link(deeper!.id, open!.id);
    await link(resolved!.id, root!.id);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${root!.id}/dependencygraph?maxdepth=1&hide_resolved=1`,
    });

    expect(res.statusCode).toBe(200);
    const source = fake.calls()[0]!.source;
    expect(source).toContain(`${root!.id} -> ${open!.id};`);
    expect(source).not.toMatch(new RegExp(`\\b${deeper!.id}\\b`));
    expect(source).not.toMatch(new RegExp(`\\b${resolved!.id}\\b`));
  });

  it('excludes invisible nodes and their descendants from DOT source', async () => {
    const fake = await configureDot();
    const { bugs } = await makeBugs(3, 'dot-hidden');
    const [root, hidden, grandchild] = bugs;
    const group = await createGroupRow('dot-tree-hidden');
    await prisma.bugGroup.create({ data: { bugId: hidden!.id, groupId: group.id } });
    await prisma.bug.update({ where: { id: hidden!.id }, data: { summary: 'DOT SECRET SUMMARY' } });
    await link(hidden!.id, root!.id);
    await link(grandchild!.id, hidden!.id);

    const res = await app.inject({ method: 'GET', url: `/rest/bug/${root!.id}/dependencygraph` });

    expect(res.statusCode).toBe(200);
    const source = fake.calls()[0]!.source;
    expect(source).not.toMatch(new RegExp(`\\b${hidden!.id}\\b`));
    expect(source).not.toMatch(new RegExp(`\\b${grandchild!.id}\\b`));
    expect(source).not.toContain('DOT SECRET SUMMARY');
  });
});
