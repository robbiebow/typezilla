/**
 * M3 Wave B task 15 (integration): chart search over custom fields. Contract for the builder:
 *
 * - `listBugs` loads the custom field definitions (loadDefinitions) and passes them to
 *   `compileChart(chart, { customFields })`. Chart values are strings; a BOOLEAN cf uses '1'/'0';
 *   a DATE cf uses `YYYY-MM-DD` with equals/lessThan/greaterThan; SELECT/MULTI equals means
 *   "has this option"; isEmpty matches a bug with no row for the field.
 * - An unknown `cf_` name (not in the definitions) is a ValidationError -> REST 400 envelope.
 * - Product visibility still filters the results (a matching bug in a hidden product is excluded).
 * - The REST search route is `GET /rest/bug?chart=<json>` (existing convention).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ValidationError } from '../../src/errors';
import { listBugs } from '../../src/repositories/bugRepository';
import { createCustomField, invalidate } from '../../src/repositories/customFieldRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  invalidate();
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const chart = (field: string, operator: string, value?: string): BooleanChart => [
  [{ field, operator, value } as never],
];
const ids = (r: { bugs: { id: number }[] }) => r.bugs.map((b) => b.id).sort((a, b) => a - b);

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function authHeaders() {
  const { key } = await createApiKeyFor(await createUser());
  return { authorization: `ApiKey ${key}` };
}

/** Creates one bug of each "shape" for the five fields; returns the bug ids. */
async function seedShapes() {
  const t = await createTaxonomy();
  const text = await createCustomField({ name: 'cf_s_text', label: 'Text', type: 'TEXT' });
  const team = await createCustomField({
    name: 'cf_s_team',
    label: 'Team',
    type: 'SELECT',
    options: [{ value: 'A' }, { value: 'B' }],
  });
  const tags = await createCustomField({
    name: 'cf_s_tags',
    label: 'Tags',
    type: 'MULTI_SELECT',
    options: [{ value: 'X' }, { value: 'Y' }],
  });
  const flag = await createCustomField({ name: 'cf_s_flag', label: 'Flag', type: 'BOOLEAN' });
  const due = await createCustomField({ name: 'cf_s_due', label: 'Due', type: 'DATE' });
  const option = (field: typeof team, value: string) =>
    field.options.find((o) => o.value === value)!.id;

  const hit = await insertBug(t);
  const other = await insertBug(t);
  const none = await insertBug(t); // no custom values at all
  await prisma.bugCustomValue.createMany({
    data: [
      { bugId: hit.id, fieldId: text.id, valueText: 'needle in a haystack' },
      { bugId: other.id, fieldId: text.id, valueText: 'nothing here' },
      { bugId: hit.id, fieldId: team.id, optionId: option(team, 'B') },
      { bugId: other.id, fieldId: team.id, optionId: option(team, 'A') },
      { bugId: hit.id, fieldId: tags.id, optionId: option(tags, 'X') },
      { bugId: hit.id, fieldId: tags.id, optionId: option(tags, 'Y') },
      { bugId: other.id, fieldId: tags.id, optionId: option(tags, 'X') },
      { bugId: hit.id, fieldId: flag.id, value: '1' },
      { bugId: other.id, fieldId: flag.id, value: '0' },
      { bugId: hit.id, fieldId: due.id, valueDate: new Date('2024-06-15') },
      { bugId: other.id, fieldId: due.id, valueDate: new Date('2024-09-01') },
    ],
  });
  return { t, hit, other, none };
}

