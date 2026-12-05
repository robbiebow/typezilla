/**
 * Contract (M4 Wave C task 13, see docs/plans/pv1-014-m4-brief.md §2 decisions 10-11):
 * `src/repositories/whineRepository.ts`:
 * - createWhine(userId, input: {
 *     savedSearchId: number;
 *     recipients: string[];        // emails, validated against User.email case-insensitively
 *     cadence: 'daily' | 'weekly';
 *     dayOfWeek?: number | null;   // ISO 1=Mon … 7=Sun, required iff weekly
 *     hourUtc?: number;            // 0-23, default 9
 *   }): Promise<{
 *     id, savedSearchId, createdByUserId, cadence, dayOfWeek, hourUtc, isActive,
 *     lastRunAt, createdAt, recipients: string[]
 *   }>
 *   - Saved-search access follows getSavedSearch: NotFoundError for a missing search or
 *     another user's private search; a shared search of another user is allowed.
 *   - An unknown recipient address is a ValidationError naming the address.
 *   - A weekly schedule without dayOfWeek (or a daily one with it) is a ValidationError;
 *     hourUtc outside 0-23 is a ValidationError.
 * - listWhines(userId): the user's own schedules (with recipients), id asc.
 * - deleteWhine(id, userId): owner or member of the `admin` group may delete;
 *   another user gets ForbiddenError; a missing id gets NotFoundError.
 */
import { describe, expect, it, vi } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { prisma } from '../../src/db';
import { ForbiddenError, NotFoundError, ValidationError } from '../../src/errors';
import { createSavedSearch } from '../../src/repositories/savedSearchRepository';
import { createWhine, deleteWhine, listWhines } from '../../src/repositories/whineRepository';
import { addToGroup, createGroupRow, createUser } from '../helpers/fixtures';

const chart: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];

const ownSearch = async (userId: number) => createSavedSearch(userId, 'n', chart);

