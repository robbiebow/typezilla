/**
 * Contract for the builder (M3 task 8):
 * `prisma/schema.prisma` defines `enum VisibilityControl { NA Open Shown Mandatory }` and
 * `model ProductGroupControl` with composite id `[productId, groupId]`, `memberControl` and
 * `otherControl` (default NA), and `entry`, `canConfirm`, `editBugs` (default false).
 * FKs to Product and Group; migration `20260101000011_product_group_control`.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { createGroupRow, createProduct, setControl } from '../helpers/fixtures';

describe('ProductGroupControl table', () => {
  it('persists a row with an enum value and applies defaults', async () => {
    const product = await createProduct();
    const group = await createGroupRow('g');

    await setControl(product.id, group.id, { memberControl: 'Mandatory' });

    const row = await prisma.productGroupControl.findUniqueOrThrow({
      where: { productId_groupId: { productId: product.id, groupId: group.id } },
    });
    expect(row).toMatchObject({
      memberControl: 'Mandatory',
      otherControl: 'NA',
      entry: false,
      canConfirm: false,
      editBugs: false,
    });
  });

  it('rejects a duplicate (productId, groupId) with P2002', async () => {
    const product = await createProduct();
    const group = await createGroupRow('g');
    await setControl(product.id, group.id);

    await expect(setControl(product.id, group.id)).rejects.toMatchObject({ code: 'P2002' });
  });

  it('rejects a row whose product does not exist', async () => {
    const group = await createGroupRow('g');

    await expect(setControl(999_999, group.id)).rejects.toThrow();
  });

  it('rejects a row whose group does not exist', async () => {
    const product = await createProduct();

    await expect(setControl(product.id, 999_999)).rejects.toThrow();
  });

  it('rejects an invalid enum value', async () => {
    const product = await createProduct();
    const group = await createGroupRow('g');

    await expect(
      prisma.productGroupControl.create({
        data: { productId: product.id, groupId: group.id, memberControl: 'Bogus' as never },
      }),
    ).rejects.toThrow();
  });

  it('is empty at the start of each test (truncateAll clears it)', async () => {
    expect(await prisma.productGroupControl.count()).toBe(0);
    const product = await createProduct();
    const group = await createGroupRow('g');
    await setControl(product.id, group.id);
  });

  it('is empty again in the next test after a row was inserted', async () => {
    expect(await prisma.productGroupControl.count()).toBe(0);
  });
});
