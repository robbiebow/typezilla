import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { truncateAll } from '../helpers/db';
import {
  createComponent,
  createProduct,
  createUser,
  createTaxonomy,
  insertBug,
} from '../helpers/fixtures';

async function makeBug() {
  const taxonomy = await createTaxonomy();
  const bug = await insertBug(taxonomy);
  return { ...taxonomy, bug };
}

describe('schema: classification and product (task 3)', () => {
  it('persists a classification', async () => {
    const created = await prisma.classification.create({ data: { name: 'X' } });

    const found = await prisma.classification.findUnique({ where: { id: created.id } });

    expect(found?.name).toBe('X');
  });

  it('persists a product linked to its classification', async () => {
    const classification = await prisma.classification.create({ data: { name: 'X' } });

    const product = await prisma.product.create({
      data: { name: 'P', classificationId: classification.id },
    });

    const found = await prisma.product.findUnique({ where: { id: product.id } });
    expect(found).toMatchObject({ name: 'P', classificationId: classification.id });
  });
});

describe('schema: component and componentCc (task 4)', () => {
  it('persists a component with a default assignee linked to its product', async () => {
    const product = await createProduct();

    const component = await prisma.component.create({
      data: { name: 'C', productId: product.id, defaultAssignee: 'a@x.io' },
    });

    const found = await prisma.component.findUnique({ where: { id: component.id } });
    expect(found).toMatchObject({ name: 'C', productId: product.id, defaultAssignee: 'a@x.io' });
  });

  it('persists a componentCc row linking a component to an email', async () => {
    const product = await createProduct();
    const component = await createComponent(product.id);

    const cc = await prisma.componentCc.create({
      data: { componentId: component.id, email: 'cc@x.io' },
    });

    const rows = await prisma.componentCc.findMany({ where: { componentId: component.id } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: cc.id, componentId: component.id, email: 'cc@x.io' });
  });
});

describe('schema: version and milestone (task 5)', () => {
  it('persists a version linked to a product', async () => {
    const product = await createProduct();

    const version = await prisma.version.create({ data: { name: '1.0', productId: product.id } });

    const found = await prisma.version.findUnique({ where: { id: version.id } });
    expect(found).toMatchObject({ name: '1.0', productId: product.id });
  });

  it('persists a milestone linked to a product', async () => {
    const product = await createProduct();

    const milestone = await prisma.milestone.create({
      data: { name: '---', productId: product.id },
    });

    const found = await prisma.milestone.findUnique({ where: { id: milestone.id } });
    expect(found).toMatchObject({ name: '---', productId: product.id });
  });

  it('rejects a duplicate version name within the same product', async () => {
    const product = await createProduct();
    await prisma.version.create({ data: { name: '1.0', productId: product.id } });

    const duplicate = prisma.version.create({ data: { name: '1.0', productId: product.id } });

    await expect(duplicate).rejects.toMatchObject({ code: 'P2002' });
  });

  it('allows the same version name in different products', async () => {
    const p1 = await createProduct('P1');
    const p2 = await createProduct('P2');
    await prisma.version.create({ data: { name: '1.0', productId: p1.id } });

    const other = await prisma.version.create({ data: { name: '1.0', productId: p2.id } });

    expect(other.productId).toBe(p2.id);
  });

  it('rejects a duplicate milestone name within the same product', async () => {
    const product = await createProduct();
    await prisma.milestone.create({ data: { name: 'M1', productId: product.id } });

    const duplicate = prisma.milestone.create({ data: { name: 'M1', productId: product.id } });

    await expect(duplicate).rejects.toMatchObject({ code: 'P2002' });
  });
});

describe('schema: bug (task 6)', () => {
  it('persists a bug with default severity, priority and null resolution', async () => {
    const { bug } = await makeBug();

    const found = await prisma.bug.findUnique({ where: { id: bug.id } });

    expect(found).toMatchObject({
      summary: 's',
      status: 'UNCONFIRMED',
      reporterEmail: 'r@x.io',
      severity: 'normal',
      priority: 'P3',
      resolution: null,
    });
  });

  it('links the bug to its product, component and version', async () => {
    const { bug, product, component, version } = await makeBug();

    const found = await prisma.bug.findUnique({ where: { id: bug.id } });

    expect(found).toMatchObject({
      productId: product.id,
      componentId: component.id,
      versionId: version.id,
    });
  });

  it('rejects a bug whose product does not exist', async () => {
    const { component, version } = await makeBug();

    const orphan = prisma.bug.create({
      data: {
        productId: 999_999,
        componentId: component.id,
        versionId: version.id,
        summary: 's',
        status: 'UNCONFIRMED',
        reporterEmail: 'r@x.io',
      },
    });

    await expect(orphan).rejects.toMatchObject({ code: 'P2003' });
  });
});

