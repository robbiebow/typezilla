import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import { runDueWhines } from '../../src/whine/scheduler';
import { createTaxonomy, createUser, insertBug } from '../helpers/fixtures';

const DAY_MS = 24 * 60 * 60 * 1000;

beforeEach(() => {
  clearSentMails();
});

async function seedStaleAssignee(now: Date, label: string) {
  await setSystemParameter('whinedays', '7');
  const assignee = await createUser({ email: `${label}-assignee@x.io` });
  const tax = await createTaxonomy(label);
  const stale = await insertBug(tax, {
    status: 'NEW',
    reporterEmail: `${label}-reporter@x.io`,
    assigneeEmail: assignee.email,
  });
  const tenDaysAgo = new Date(now.getTime() - 10 * DAY_MS);
  await prisma.$executeRaw`UPDATE \`Bug\` SET updatedAt = ${tenDaysAgo} WHERE id = ${stale.id}`;
  return { assignee, stale };
}

function nagCount(email: string): number {
  return getSentMails().filter((mail) => mail.to === email).length;
}

describe('whinedays stale-assignee nag persistence', () => {
  it('sends the assignee exactly one nag for two ticks on the same UTC day', async () => {
    const now = new Date('2030-01-10T12:00:00.000Z');
    const { assignee } = await seedStaleAssignee(now, 'same-day');

    await runDueWhines(now);
    await runDueWhines(now);

    expect(nagCount(assignee.email)).toBe(1);
    const state = await prisma.whineNagState.findUnique({ where: { id: 1 } });
    expect(state?.lastNagDay).toBe(now.toISOString().slice(0, 10));
  });

  it('sends a second nag on the next UTC day and persists that day', async () => {
    const now = new Date('2030-02-10T12:00:00.000Z');
    const nextDay = new Date(now.getTime() + DAY_MS);
    const { assignee } = await seedStaleAssignee(now, 'next-day');

    await runDueWhines(now);
    await runDueWhines(nextDay);

    expect(nagCount(assignee.email)).toBe(2);
    const state = await prisma.whineNagState.findUnique({ where: { id: 1 } });
    expect(state?.lastNagDay).toBe(nextDay.toISOString().slice(0, 10));
  });

  it('sends no nag when another instance has already claimed today', async () => {
    const now = new Date('2030-03-10T12:00:00.000Z');
    const { assignee } = await seedStaleAssignee(now, 'other-instance');
    await prisma.whineNagState.create({
      data: { id: 1, lastNagDay: now.toISOString().slice(0, 10) },
    });

    await runDueWhines(now);

    expect(nagCount(assignee.email)).toBe(0);
  });

  it('does not consume the day on an empty scan and persists the day only after a later non-empty scan', async () => {
    const now = new Date('2030-04-10T12:00:00.000Z');
    await setSystemParameter('whinedays', '7');

    await runDueWhines(now);
    expect(await prisma.whineNagState.count()).toBe(0);

    const { assignee } = await seedStaleAssignee(now, 'empty-scan');
    await runDueWhines(now);

    expect(nagCount(assignee.email)).toBe(1);
    const state = await prisma.whineNagState.findUnique({ where: { id: 1 } });
    expect(state?.lastNagDay).toBe(now.toISOString().slice(0, 10));
  });

  it('sends nothing and writes no state row when whinedays is zero', async () => {
    const now = new Date('2030-05-10T12:00:00.000Z');
    const { assignee } = await seedStaleAssignee(now, 'disabled');
    await setSystemParameter('whinedays', '0');

    await runDueWhines(now);

    expect(nagCount(assignee.email)).toBe(0);
    expect(await prisma.whineNagState.count()).toBe(0);
  });
});
