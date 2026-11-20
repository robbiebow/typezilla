import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createTaxonomy, createUser, insertBug, loginAs } from '../helpers/fixtures';

/**
 * M1 gate2 tester G (red step): attachment PATCH must be transactional across
 * authorization and update.
 *
 * Contract for the builder (`PATCH /rest/attachment/:id` in
 * `src/routes/features/attachments.ts` + `src/repositories/attachmentRepository.ts`):
 *
 * Authorization and the row update must happen as one atomic unit that
 * re-validates the current state. An edit authorized against stale state must
 * not be applied when a concurrent change to the attachment's visibility or
 * private state lands between the authorization check and the update:
 *
 *   - the attachment becomes private while a non-insider author's PATCH is in
 *     flight: the stale edit is refused (404 — a non-insider must not even
 *     learn the attachment exists) and the row is untouched, with no activity
 *     history written for the refused edit;
 *   - the bug becomes invisible to the editor (per-bug group restriction with
 *     reporter_accessible/cclist_accessibility cleared) while the PATCH is in
 *     flight: same refusal, row untouched.
 *
 * Determinism: the route's update runs inside `prisma.$transaction`, so the
 * transaction client is proxied (same technique as flagRepository.test-int.ts)
 * and the concurrent state change is committed immediately before
 * `tx.attachment.update` delegates — exactly the authorize→update window. The
 * `changes()` counter is asserted so a silently broken interception cannot
 * produce a vacuous pass.
 *
 * RED state: `authorizeAttachmentEdit` and `updateAttachment` are two separate
 * awaits over separate reads; the update transaction never re-checks the state
 * the authorization saw. The failures below ARE the specified missing
 * behavior; no workaround is attempted.
 */

let app: ReturnType<typeof buildApp>;
const spies: Array<{ mockRestore: () => void }> = [];

beforeEach(() => {
  app = buildApp();
});

afterEach(async () => {
  for (const spy of spies.splice(0)) spy.mockRestore();
  await app.close();
});

/** A public attachment authored by `authorEmail`, inserted directly. */
function insertAttachment(bugId: number, authorEmail: string, description = 'original') {  return prisma.attachment.create({
    data: {
      bugId,
      authorEmail,
      filename: 'race.txt',
      description,
      mimeType: 'text/plain',
      size: 1,
      content: Buffer.from('x'),
      isObsolete: false,
      isPrivate: false,
      isPatch: false,
    },
  });
}

/**
 * Commits `change()` exactly once, deterministically inside the PATCH's
 * authorize→update window: the route's update runs inside `prisma.$transaction`,
 * so the transaction client is proxied (same technique as
 * flagRepository.test-int.ts) and the concurrent change is committed before
 * the update transaction's first read of the attachment row — after the
 * route-level authorization has already passed. Returns a counter of how
 * many changes landed.
 */
function changeStateDuringAttachmentUpdate(change: () => Promise<unknown>): () => number {
  const original = prisma.$transaction.bind(prisma) as (
    fn: (tx: unknown) => Promise<unknown>,
  ) => Promise<unknown>;
  let changes = 0;
  const spy = vi.spyOn(prisma, '$transaction').mockImplementation(
    ((fn: (tx: unknown) => Promise<unknown>) =>
      original((tx) =>
        fn(
          new Proxy(tx as object, {
            get: (target, prop) => {
              if (prop !== 'attachment') return (target as Record<string, unknown>)[prop as string];
              const delegate = (target as Record<string, Record<string, unknown>>).attachment;
              return new Proxy(delegate, {
                get: (d, method) => {
                  if (method === 'findUnique' && changes === 0) {
                    return async (...args: unknown[]) => {
                      changes += 1;
                      await change();
                      return (d as Record<string, (...a: unknown[]) => unknown>).findUnique(...args);
                    };
                  }
                  return d[method as string];
                },
              });
            },
          }),
        ),
      )) as never,
  );
  spies.push(spy);
  return () => changes;
}