describe('schema: bugComment (task 7)', () => {
  it('persists a comment with isPrivate defaulting to false and a numeric id', async () => {
    const { bug } = await makeBug();

    const comment = await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'r@x.io', text: 'hello' },
    });

    expect(typeof comment.id).toBe('number');
    expect(comment.isPrivate).toBe(false);
    expect(comment).toMatchObject({ bugId: bug.id, authorEmail: 'r@x.io', text: 'hello' });
    expect(comment.createdAt).toBeInstanceOf(Date);
  });

  it('assigns increasing ids to successive comments', async () => {
    const { bug } = await makeBug();

    const first = await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'r@x.io', text: 'one' },
    });
    const second = await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: 'r@x.io', text: 'two' },
    });

    expect(second.id).toBeGreaterThan(first.id);
  });
});

describe('schema: bugActivity (task 8)', () => {
  it('persists an activity row with a non-null createdAt', async () => {
    const { bug } = await makeBug();

    const activity = await prisma.bugActivity.create({
      data: { bugId: bug.id, actorEmail: 'u@x.io', field: 'summary', oldValue: 'a', newValue: 'b' },
    });

    expect(activity).toMatchObject({
      bugId: bug.id,
      actorEmail: 'u@x.io',
      field: 'summary',
      oldValue: 'a',
      newValue: 'b',
    });
    expect(activity.createdAt).toBeInstanceOf(Date);
  });
});

