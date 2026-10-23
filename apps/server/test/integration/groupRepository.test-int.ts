import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ConflictError, NotFoundError } from '../../src/errors';
import { addMember, createGroup, removeMember } from '../../src/repositories/groupRepository';
import { createUser } from '../helpers/fixtures';

const membership = (userId: number, groupId: number) =>
  prisma.groupMember.findUnique({ where: { userId_groupId: { userId, groupId } } });

describe('createGroup', () => {
  it('persists the group and returns it', async () => {
    const group = await createGroup({ name: 'admins' });

    const row = await prisma.group.findUniqueOrThrow({ where: { id: group.id } });
    expect(row.name).toBe('admins');
  });

  it('throws ConflictError for a duplicate name', async () => {
    await createGroup({ name: 'admins' });

    await expect(createGroup({ name: 'admins' })).rejects.toBeInstanceOf(ConflictError);
  });

  it('throws on an empty name without writing', async () => {
    await expect(createGroup({ name: '' })).rejects.toThrow();

    expect(await prisma.group.count()).toBe(0);
  });
});

describe('addMember', () => {
  it('creates a GroupMember row', async () => {
    const user = await createUser();
    const group = await createGroup({ name: 'g' });

    await addMember(group.id, user.id);

    expect(await membership(user.id, group.id)).not.toBeNull();
  });

  it('throws ConflictError when the user is already a member', async () => {
    const user = await createUser();
    const group = await createGroup({ name: 'g' });
    await addMember(group.id, user.id);

    await expect(addMember(group.id, user.id)).rejects.toBeInstanceOf(ConflictError);
  });

  it('throws NotFoundError for an unknown group', async () => {
    const user = await createUser();

    await expect(addMember(999_999, user.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws NotFoundError for an unknown user', async () => {
    const group = await createGroup({ name: 'g' });

    await expect(addMember(group.id, 999_999)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('removeMember', () => {
  it('deletes the GroupMember row', async () => {
    const user = await createUser();
    const group = await createGroup({ name: 'g' });
    await addMember(group.id, user.id);

    await removeMember(group.id, user.id);

    expect(await membership(user.id, group.id)).toBeNull();
  });

  it('throws NotFoundError when the user is not a member', async () => {
    const user = await createUser();
    const group = await createGroup({ name: 'g' });

    await expect(removeMember(group.id, user.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('leaves other members untouched', async () => {
    const a = await createUser();
    const b = await createUser();
    const group = await createGroup({ name: 'g' });
    await addMember(group.id, a.id);
    await addMember(group.id, b.id);

    await removeMember(group.id, a.id);

    expect(await membership(b.id, group.id)).not.toBeNull();
  });
});