/** Fixture: a bug reported by (and only visible to its) author, plus their attachment. */
async function authorOwnsAttachment(suffix: string) {
  const taxonomy = await createTaxonomy(suffix);
  const author = await createUser();
  const bug = await insertBug(taxonomy, { reporterEmail: author.email });
  const attachment = await insertAttachment(bug.id, author.email);
  const cookie = await loginAs(app, author);
  return { bug, author, attachment, cookie };
}

/**
 * Fixture for the visibility race: the editor authored the attachment (edit
 * rights) and can currently see the bug (no groups yet), but is NOT the bug
 * reporter, so adding the bug to a group the editor is not in makes the bug
 * invisible to them without touching the Bug row.
 */
async function editorAuthoredAttachmentOnOthersBug(suffix: string) {
  const taxonomy = await createTaxonomy(suffix);
  const reporter = await createUser();
  const editor = await createUser();
  const bug = await insertBug(taxonomy, { reporterEmail: reporter.email });
  const attachment = await insertAttachment(bug.id, editor.email);
  const group = await prisma.group.create({ data: { name: `race-vis-${suffix}` } });
  const cookie = await loginAs(app, editor);
  return { bug, editor, attachment, group, cookie };
}

const patchDescription = (id: number, cookie: string, description: string) =>
  app.inject({
    method: 'PATCH',
    url: `/rest/attachment/${id}`,
    headers: { cookie },
    payload: { description },
  });

describe('attachment PATCH vs concurrent visibility/private-state changes', () => {
  it('does not apply an edit authorized before the attachment became private', async () => {
    const { bug, attachment, cookie } = await authorOwnsAttachment('race-tx1');

    // An insider concurrently flips the attachment private while the
    // non-insider author's PATCH is between its authorization and its update.
    const changes = changeStateDuringAttachmentUpdate(() =>
      prisma.attachment.update({ where: { id: attachment.id }, data: { isPrivate: true } }),
    );

    const res = await patchDescription(attachment.id, cookie, 'stale edit');

    // Determinism guard: the concurrent flip really landed inside the window.
    expect(changes()).toBe(1);
    const row = await prisma.attachment.findUniqueOrThrow({ where: { id: attachment.id } });
    expect(row.isPrivate).toBe(true);
    // The edit was authorized against the pre-flip state; once the attachment
    // is private the non-insider author cannot even see it, so the stale edit
    // is refused (404, existence not leaked) and nothing was written.
    expect(res.statusCode).toBe(404);
    expect(row.description).toBe('original');
    expect(
      await prisma.bugActivity.count({ where: { bugId: bug.id, field: 'attachment.description' } }),
    ).toBe(0);
  });

  it('does not apply an edit authorized before the bug became invisible to the editor', async () => {
    const { bug, attachment, group, cookie } = await editorAuthoredAttachmentOnOthersBug('race-tx2');

    // Concurrently restrict the bug to a group the editor is not in: the
    // editor loses bug visibility while their PATCH is in flight.
    const changes = changeStateDuringAttachmentUpdate(() =>
      prisma.bugGroup.create({ data: { bugId: bug.id, groupId: group.id } }),
    );

    const res = await patchDescription(attachment.id, cookie, 'stale edit');

    expect(changes()).toBe(1);
    // The stale edit must not be applied: the editor can no longer see the
    // bug, so the edit authorized against the old visibility is refused.
    expect(res.statusCode).toBe(404);
    const row = await prisma.attachment.findUniqueOrThrow({ where: { id: attachment.id } });
    expect(row.description).toBe('original');
    expect(
      await prisma.bugActivity.count({ where: { bugId: bug.id, field: 'attachment.description' } }),
    ).toBe(0);
  });

  it('still applies an ordinary edit when no concurrent change happens (fixture control)', async () => {
    const { bug, attachment, cookie } = await authorOwnsAttachment('race-tx3');

    const res = await patchDescription(attachment.id, cookie, 'fresh edit');

    expect(res.statusCode).toBe(200);
    const row = await prisma.attachment.findUniqueOrThrow({ where: { id: attachment.id } });
    expect(row.description).toBe('fresh edit');
    expect(
      await prisma.bugActivity.count({ where: { bugId: bug.id, field: 'attachment.description' } }),
    ).toBe(1);
  });
});
