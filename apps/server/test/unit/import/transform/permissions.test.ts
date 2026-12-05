import { describe, expect, it } from 'vitest';
import { mapGroupControl, diffVisibility } from '../../../../src/import/transform/permissions';
import { collectWarnings } from './helpers';

const row = {
  group_id: 3,
  product_id: 8,
  entry: 1,
  membercontrol: 2,
  othercontrol: 1,
  canedit: 0,
  editcomponents: 0,
  editbugs: 1,
  canconfirm: 0,
};

describe('mapGroupControl (source ids kept; the writer maps them)', () => {
  it('returns a ProductGroupControlRecord-shaped object plus the source productId', () => {
    expect(mapGroupControl(row)).toEqual({
      productId: 8,
      groupId: 3,
      memberControl: 'Open',
      otherControl: 'Shown',
      entry: true,
      canConfirm: false,
      editBugs: true,
    });
  });

  it('maps canconfirm to canConfirm', () => {
    expect(mapGroupControl({ ...row, canconfirm: 1 }).canConfirm).toBe(true);
  });

  it('maps membercontrol and othercontrol through mapControlValue', () => {
    const c = mapGroupControl({ ...row, membercontrol: 3, othercontrol: 0 });

    expect([c.memberControl, c.otherControl]).toEqual(['Mandatory', 'NA']);
  });

  it.each([['canedit'], ['editcomponents']])('warns CANEDIT_IGNORED when %s is set', (col) => {
    const { warnings, warn } = collectWarnings();

    mapGroupControl({ ...row, [col]: 1 }, warn);

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({
      code: 'CANEDIT_IGNORED',
      entity: 'group_control',
      sourceId: 8,
    });
  });

  it('does not warn when canedit and editcomponents are 0', () => {
    const { warnings, warn } = collectWarnings();
    mapGroupControl(row, warn);

    expect(warnings).toEqual([]);
  });
});

// Reality check: canSeeProduct already blocks non-members on Mandatory in EITHER control, so it is
// not looser than Bugzilla on product visibility. What Typezilla cannot model is Mandatory
// forcing every bug into the group (per-bug groups), so diffVisibility flags every Mandatory row.
const ctl = (productId: number, groupId: number, memberControl: string, otherControl: string) => ({
  productId,
  groupId,
  memberControl,
  otherControl,
  entry: false,
  canConfirm: false,
  editBugs: false,
});

describe('diffVisibility', () => {
  it('warns STRICTER_CONTROL for a product whose othercontrol is Mandatory', () => {
    const { warnings, warn } = collectWarnings();

    diffVisibility([ctl(8, 3, 'Shown', 'Mandatory')] as never, warn);

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({ code: 'STRICTER_CONTROL', entity: 'product', sourceId: 8 });
  });

  it('warns STRICTER_CONTROL when membercontrol is Mandatory', () => {
    const { warnings, warn } = collectWarnings();

    diffVisibility([ctl(8, 3, 'Mandatory', 'NA')] as never, warn);

    expect(warnings.map((w) => w.code)).toEqual(['STRICTER_CONTROL']);
  });

  it('emits no warning when controls are permissive', () => {
    const { warnings, warn } = collectWarnings();

    diffVisibility(
      [ctl(1, 3, 'Open', 'Shown'), ctl(2, 4, 'NA', 'NA'), ctl(3, 5, 'Shown', 'Open')] as never,
      warn,
    );

    expect(warnings).toEqual([]);
  });

  it('warns once per product group row, naming only the restrictive products', () => {
    const { warnings, warn } = collectWarnings();

    diffVisibility(
      [
        ctl(1, 3, 'Open', 'Open'),
        ctl(2, 3, 'Open', 'Mandatory'),
        ctl(2, 4, 'Mandatory', 'Mandatory'),
      ] as never,
      warn,
    );

    expect(warnings.map((w) => w.sourceId)).toEqual([2, 2]);
  });
});