describe('task 15: chart filters per type', () => {
  it('filters by a TEXT cf equals', async () => {
    const { hit } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, {
      chart: chart('cf_s_text', 'equals', 'needle in a haystack'),
    });

    expect(ids(r)).toEqual([hit.id]);
    expect(r.total).toBe(1);
  });

  it('filters by a TEXT cf contains', async () => {
    const { hit } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, { chart: chart('cf_s_text', 'contains', 'haystack') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by a SELECT cf equals (option value)', async () => {
    const { hit } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, { chart: chart('cf_s_team', 'equals', 'B') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by a MULTI_SELECT cf equals as has-this-option', async () => {
    const { hit } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, { chart: chart('cf_s_tags', 'equals', 'Y') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by a BOOLEAN cf equals "1"', async () => {
    const { hit } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, { chart: chart('cf_s_flag', 'equals', '1') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by a BOOLEAN cf equals "0"', async () => {
    const { other } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, { chart: chart('cf_s_flag', 'equals', '0') });

    expect(ids(r)).toEqual([other.id]);
  });

  it('filters by a DATE cf equals', async () => {
    const { hit } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, { chart: chart('cf_s_due', 'equals', '2024-06-15') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by a DATE cf lessThan', async () => {
    const { hit } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, { chart: chart('cf_s_due', 'lessThan', '2024-07-01') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by a DATE cf greaterThan', async () => {
    const { other } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, { chart: chart('cf_s_due', 'greaterThan', '2024-07-01') });

    expect(ids(r)).toEqual([other.id]);
  });

  it('isEmpty matches only bugs with no row for the field', async () => {
    const { none } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, { chart: chart('cf_s_due', 'isEmpty') });

    expect(ids(r)).toEqual([none.id]);
  });

  it('isNotEmpty matches only bugs with a row for the field', async () => {
    const { hit, other } = await seedShapes();
    const user = await createUser();

    const r = await listBugs(user.id, { chart: chart('cf_s_due', 'isNotEmpty') });

    expect(ids(r)).toEqual([hit.id, other.id]);
  });
});

describe('task 15: unknown cf_ names and visibility', () => {
  it('rejects an unknown cf_ name with ValidationError', async () => {
    await seedShapes();
    const user = await createUser();

    await expect(
      listBugs(user.id, { chart: chart('cf_s_missing', 'equals', 'x') }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('rejects an invalid date value with ValidationError (400, not a 500)', async () => {
    await seedShapes();
    const user = await createUser();

    await expect(
      listBugs(user.id, { chart: chart('cf_s_due', 'equals', 'not-a-date') }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('still filters by product visibility', async () => {
    const group = await createGroupRow('secret');
    const open = await createTaxonomy('open');
    const hidden = await createTaxonomy('hidden');
    await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
    const text = await createCustomField({ name: 'cf_s_text', label: 'Text', type: 'TEXT' });
    const visible = await insertBug(open);
    const invisible = await insertBug(hidden);
    await prisma.bugCustomValue.createMany({
      data: [
        { bugId: visible.id, fieldId: text.id, valueText: 'needle' },
        { bugId: invisible.id, fieldId: text.id, valueText: 'needle' },
      ],
    });
    const user = await createUser();
    const member = await createUser();
    await addToGroup(member.id, group.id);

    expect(ids(await listBugs(user.id, { chart: chart('cf_s_text', 'equals', 'needle') }))).toEqual(
      [visible.id],
    );
    // Fixed authoring bug: ids() sorts ascending and visible is created first,
    // so the expected order is [visible, invisible], not descending.
    expect(
      ids(await listBugs(member.id, { chart: chart('cf_s_text', 'equals', 'needle') })),
    ).toEqual([visible.id, invisible.id]);
  });
});

describe('task 15: REST search route', () => {
  it('filters by a cf_ chart condition over REST', async () => {
    const { hit } = await seedShapes();
    const chartJson = JSON.stringify([
      [{ field: 'cf_s_text', operator: 'contains', value: 'haystack' }],
    ]);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${encodeURIComponent(chartJson)}`,
      headers: await authHeaders(),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().total).toBe(1);
    expect(res.json().data.map((b: { id: number }) => b.id)).toEqual([hit.id]);
  });

  it('returns the 400 envelope for an unknown cf_ name over REST', async () => {
    await seedShapes();
    const chartJson = JSON.stringify([[{ field: 'cf_s_missing', operator: 'equals', value: 'x' }]]);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug?chart=${encodeURIComponent(chartJson)}`,
      headers: await authHeaders(),
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });
});
