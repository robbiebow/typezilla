import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import {
  clearSentMails,
  flushMailQueue,
  getSentMails,
  getTransport,
} from '../../src/notifications/transport';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';

const set = setSystemParameter;

const mail = {
  to: 'recipient@example.org',
  subject: 'Queued notification',
  text: 'This message should be persisted.',
};

describe('persistent MTA mail queue', () => {
  beforeEach(() => {
    clearSentMails();
  });

  it('stores a pending MailQueueEntry instead of capturing mail when use_mailer_queue is on', async () => {
    // Arrange
    await set('use_mailer_queue', '1');

    // Act
    await getTransport().sendMail(mail);

    // Assert
    const rows = await prisma.mailQueueEntry.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]?.mail).toEqual(mail);
    expect(rows[0]?.deliveredAt).toBeNull();
    expect(rows[0]?.abandonedAt).toBeNull();
    expect(getSentMails()).toEqual([]);
  });

  it('delivers a pending row exactly once and records its delivery and attempt', async () => {
    // Arrange
    const entry = await prisma.mailQueueEntry.create({ data: { mail } });

    // Act
    await flushMailQueue();
    await flushMailQueue();

    // Assert
    expect(getSentMails()).toHaveLength(1);
    expect(getSentMails()[0]).toMatchObject(mail);
    const persisted = await prisma.mailQueueEntry.findUnique({ where: { id: entry.id } });
    expect(persisted?.deliveredAt).not.toBeNull();
    expect(persisted?.attempts).toBe(1);
  });

  it('delivers an unclaimed row inserted directly by another instance', async () => {
    // Arrange: no in-memory send in this process creates this entry.
    const otherInstanceMail = { ...mail, subject: 'Inserted by another instance' };
    const entry = await prisma.mailQueueEntry.create({
      data: { mail: otherInstanceMail },
    });

    // Act
    await flushMailQueue();

    // Assert
    expect(getSentMails()).toHaveLength(1);
    expect(getSentMails()[0]).toMatchObject(otherInstanceMail);
    const persisted = await prisma.mailQueueEntry.findUnique({ where: { id: entry.id } });
    expect(persisted?.deliveredAt).not.toBeNull();
  });

  it('delivers one pending row exactly once across two concurrent flushes', async () => {
    // Arrange
    await prisma.mailQueueEntry.create({ data: { mail } });

    // Act
    await Promise.all([flushMailQueue(), flushMailQueue()]);

    // Assert
    expect(getSentMails()).toHaveLength(1);
    expect(getSentMails()[0]).toMatchObject(mail);
  });

  it('reclaims an expired claim but leaves a fresh claim untouched', async () => {
    // Arrange
    const staleMail = { ...mail, subject: 'Claimed by a dead instance' };
    const freshMail = { ...mail, subject: 'Claimed by a live instance' };
    const stale = await prisma.mailQueueEntry.create({
      data: {
        mail: staleMail,
        attempts: 2,
        claimToken: 'dead-instance',
        claimedAt: new Date(Date.now() - 11 * 60 * 1000),
      },
    });
    const fresh = await prisma.mailQueueEntry.create({
      data: {
        mail: freshMail,
        attempts: 3,
        claimToken: 'live-instance',
        claimedAt: new Date(),
      },
    });

    // Act
    await flushMailQueue();

    // Assert
    expect(getSentMails()).toHaveLength(1);
    expect(getSentMails()[0]).toMatchObject(staleMail);
    const persistedStale = await prisma.mailQueueEntry.findUnique({ where: { id: stale.id } });
    expect(persistedStale?.deliveredAt).not.toBeNull();
    expect(persistedStale?.attempts).toBe(3);

    const persistedFresh = await prisma.mailQueueEntry.findUnique({ where: { id: fresh.id } });
    expect(persistedFresh?.deliveredAt).toBeNull();
    expect(persistedFresh?.attempts).toBe(3);
    expect(persistedFresh?.claimToken).toBe('live-instance');
  });
});
