import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { runSeed } from '../../src/db/seed';

describe('runSeed (task 9)', () => {
  it('creates the Unclassified classification', async () => {
    await runSeed();

    const found = await prisma.classification.findMany({ where: { name: 'Unclassified' } });

    expect(found).toHaveLength(1);
  });

  it('creates TestProduct under Unclassified', async () => {
    await runSeed();

    const product = await prisma.product.findFirstOrThrow({
      where: { name: 'TestProduct' },
      include: { classification: true },
    });

    expect(product.classification.name).toBe('Unclassified');
  });

  it('creates TestComponent with a default assignee under TestProduct', async () => {
    await runSeed();

    const component = await prisma.component.findFirstOrThrow({
      where: { name: 'TestComponent' },
      include: { product: true },
    });

    expect(component.product.name).toBe('TestProduct');
    expect(component.defaultAssignee).toBe('triage@example.com');
  });

  it('creates version "unspecified" under TestProduct', async () => {
    await runSeed();

    const version = await prisma.version.findFirstOrThrow({
      where: { name: 'unspecified' },
      include: { product: true },
    });

    expect(version.product.name).toBe('TestProduct');
  });

  it('is idempotent: running twice creates no duplicates', async () => {
    await runSeed();
    await runSeed();

    const counts = await Promise.all([
      prisma.classification.count(),
      prisma.product.count(),
      prisma.component.count(),
      prisma.version.count(),
    ]);

    expect(counts).toEqual([1, 1, 1, 1]);
  });
});
