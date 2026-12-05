import { describe, expect, it } from 'vitest';
import { ValidationError } from '../../src/errors';
import {
  MAX_TREE_BUGS,
  type DependencyTree,
  type DependencyTreeNode,
} from '../../src/repositories/dependencyRepository';
import { buildDependencyGraphDot } from '../../src/routes/features/dependencyGraph';

function node(id: number, children: DependencyTreeNode[] = []): DependencyTreeNode {
  return {
    id,
    summary: `Bug ${id}`,
    status: 'CONFIRMED',
    resolution: null,
    children,
  };
}

/** One root shared by both directions plus (uniqueCount - 1) blockers. */
function syntheticTree(uniqueCount: number): DependencyTree {
  const root = node(1);
  const dependsOnRoot = node(1);
  let cursor = dependsOnRoot;
  for (let id = 2; id <= uniqueCount; id += 1) {
    cursor.children = [node(id)];
    cursor = cursor.children[0]!;
  }
  return {
    bugId: 1,
    maxdepth: 0,
    realdepth: uniqueCount,
    hideResolved: false,
    dependsOn: dependsOnRoot,
    blocked: root,
  };
}

describe('dependency graph visible-bug guard', () => {
  it('accepts exactly 2000 unique visible bugs across both trees', () => {
    const tree = syntheticTree(2000);

    expect(() => buildDependencyGraphDot(tree)).not.toThrow();
  });

  it('rejects 2001 unique visible bugs with ValidationError before rendering', () => {
    const tree = syntheticTree(2001);

    expect(() => buildDependencyGraphDot(tree)).toThrow(ValidationError);
    expect(() => buildDependencyGraphDot(tree)).toThrow(/2000/);
  });

  it('shares the MAX_TREE_BUGS limit with the tree traversal guard', () => {
    const tree = syntheticTree(MAX_TREE_BUGS + 1);

    expect(() => buildDependencyGraphDot(tree)).toThrow(ValidationError);
  });
});
