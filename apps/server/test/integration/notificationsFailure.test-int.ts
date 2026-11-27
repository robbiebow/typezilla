// Separate file: vi.mock of the transport must not leak into notifications.test-int.ts
// (the integration config runs with isolate:false).
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { prisma } from '../../src/db';

const failing = vi.hoisted(() => ({ sendMail: vi.fn() }));
vi.mock('../../src/notifications/transport', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../src/notifications/transport')>()),
  getTransport: () => failing,
}));

import { updateBug } from '../../src/repositories/bugRepository';
import { addComment } from '../../src/repositories/commentRepository';
import { createTaxonomy, createUser } from '../helpers/fixtures';

async function makeBug() {
  const tax = await createTaxonomy('1');
  await createUser({ email: 'reporter@x.io' });
  return prisma.bug.create({
    data: {
      productId: tax.product.id,
      componentId: tax.component.id,
      versionId: tax.version.id,
      summary: 's',
      status: 'UNCONFIRMED',
      reporterEmail: 'reporter@x.io',
    },
  });
}

beforeEach(() => {
  failing.sendMail.mockReset();
  failing.sendMail.mockRejectedValue(new Error('smtp down'));
});

describe('mail failure (M7 task 16)', () => {
  it('still applies updateBug when the transport throws', async () => {
    const bug = await makeBug();

    const updated = await updateBug(bug.id, { status: 'CONFIRMED' }, 'actor@x.io');

    expect(updated.status).toBe('CONFIRMED');
    expect(failing.sendMail).toHaveBeenCalled();
  });

  it('still persists and returns the comment when the transport throws', async () => {
    const bug = await makeBug();

    const c = await addComment(bug.id, 'actor@x.io', 'hi');

    expect(c.text).toBe('hi');
    expect(failing.sendMail).toHaveBeenCalled();
    expect(await prisma.bugComment.count({ where: { bugId: bug.id } })).toBe(1);
  });
});
