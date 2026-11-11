import {
  canConfirmBug,
  canEditBug,
  canEnterBug,
  canSeeComment,
  canSeeProduct,
  type ProductGroupControlRecord,
} from '@typezilla/shared';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

const control = fc.constantFrom('NA', 'Open', 'Shown', 'Mandatory' as const) as fc.Arbitrary<
  ProductGroupControlRecord['memberControl']
>;

const groupIds = fc.uniqueArray(fc.integer({ min: 1, max: 8 }), { maxLength: 8 });

const controls = fc
  .uniqueArray(fc.integer({ min: 1, max: 8 }), { maxLength: 8 })
  .chain((ids) =>
    fc.tuple(
      ...ids.map((groupId) =>
        fc.record({
          groupId: fc.constant(groupId),
          memberControl: control,
          otherControl: control,
          entry: fc.boolean(),
          canConfirm: fc.boolean(),
          editBugs: fc.boolean(),
        }),
      ),
    ),
  ) as fc.Arbitrary<ProductGroupControlRecord[]>;

const flagFns = [canEnterBug, canConfirmBug, canEditBug];

describe('permission invariants', () => {
  it('canSeeProduct is false for a non-member of a group with memberControl Mandatory', () => {
    fc.assert(
      fc.property(groupIds, controls, (groups, rows) => {
        const blocked = rows.some(
          (r) => r.memberControl === 'Mandatory' && !groups.includes(r.groupId),
        );
        fc.pre(blocked);
        expect(canSeeProduct(groups, rows)).toBe(false);
      }),
    );
  });

  it('canSeeProduct is false for a non-member of a group with otherControl Mandatory', () => {
    fc.assert(
      fc.property(groupIds, controls, (groups, rows) => {
        const blocked = rows.some(
          (r) => r.otherControl === 'Mandatory' && !groups.includes(r.groupId),
        );
        fc.pre(blocked);
        expect(canSeeProduct(groups, rows)).toBe(false);
      }),
    );
  });

  it('a user in every row group is never denied (no false negatives)', () => {
    fc.assert(
      fc.property(controls, (rows) => {
        const all = rows.map((r) => r.groupId);
        expect(canSeeProduct(all, rows)).toBe(true);
        for (const fn of flagFns) expect(fn(all, rows)).toBe(true);
      }),
    );
  });

  it('a non-member of every flagged group never passes canEnterBug/canConfirmBug/canEditBug (no false positives)', () => {
    const flags = [
      [canEnterBug, 'entry'],
      [canConfirmBug, 'canConfirm'],
      [canEditBug, 'editBugs'],
    ] as const;
    fc.assert(
      fc.property(groupIds, controls, (groups, rows) => {
        for (const [fn, flag] of flags) {
          const flagged = rows.filter((r) => r[flag]);
          fc.pre(flagged.length > 0);
          fc.pre(flagged.every((r) => !groups.includes(r.groupId)));
          expect(fn(groups, rows)).toBe(false);
        }
      }),
    );
  });

  it('a private comment is never visible without the insider group', () => {
    fc.assert(
      fc.property(groupIds, fc.option(fc.integer({ min: 1, max: 8 })), (groups, insider) => {
        fc.pre(insider === null || !groups.includes(insider));
        expect(canSeeComment(groups, true, insider)).toBe(false);
      }),
    );
  });

  it('a public comment is always visible', () => {
    fc.assert(
      fc.property(groupIds, fc.option(fc.integer({ min: 1, max: 8 })), (groups, insider) => {
        expect(canSeeComment(groups, false, insider)).toBe(true);
      }),
    );
  });

  it('functions are pure: same output for same input and inputs are not mutated', () => {
    fc.assert(
      fc.property(groupIds, controls, (groups, rows) => {
        const groupsCopy = structuredClone(groups);
        const rowsCopy = structuredClone(rows);
        for (const fn of [canSeeProduct, ...flagFns]) {
          expect(fn(groups, rows)).toBe(fn(groups, rows));
        }
        expect(canSeeComment(groups, true, 1)).toBe(canSeeComment(groups, true, 1));
        expect(groups).toEqual(groupsCopy);
        expect(rows).toEqual(rowsCopy);
      }),
    );
  });
});