describe('schema: identity tables (M2 task 1)', () => {
  const future = () => new Date(Date.now() + 3_600_000);
  const newUser = (email = 'u@x.io') =>
    prisma.user.create({ data: { email, passwordHash: 'h' } });

  it('persists a user that is inactive by default with a createdAt', async () => {
    const user = await newUser();

    const found = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });

    expect(found).toMatchObject({ email: 'u@x.io', passwordHash: 'h', isActive: false });
    expect(found.createdAt).toBeInstanceOf(Date);
  });

  it('rejects a second user with the same email', async () => {
    await newUser('dup@x.io');

    const duplicate = newUser('dup@x.io');

    await expect(duplicate).rejects.toMatchObject({ code: 'P2002' });
  });

  it('persists a session with a string id linked to its user', async () => {
    const user = await newUser();

    await prisma.session.create({ data: { id: 'sess-1', userId: user.id, expiresAt: future() } });

    const found = await prisma.session.findUniqueOrThrow({ where: { id: 'sess-1' } });
    expect(found.userId).toBe(user.id);
    expect(found.createdAt).toBeInstanceOf(Date);
  });

  it('rejects a session whose user does not exist', async () => {
    const orphan = prisma.session.create({
      data: { id: 's', userId: 999_999, expiresAt: future() },
    });

    await expect(orphan).rejects.toMatchObject({ code: 'P2003' });
  });

  it('persists an activation token with null usedAt', async () => {
    const user = await newUser();

    const row = await prisma.activationToken.create({
      data: { token: 'tok', userId: user.id, expiresAt: future() },
    });

    expect(row.usedAt).toBeNull();
  });

  it('rejects a duplicate activation token value', async () => {
    const user = await newUser();
    await prisma.activationToken.create({
      data: { token: 'tok', userId: user.id, expiresAt: future() },
    });

    const duplicate = prisma.activationToken.create({
      data: { token: 'tok', userId: user.id, expiresAt: future() },
    });

    await expect(duplicate).rejects.toMatchObject({ code: 'P2002' });
  });

  it('persists an api key with null revokedAt', async () => {
    const user = await newUser();

    const row = await prisma.apiKey.create({
      data: { keyHash: 'kh', userId: user.id, name: 'ci' },
    });

    expect(row).toMatchObject({ keyHash: 'kh', name: 'ci', revokedAt: null });
    expect(row.createdAt).toBeInstanceOf(Date);
  });

  it('rejects a duplicate api key hash', async () => {
    const user = await newUser();
    await prisma.apiKey.create({ data: { keyHash: 'kh', userId: user.id, name: 'a' } });

    const duplicate = prisma.apiKey.create({
      data: { keyHash: 'kh', userId: user.id, name: 'b' },
    });

    await expect(duplicate).rejects.toMatchObject({ code: 'P2002' });
  });

  it('rejects a duplicate group name', async () => {
    await prisma.group.create({ data: { name: 'admins' } });

    const duplicate = prisma.group.create({ data: { name: 'admins' } });

    await expect(duplicate).rejects.toMatchObject({ code: 'P2002' });
  });

  it('persists a group member and rejects the same (userId, groupId) pair twice', async () => {
    const user = await newUser();
    const group = await prisma.group.create({ data: { name: 'g' } });
    await prisma.groupMember.create({ data: { userId: user.id, groupId: group.id } });

    const duplicate = prisma.groupMember.create({ data: { userId: user.id, groupId: group.id } });

    await expect(duplicate).rejects.toMatchObject({ code: 'P2002' });
  });

  it('looks a group member up by its composite primary key', async () => {
    const user = await newUser();
    const group = await prisma.group.create({ data: { name: 'g' } });
    await prisma.groupMember.create({ data: { userId: user.id, groupId: group.id } });

    const found = await prisma.groupMember.findUnique({
      where: { userId_groupId: { userId: user.id, groupId: group.id } },
    });

    expect(found).not.toBeNull();
  });

  it('rejects a group member whose group does not exist', async () => {
    const user = await newUser();

    const orphan = prisma.groupMember.create({ data: { userId: user.id, groupId: 999_999 } });

    await expect(orphan).rejects.toMatchObject({ code: 'P2003' });
  });

  it('truncateAll empties every identity table', async () => {
    const user = await newUser();
    const group = await prisma.group.create({ data: { name: 'g' } });
    await prisma.session.create({ data: { id: 's', userId: user.id, expiresAt: future() } });
    await prisma.activationToken.create({
      data: { token: 't', userId: user.id, expiresAt: future() },
    });
    await prisma.apiKey.create({ data: { keyHash: 'k', userId: user.id, name: 'n' } });
    await prisma.groupMember.create({ data: { userId: user.id, groupId: group.id } });

    await truncateAll();

    const counts = await Promise.all([
      prisma.user.count(),
      prisma.session.count(),
      prisma.activationToken.count(),
      prisma.apiKey.count(),
      prisma.group.count(),
      prisma.groupMember.count(),
    ]);
    expect(counts).toEqual([0, 0, 0, 0, 0, 0]);
  });
});

describe('schema: Attachment (task 1)', () => {
  it('round-trips content bytes as a Buffer and defaults isObsolete to false', async () => {
    const { bug } = await makeBug();
    const bytes = Buffer.from([0, 1, 2, 255, 254, 0]);

    const row = await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'a@x.io',
        filename: 'f.bin',
        mimeType: 'application/octet-stream',
        size: bytes.length,
        content: bytes,
      },
    });
    const found = await prisma.attachment.findUniqueOrThrow({ where: { id: row.id } });

    expect(Buffer.isBuffer(found.content)).toBe(true);
    expect(Buffer.compare(Buffer.from(found.content), bytes)).toBe(0);
    expect(found.isObsolete).toBe(false);
    expect(found.createdAt).toBeInstanceOf(Date);
  });
});

