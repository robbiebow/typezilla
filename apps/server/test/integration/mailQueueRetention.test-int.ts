import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/repositories/systemParameterRepository', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/repositories/systemParameterRepository')>();
  return { ...actual, getSystemParameterValues: vi.fn(actual.getSystemParameterValues) };
});

import { prisma } from '../../src/db';
import {
  pruneMailQueue,
  pruneWhineNagState,
  runRetention,
} from '../../src/notifications/mailQueueRetention';
import { getSystemParameterValues } from '../../src/repositories/systemParameterRepository';

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = new Date('2030-06-15T12:00:00.000Z');
const MAIL = { to: 'retention@example.org', subject: 'Retention', text: 'Retention test' };

function daysAgo(days: number): Date {
  return new Date(NOW.getTime() - days * DAY_MS);
}

function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

async function setParameterValues(mail: string, nag: string): Promise<void> {
  vi.mocked(getSystemParameterValues).mockResolvedValue({
    mail_queue_retention_days: mail,
    whine_nag_retention_days: nag,
  });
}

describe('mail queue and whine nag retention', () => {
  it('pruneMailQueue deletes only strictly expired terminal rows and is idempotent', async () => {
    // Arrange
    const deliveredExpired = await prisma.mailQueueEntry.create({
      data: { mail: MAIL, deliveredAt: daysAgo(8) },
    });
    const abandonedExpired = await prisma.mailQueueEntry.create({
      data: { mail: MAIL, abandonedAt: daysAgo(8) },
    });
    const survivors = await Promise.all([
      prisma.mailQueueEntry.create({ data: { mail: MAIL } }),
      prisma.mailQueueEntry.create({
        data: { mail: MAIL, claimToken: 'fresh-claim', claimedAt: daysAgo(8) },
      }),
      prisma.mailQueueEntry.create({ data: { mail: MAIL, deliveredAt: daysAgo(7) } }),
      prisma.mailQueueEntry.create({
        data: { mail: MAIL, deliveredAt: new Date(NOW.getTime() - 60 * 60 * 1000) },
      }),
      prisma.mailQueueEntry.create({
        data: { mail: MAIL, abandonedAt: new Date(NOW.getTime() - 60 * 60 * 1000) },
      }),
      prisma.mailQueueEntry.create({ data: { mail: MAIL, deliveredAt: daysAgo(-1) } }),
    ]);

    // Act
    const first = await pruneMailQueue(NOW, 7);
    const second = await pruneMailQueue(NOW, 7);

    // Assert
    expect(first).toEqual({ deleted: 2 });
    expect(second).toEqual({ deleted: 0 });
    expect(await prisma.mailQueueEntry.findUnique({ where: { id: deliveredExpired.id } })).toBeNull();
    expect(await prisma.mailQueueEntry.findUnique({ where: { id: abandonedExpired.id } })).toBeNull();
    const remaining = await prisma.mailQueueEntry.findMany({ select: { id: true } });
    expect(remaining.map(({ id }) => id).sort((a, b) => a - b)).toEqual(
      survivors.map(({ id }) => id).sort((a, b) => a - b),
    );
  });

  it('runRetention applies registry defaults, zero retention, and disables invalid values independently', async () => {
    // Arrange: absent stored values resolve to the registry defaults of seven days.
    const expiredMail = await prisma.mailQueueEntry.create({
      data: { mail: MAIL, deliveredAt: daysAgo(8) },
    });
    const freshMail = await prisma.mailQueueEntry.create({
      data: { mail: MAIL, deliveredAt: daysAgo(1) },
    });
    await prisma.whineNagState.create({ data: { id: 1, lastNagDay: utcDay(daysAgo(8)) } });
    await setParameterValues('7', '7');

    // Act
    const defaults = await runRetention(NOW);

    // Assert
    expect(defaults).toEqual({ mailDeleted: 1, nagReset: 1 });
    expect(await prisma.mailQueueEntry.findUnique({ where: { id: expiredMail.id } })).toBeNull();
    expect(await prisma.mailQueueEntry.findUnique({ where: { id: freshMail.id } })).not.toBeNull();
    expect(await prisma.whineNagState.findUnique({ where: { id: 1 } })).toEqual({ id: 1, lastNagDay: null });

    // Arrange: zero expires only terminal timestamps strictly before now.
    await prisma.mailQueueEntry.deleteMany();
    await setParameterValues('0', '0');
    const past = await prisma.mailQueueEntry.create({
      data: { mail: MAIL, abandonedAt: new Date(NOW.getTime() - 1) },
    });
    const atNow = await prisma.mailQueueEntry.create({ data: { mail: MAIL, deliveredAt: NOW } });
    const future = await prisma.mailQueueEntry.create({ data: { mail: MAIL, deliveredAt: daysAgo(-1) } });

    // Act
    const zero = await runRetention(NOW);

    // Assert
    expect(zero).toEqual({ mailDeleted: 1, nagReset: 0 });
    expect(await prisma.mailQueueEntry.findUnique({ where: { id: past.id } })).toBeNull();
    expect(await prisma.mailQueueEntry.findUnique({ where: { id: atNow.id } })).not.toBeNull();
    expect(await prisma.mailQueueEntry.findUnique({ where: { id: future.id } })).not.toBeNull();

    for (const invalid of ['-1', '', 'not-a-number', 'Infinity', 'NaN']) {
      // Arrange: each side can be disabled without affecting the other.
      await prisma.mailQueueEntry.deleteMany();
      const retained = await prisma.mailQueueEntry.create({
        data: { mail: MAIL, deliveredAt: daysAgo(30) },
      });
      await prisma.whineNagState.update({ where: { id: 1 }, data: { lastNagDay: utcDay(daysAgo(30)) } });
      await setParameterValues(invalid, '0');

      // Act
      const invalidMail = await runRetention(NOW);

      // Assert
      expect(invalidMail).toEqual({ mailDeleted: 0, nagReset: 1 });
      expect(await prisma.mailQueueEntry.findUnique({ where: { id: retained.id } })).not.toBeNull();

      // Arrange
      await prisma.whineNagState.update({ where: { id: 1 }, data: { lastNagDay: utcDay(daysAgo(30)) } });
      await setParameterValues('0', invalid);

      // Act
      const invalidNag = await runRetention(NOW);

      // Assert
      expect(invalidNag).toEqual({ mailDeleted: 1, nagReset: 0 });
      expect(await prisma.whineNagState.findUnique({ where: { id: 1 } })).toEqual({
        id: 1,
        lastNagDay: utcDay(daysAgo(30)),
      });
    }
  });

  it('pruneWhineNagState resets only expired markers without deleting or creating the singleton', async () => {
    // Arrange
    await prisma.whineNagState.create({ data: { id: 1, lastNagDay: utcDay(daysAgo(8)) } });

    // Act
    const expired = await pruneWhineNagState(NOW, 7);

    // Assert
    expect(expired).toEqual({ reset: 1 });
    expect(await prisma.whineNagState.findMany()).toEqual([{ id: 1, lastNagDay: null }]);

    for (const untouchedDay of [utcDay(NOW), utcDay(daysAgo(-1)), null]) {
      // Arrange
      await prisma.whineNagState.update({ where: { id: 1 }, data: { lastNagDay: untouchedDay } });

      // Act
      const untouched = await pruneWhineNagState(NOW, 7);

      // Assert
      expect(untouched).toEqual({ reset: 0 });
      expect(await prisma.whineNagState.findMany()).toEqual([{ id: 1, lastNagDay: untouchedDay }]);
    }

    // Arrange
    await prisma.whineNagState.deleteMany();

    // Act
    const missing = await pruneWhineNagState(NOW, 7);

    // Assert: absence does not cause singleton creation.
    expect(missing).toEqual({ reset: 0 });
    expect(await prisma.whineNagState.count()).toBe(0);

    // Arrange: zero clears days before today, but never today's marker.
    await prisma.whineNagState.create({ data: { id: 1, lastNagDay: utcDay(daysAgo(1)) } });

    // Act
    const zeroExpired = await pruneWhineNagState(NOW, 0);

    // Assert
    expect(zeroExpired).toEqual({ reset: 1 });
    expect(await prisma.whineNagState.findMany()).toEqual([{ id: 1, lastNagDay: null }]);

    // Arrange
    await prisma.whineNagState.update({ where: { id: 1 }, data: { lastNagDay: utcDay(NOW) } });

    // Act
    const zeroToday = await pruneWhineNagState(NOW, 0);

    // Assert
    expect(zeroToday).toEqual({ reset: 0 });
    expect(await prisma.whineNagState.findMany()).toEqual([{ id: 1, lastNagDay: utcDay(NOW) }]);
  });
});
