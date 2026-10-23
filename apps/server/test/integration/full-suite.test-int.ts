/**
 * Gate test for milestone M1 (task 21): the seed, bug repository and comment
 * repository compose end-to-end against the migrated schema.
 * Contract: see bugRepository.test-int.ts and commentRepository.test-int.ts.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { runSeed } from '../../src/db/seed';
import { createBug, listActivity, updateBug } from '../../src/repositories/bugRepository';
import { listComments } from '../../src/repositories/commentRepository';

describe('M1 end-to-end: seed, create, comment, update, audit (task 21)', () => {
  it('composes the seeded taxonomy with the bug and comment repositories and the audit trail', async () => {
    await runSeed();
    const product = await prisma.product.findFirstOrThrow({ where: { name: 'TestProduct' } });
    const component = await prisma.component.findFirstOrThrow({
      where: { name: 'TestComponent', productId: product.id },
    });
    const version = await prisma.version.findFirstOrThrow({
      where: { name: 'unspecified', productId: product.id },
    });

    const bug = await createBug({
      summary: 'End-to-end bug',
      description: 'It broke',
      productId: product.id,
      componentId: component.id,
      versionId: version.id,
      reporterEmail: 'reporter@x.io',
    });
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'dev@x.io', text: 'Looking into it' },
    });
    await updateBug(bug.id, { summary: 'End-to-end bug (renamed)', priority: 'P1' }, 'dev@x.io');

    const created = await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } });
    const { comments, total } = await listComments(bug.id);
    const activity = await listActivity(bug.id);

    expect(created).toMatchObject({
      status: 'UNCONFIRMED',
      summary: 'End-to-end bug (renamed)',
      priority: 'P1',
    });
    expect(comments.map((c) => c.text)).toEqual(['It broke', 'Looking into it']);
    expect(total).toBe(2);
    expect(activity.map((a) => [a.actorEmail, a.field, a.oldValue, a.newValue]).sort()).toEqual([
      ['dev@x.io', 'priority', 'P3', 'P1'],
      ['dev@x.io', 'summary', 'End-to-end bug', 'End-to-end bug (renamed)'],
    ]);
  });
});