describe('createWhine', () => {
  it('persists a daily schedule with recipients, defaulting hourUtc 9 and isActive true', async () => {
    const user = await createUser();
    const recipient = await createUser();
    const saved = await ownSearch(user.id);

    const whine = await createWhine(user.id, {
      savedSearchId: saved.id,
      recipients: [recipient.email],
      cadence: 'daily',
    });

    expect(whine).toMatchObject({
      id: expect.any(Number),
      savedSearchId: saved.id,
      createdByUserId: user.id,
      cadence: 'daily',
      dayOfWeek: null,
      hourUtc: 9,
      isActive: true,
      lastRunAt: null,
    });
    expect(whine.recipients).toEqual([recipient.email]);
  });

  it('persists a weekly schedule with its dayOfWeek and hourUtc', async () => {
    const user = await createUser();
    const saved = await ownSearch(user.id);

    const whine = await createWhine(user.id, {
      savedSearchId: saved.id,
      recipients: [user.email],
      cadence: 'weekly',
      dayOfWeek: 3,
      hourUtc: 0,
    });

    expect(whine).toMatchObject({ cadence: 'weekly', dayOfWeek: 3, hourUtc: 0 });
  });

  it('throws NotFoundError for a missing saved search', async () => {
    const user = await createUser();
    await expect(
      createWhine(user.id, { savedSearchId: 999_999, recipients: [user.email], cadence: 'daily' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws NotFoundError for another user’s private saved search', async () => {
    const owner = await createUser();
    const other = await createUser();
    const saved = await ownSearch(owner.id);

    await expect(
      createWhine(other.id, {
        savedSearchId: saved.id,
        recipients: [other.email],
        cadence: 'daily',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('allows a whine on another user’s shared saved search', async () => {
    const owner = await createUser();
    const other = await createUser();
    const saved = await createSavedSearch(owner.id, 'n', chart, true);

    const whine = await createWhine(other.id, {
      savedSearchId: saved.id,
      recipients: [other.email],
      cadence: 'daily',
    });

    expect(whine.savedSearchId).toBe(saved.id);
  });

  it('throws ValidationError naming an unknown recipient address', async () => {
    const user = await createUser();
    const saved = await ownSearch(user.id);

    await expect(
      createWhine(user.id, {
        savedSearchId: saved.id,
        recipients: ['nobody@nowhere.io'],
        cadence: 'daily',
      }),
    ).rejects.toThrow(/nobody@nowhere\.io/);
    await expect(
      createWhine(user.id, {
        savedSearchId: saved.id,
        recipients: ['nobody@nowhere.io'],
        cadence: 'daily',
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('matches a recipient email case-insensitively against users', async () => {
    const user = await createUser({ email: 'Whiner@x.io' });
    await createUser({ email: 'MiXeD@x.io' });
    const saved = await ownSearch(user.id);

    const whine = await createWhine(user.id, {
      savedSearchId: saved.id,
      recipients: ['mixed@x.io'],
      cadence: 'daily',
    });

    expect(whine.recipients).toEqual(['mixed@x.io']);
  });

  it('de-duplicates recipients case-insensitively, keeping the first given form', async () => {
    const user = await createUser();
    await createUser({ email: 'MiXeD@x.io' });
    const saved = await ownSearch(user.id);

    const whine = await createWhine(user.id, {
      savedSearchId: saved.id,
      recipients: ['mixed@x.io', 'MiXeD@x.io', 'MIXED@x.io'],
      cadence: 'daily',
    });

    expect(whine.recipients).toEqual(['mixed@x.io']);
  });

  it('throws ValidationError for a weekly schedule without dayOfWeek', async () => {
    const user = await createUser();
    const saved = await ownSearch(user.id);

    await expect(
      createWhine(user.id, {
        savedSearchId: saved.id,
        recipients: [user.email],
        cadence: 'weekly',
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('throws ValidationError for a daily schedule with dayOfWeek', async () => {
    const user = await createUser();
    const saved = await ownSearch(user.id);

    await expect(
      createWhine(user.id, {
        savedSearchId: saved.id,
        recipients: [user.email],
        cadence: 'daily',
        dayOfWeek: 3,
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('accepts hourUtc boundary values 0 and 23', async () => {
    const user = await createUser();
    const saved = await ownSearch(user.id);

    const a = await createWhine(user.id, {
      savedSearchId: saved.id,
      recipients: [user.email],
      cadence: 'daily',
      hourUtc: 0,
    });
    const b = await createWhine(user.id, {
      savedSearchId: saved.id,
      recipients: [user.email],
      cadence: 'daily',
      hourUtc: 23,
    });

    expect([a.hourUtc, b.hourUtc]).toEqual([0, 23]);
  });

  it('throws ValidationError for hourUtc outside 0-23', async () => {
    const user = await createUser();
    const saved = await ownSearch(user.id);

    await expect(
      createWhine(user.id, {
        savedSearchId: saved.id,
        recipients: [user.email],
        cadence: 'daily',
        hourUtc: 24,
      }),
    ).rejects.toBeInstanceOf(ValidationError);
    await expect(
      createWhine(user.id, {
        savedSearchId: saved.id,
        recipients: [user.email],
        cadence: 'daily',
        hourUtc: -1,
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });
});

describe('createWhine — transactional (M5 review finding: event + queries + schedule commit together)', () => {
  it('rolls the whine event and queries back when the schedule insert fails', async () => {
    const user = await createUser();
    const primary = await ownSearch(user.id);
    const extra = await ownSearch(user.id); // a second search forces the whine event to be created

    // Let the real transaction machinery run, but make the schedule insert inside it fail.
    const original = prisma.$transaction.bind(prisma);
    const spy = vi.spyOn(prisma, '$transaction').mockImplementation(((
      fn: (tx: unknown) => Promise<unknown>,
    ) =>
      original(async (tx) => {
        const real = (tx as { whineSchedule: { create: unknown } }).whineSchedule;
        const failing = {
          ...real,
          create: async () => {
            throw new Error('injected schedule failure');
          },
        };
        return fn(
          new Proxy(tx, { get: (t, p) => (p === 'whineSchedule' ? failing : (t as never)[p]) }),
        );
      })) as never);
    try {
      await expect(
        createWhine(user.id, {
          savedSearchId: primary.id,
          savedSearchIds: [extra.id],
          recipients: [user.email],
          cadence: 'daily',
        }),
      ).rejects.toThrow('injected schedule failure');
      expect(await prisma.whineEvent.count()).toBe(0);
      expect(await prisma.whineSchedule.count()).toBe(0);
    } finally {
      spy.mockRestore();
    }
  });
});

describe('listWhines', () => {
  it("returns the user's own schedules only, with recipients", async () => {
    const a = await createUser();
    const b = await createUser();
    const savedA = await ownSearch(a.id);
    const savedB = await ownSearch(b.id);
    const a1 = await createWhine(a.id, {
      savedSearchId: savedA.id,
      recipients: [a.email],
      cadence: 'daily',
    });
    const a2 = await createWhine(a.id, {
      savedSearchId: savedA.id,
      recipients: [a.email, b.email],
      cadence: 'weekly',
      dayOfWeek: 5,
    });
    await createWhine(b.id, { savedSearchId: savedB.id, recipients: [b.email], cadence: 'daily' });

    const list = await listWhines(a.id);

    expect(list.map((w: { id: number }) => w.id)).toEqual([a1.id, a2.id]);
    expect(list.find((w: { id: number }) => w.id === a2.id)!.recipients).toEqual([
      a.email,
      b.email,
    ]);
  });
});

describe('deleteWhine', () => {
  it('lets the owner delete and removes the recipients with it', async () => {
    const user = await createUser();
    const saved = await ownSearch(user.id);
    const whine = await createWhine(user.id, {
      savedSearchId: saved.id,
      recipients: [user.email],
      cadence: 'daily',
    });

    await deleteWhine(whine.id, user.id);

    expect(await prisma.whineSchedule.count({ where: { id: whine.id } })).toBe(0);
    expect(await prisma.whineRecipient.count({ where: { scheduleId: whine.id } })).toBe(0);
  });

  it('throws ForbiddenError for another user', async () => {
    const owner = await createUser();
    const other = await createUser();
    const saved = await ownSearch(owner.id);
    const whine = await createWhine(owner.id, {
      savedSearchId: saved.id,
      recipients: [owner.email],
      cadence: 'daily',
    });

    await expect(deleteWhine(whine.id, other.id)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('lets an admin delete any schedule', async () => {
    const owner = await createUser();
    const saved = await ownSearch(owner.id);
    const whine = await createWhine(owner.id, {
      savedSearchId: saved.id,
      recipients: [owner.email],
      cadence: 'daily',
    });
    const admin = await createUser();
    const group =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(admin.id, group.id);

    await deleteWhine(whine.id, admin.id);

    expect(await prisma.whineSchedule.count({ where: { id: whine.id } })).toBe(0);
  });

  it('throws NotFoundError for a missing id', async () => {
    const user = await createUser();
    await expect(deleteWhine(999_999, user.id)).rejects.toBeInstanceOf(NotFoundError);
  });
});