describe('schema: FlagType / Flag (task 9)', () => {
  async function makeAttachment(bugId: number) {
    return prisma.attachment.create({
      data: {
        bugId,
        authorEmail: 'a@x.io',
        filename: 'f',
        mimeType: 'text/plain',
        size: 1,
        content: Buffer.from('x'),
      },
    });
  }

  it('persists a FlagType with its defaults', async () => {
    const t = await prisma.flagType.create({ data: { name: 'review' } });

    expect(t).toMatchObject({
      name: 'review',
      isActive: true,
      isRequestable: false,
      isMultiplicable: false,
      targetBugs: true,
      targetAttachments: true,
    });
  });

  it('persists a Flag with a null attachmentId', async () => {
    const { bug } = await makeBug();
    const t = await prisma.flagType.create({ data: { name: 'review' } });

    const flag = await prisma.flag.create({
      data: { bugId: bug.id, flagTypeId: t.id, status: '+', setterEmail: 's@x.io' },
    });

    expect(flag.attachmentId).toBeNull();
    expect(flag.requesteeEmail).toBeNull();
    expect(flag.status).toBe('+');
  });

  it('persists a Flag with an attachmentId', async () => {
    const { bug } = await makeBug();
    const att = await makeAttachment(bug.id);
    const t = await prisma.flagType.create({ data: { name: 'review' } });

    const flag = await prisma.flag.create({
      data: { bugId: bug.id, attachmentId: att.id, flagTypeId: t.id, status: '?', setterEmail: 's@x.io' },
    });

    expect(flag.attachmentId).toBe(att.id);
  });

  it('rejects a duplicate FlagType name with P2002', async () => {
    await prisma.flagType.create({ data: { name: 'review' } });

    await expect(prisma.flagType.create({ data: { name: 'review' } })).rejects.toMatchObject({
      code: 'P2002',
    });
  });
});

describe('schema: EmailPreference (M7 task 3)', () => {
  it('rejects a second row with the same (userId, event) with P2002', async () => {
    const u = await createUser();
    await prisma.emailPreference.create({ data: { userId: u.id, event: 'COMMENT', enabled: false } });

    await expect(
      prisma.emailPreference.create({ data: { userId: u.id, event: 'COMMENT' } }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('defaults enabled to true', async () => {
    const u = await createUser();

    const row = await prisma.emailPreference.create({ data: { userId: u.id, event: 'FLAG' } });

    expect(row.enabled).toBe(true);
  });

  it('deletes the rows when the user is deleted', async () => {
    const u = await createUser();
    await prisma.emailPreference.create({ data: { userId: u.id, event: 'COMMENT' } });
    await prisma.emailPreference.create({ data: { userId: u.id, event: 'FLAG' } });

    await prisma.user.delete({ where: { id: u.id } });

    expect(await prisma.emailPreference.count({ where: { userId: u.id } })).toBe(0);
  });
});

describe('schema: WatchUser (M7 task 4)', () => {
  it('rejects a duplicate (watcherId, watchedId) with P2002', async () => {
    const a = await createUser();
    const b = await createUser();
    await prisma.watchUser.create({ data: { watcherId: a.id, watchedId: b.id } });

    await expect(
      prisma.watchUser.create({ data: { watcherId: a.id, watchedId: b.id } }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('deletes the watch when the watcher is deleted', async () => {
    const a = await createUser();
    const b = await createUser();
    await prisma.watchUser.create({ data: { watcherId: a.id, watchedId: b.id } });

    await prisma.user.delete({ where: { id: a.id } });

    expect(await prisma.watchUser.count()).toBe(0);
  });

  it('deletes the watch when the watched user is deleted', async () => {
    const a = await createUser();
    const b = await createUser();
    await prisma.watchUser.create({ data: { watcherId: a.id, watchedId: b.id } });

    await prisma.user.delete({ where: { id: b.id } });

    expect(await prisma.watchUser.count()).toBe(0);
  });
});

describe('schema: BugCc (M7 task 5)', () => {
  it('rejects a duplicate (bugId, email) with P2002', async () => {
    const { bug } = await makeBug();
    await prisma.bugCc.create({ data: { bugId: bug.id, email: 'c@x.io' } });

    await expect(
      prisma.bugCc.create({ data: { bugId: bug.id, email: 'c@x.io' } }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('deletes the CC rows when the bug is deleted', async () => {
    const { bug } = await makeBug();
    await prisma.bugCc.create({ data: { bugId: bug.id, email: 'c@x.io' } });

    await prisma.bug.delete({ where: { id: bug.id } });

    expect(await prisma.bugCc.count({ where: { bugId: bug.id } })).toBe(0);
  });
});

describe('schema: BugVote (M5 wave 1)', () => {
  it('starts empty (truncateAll clears it)', async () => {
    expect(await prisma.bugVote.count()).toBe(0);
  });
});
