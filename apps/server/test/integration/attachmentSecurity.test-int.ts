/**
 * M1 gate security pass, tester A. Attachment write-path authorization and
 * private-attachment information leaks.
 *
 * Contract for the builder (HTTP-level, no implementation may leak through):
 *
 * 1. `PATCH /rest/attachment/:id`, `PUT /rest/attachment/:id` and
 *    `DELETE /rest/attachment/:id` require bug visibility (per-bug group
 *    restrictions) plus edit authorization (author / editbugs / admin as
 *    applicable). A user who cannot see the bug gets 404 (existence not
 *    leaked), an unauthorized editor gets 403, and the row is never modified.
 *    In particular, a non-insider may not flip `isPrivate`, and a non-insider
 *    may not even learn that a private attachment exists (404 on write too).
 * 2. `POST /rest/bug/:id/attachment` accepts `is_private=1` (multipart field)
 *    for insiders only: a non-insider uploading with it gets 403 and nothing
 *    is created; an insider's upload becomes a private attachment.
 * 3. Private attachment filenames/descriptions never reach non-insiders
 *    through bugmail or the history endpoints (`/rest/bug/:id/history` and
 *    `/rest/v1/bug/:id/history`), while insiders still receive them.
 * 4. Deletion stays gated by `allow_attachment_deletion`: unauthorized users
 *    get 403 even when it is enabled, and authorized callers (the author)
 *    keep the intended delete behavior.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../../src/app";
import { prisma } from "../../src/db";
import {
  clearSentMails,
  getSentMails,
} from "../../src/notifications/transport";
import { createAttachment } from "../../src/repositories/attachmentRepository";
import { setSystemParameter } from "../../src/repositories/systemParameterRepository";
import type { CreateAttachmentInput } from "@typezilla/shared";
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
  setControl,
} from "../helpers/fixtures";

const makeBug = (suffix = "sec1") => createTaxonomy(suffix).then(insertBug);
const file = (
  over: Partial<CreateAttachmentInput> = {},
): CreateAttachmentInput =>
  ({
    filename: "plain.txt",
    mimeType: "text/plain",
    content: Buffer.from("attachment body"),
    ...over,
  }) as CreateAttachmentInput;

/** Raw multipart body builder (same wire format as restApi.test-int.ts). */
function multipart(
  parts: {
    name: string;
    value: string | Buffer;
    filename?: string;
    type?: string;
  }[],
) {
  const boundary = "----secboundary";
  const chunks: Buffer[] = [];
  for (const p of parts) {
    let head = `--${boundary}\r\nContent-Disposition: form-data; name="${p.name}"`;
    if (p.filename) head += `; filename="${p.filename}"`;
    head += "\r\n";
    if (p.type) head += `Content-Type: ${p.type}\r\n`;
    chunks.push(
      Buffer.from(`${head}\r\n`),
      Buffer.from(p.value),
      Buffer.from("\r\n"),
    );
  }
  chunks.push(Buffer.from(`--${boundary}--\r\n`));
  return {
    payload: Buffer.concat(chunks),
    contentType: `multipart/form-data; boundary=${boundary}`,
  };
}

const upload = (
  url: string,
  cookie: string,
  parts: Parameters<typeof multipart>[0],
) => {
  const { payload, contentType } = multipart(parts);
  return app.inject({
    method: "POST",
    url,
    headers: { cookie, "content-type": contentType },
    payload,
  });
};

let app: ReturnType<typeof buildApp>;

describe("attachment security (M1 gate, tester A)", () => {
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  /** An insider group member, an outsider with no privileges, and the insider group id. */
  async function insiderAndOutsider(suffix: string) {
    const insiderGroup =
      (await prisma.group.findUnique({ where: { name: "insider" } })) ??
      (await createGroupRow("insider"));
    const insider = await createUser({ email: `insider-${suffix}@x.io` });
    await addToGroup(insider.id, insiderGroup.id);
    const outsider = await createUser({ email: `outsider-${suffix}@x.io` });
    return { insider, outsider, insiderGroup };
  }

  /** A bug restricted to a group the given users are not members of. */
  async function hiddenBug(suffix: string) {
    const taxonomy = await createTaxonomy(suffix);
    const group = await createGroupRow(`sec-${suffix}`);
    await setControl(taxonomy.product.id, group.id, {
      memberControl: "Mandatory",
    });
    const bug = await insertBug(taxonomy, { summary: `sec-${suffix} hidden` });
    await prisma.bugGroup.create({
      data: { bugId: bug.id, groupId: group.id },
    });
    return bug;
  }

  /** Inserts an attachment row directly (no mail, no activity side effects). */
  async function insertAttachment(
    bugId: number,
    over: Record<string, unknown> = {},
  ) {
    const content = Buffer.from("attachment body");
    return prisma.attachment.create({
      data: {
        bugId,
        authorEmail: "author@x.io",
        filename: "doc.txt",
        description: "original description",
        mimeType: "text/plain",
        size: content.length,
        content,
        ...over,
      },
    });
  }

  // ── 1. PATCH /rest/attachment/:id — visibility + edit authorization ──────

  describe("PATCH /rest/attachment/:id authorization", () => {
    it("returns 404 and leaves the attachment untouched when the editor cannot see the bug", async () => {
      const bug = await hiddenBug("patch-hidden");
      const attachment = await insertAttachment(bug.id);
      const attacker = await createUser();
      const cookie = await loginAs(app, attacker);

      const res = await app.inject({
        method: "PATCH",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
        payload: { description: "hacked", isPrivate: true },
      });

      expect(res.statusCode).toBe(404);
      const row = await prisma.attachment.findUniqueOrThrow({
        where: { id: attachment.id },
      });
      expect(row.description).toBe("original description");
      expect(row.isPrivate).toBe(false);
    });

    it("forbids a non-author non-editbugs editor from changing a visible bug attachment", async () => {
      const bug = await makeBug("patch-auth");
      const attachment = await insertAttachment(bug.id);
      const bystander = await createUser();
      const cookie = await loginAs(app, bystander);

      const res = await app.inject({
        method: "PATCH",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
        payload: { description: "hacked" },
      });

      expect(res.statusCode).toBe(403);
      const row = await prisma.attachment.findUniqueOrThrow({
        where: { id: attachment.id },
      });
      expect(row.description).toBe("original description");
    });

    it("allows the author to edit their own attachment (intended behavior retained)", async () => {
      const bug = await makeBug("patch-author");
      const author = await createUser({ email: "author@x.io" });
      const attachment = await insertAttachment(bug.id, {
        authorEmail: author.email,
      });
      const cookie = await loginAs(app, author);

      const res = await app.inject({
        method: "PATCH",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
        payload: { description: "second take" },
      });

      expect(res.statusCode).toBe(200);
      expect(
        (
          await prisma.attachment.findUniqueOrThrow({
            where: { id: attachment.id },
          })
        ).description,
      ).toBe("second take");
    });

    it("forbids a non-insider from making an attachment private", async () => {
      const bug = await makeBug("patch-priv");
      const author = await createUser();
      const attachment = await insertAttachment(bug.id, {
        authorEmail: author.email,
      });
      const cookie = await loginAs(app, author);

      const res = await app.inject({
        method: "PATCH",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
        payload: { isPrivate: true },
      });

      expect(res.statusCode).toBe(403);
      expect(
        (
          await prisma.attachment.findUniqueOrThrow({
            where: { id: attachment.id },
          })
        ).isPrivate,
      ).toBe(false);
    });

    it("PATCH returns 404 to a non-insider for a private attachment (existence not leaked)", async () => {
      const bug = await makeBug("patch-leak");
      const { outsider } = await insiderAndOutsider("patch-leak");
      const attachment = await insertAttachment(bug.id, {
        filename: "secret-data.txt",
        isPrivate: true,
      });
      const cookie = await loginAs(app, outsider);

      const res = await app.inject({
        method: "PATCH",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
        payload: { description: "hacked" },
      });

      expect(res.statusCode).toBe(404);
      expect(res.body).not.toContain("secret-data.txt");
      const row = await prisma.attachment.findUniqueOrThrow({
        where: { id: attachment.id },
      });
      expect(row.description).toBe("original description");
    });
  });

  // ── 2. PUT /rest/attachment/:id — visibility + edit authorization ─────────

  describe("PUT /rest/attachment/:id authorization", () => {
    it("returns 404 and does not obsolete the attachment when the caller cannot see the bug", async () => {
      const bug = await hiddenBug("put-hidden");
      const attachment = await insertAttachment(bug.id);
      const attacker = await createUser();
      const cookie = await loginAs(app, attacker);

      const res = await app.inject({
        method: "PUT",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
        payload: { isObsolete: true },
      });

      expect(res.statusCode).toBe(404);
      expect(
        (
          await prisma.attachment.findUniqueOrThrow({
            where: { id: attachment.id },
          })
        ).isObsolete,
      ).toBe(false);
    });

    it("returns 403 to a non-author non-editbugs caller on a visible bug", async () => {
      const bug = await makeBug("put-auth");
      const attachment = await insertAttachment(bug.id);
      const bystander = await createUser();
      const cookie = await loginAs(app, bystander);

      const res = await app.inject({
        method: "PUT",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
        payload: { isObsolete: true },
      });

      expect(res.statusCode).toBe(403);
      expect(
        (
          await prisma.attachment.findUniqueOrThrow({
            where: { id: attachment.id },
          })
        ).isObsolete,
      ).toBe(false);
    });
  });

  // ── 3. POST /rest/bug/:id/attachment — who may create private attachments ─

  describe("POST /rest/bug/:id/attachment is_private", () => {
    it("returns 403 and creates nothing when a non-insider uploads with is_private=1", async () => {
      const bug = await makeBug("post-priv-out");
      const { outsider } = await insiderAndOutsider("post-priv-out");
      const cookie = await loginAs(app, outsider);

      const res = await upload(`/rest/bug/${bug.id}/attachment`, cookie, [
        {
          name: "file",
          value: Buffer.from("body"),
          filename: "sneaky.txt",
          type: "text/plain",
        },
        { name: "is_private", value: "1" },
      ]);

      expect(res.statusCode).toBe(403);
      const rows = await prisma.attachment.findMany({
        where: { bugId: bug.id },
      });
      expect(rows).toHaveLength(0);
    });

    it("creates a private attachment for an insider uploading with is_private=1", async () => {
      const bug = await makeBug("post-priv-in");
      const { insider } = await insiderAndOutsider("post-priv-in");
      const cookie = await loginAs(app, insider);

      const res = await upload(`/rest/bug/${bug.id}/attachment`, cookie, [
        {
          name: "file",
          value: Buffer.from("body"),
          filename: "eyes-only.txt",
          type: "text/plain",
        },
        { name: "is_private", value: "1" },
      ]);

      expect(res.statusCode).toBe(201);
      const row = await prisma.attachment.findFirstOrThrow({
        where: { bugId: bug.id },
      });
      expect(row.isPrivate).toBe(true);
    });
  });

  // ── 4. Bugmail must not leak private attachment data to non-insiders ──────

  describe("bugmail privacy", () => {
    beforeEach(() => {
      clearSentMails();
    });

    it("hides a private attachment filename and description from non-insider mail, insiders still get them", async () => {
      const taxonomy = await createTaxonomy("mail");
      const { insider, outsider } = await insiderAndOutsider("mail");
      const bug = await insertBug(taxonomy, {
        summary: "mail privacy",
        reporterEmail: outsider.email,
      });
      await prisma.bugCc.create({
        data: { bugId: bug.id, email: insider.email },
      });

      // Repo-level creation (the POST multipart form has no description field);
      // the assertion targets the notification channel, which is the leak.
      await createAttachment(
        bug.id,
        insider.email,
        file({
          filename: "secret-data.txt",
          description: "classified payload",
          isPrivate: true,
        }),
      );

      const mails = getSentMails();
      const outsiderMail = mails.find((m) => String(m.to) === outsider.email);
      const insiderMail = mails.find((m) => String(m.to) === insider.email);
      // Gate 3: a private-only change set sends a non-insider nothing at all
      // (no empty bugmail), which also means no leak of the private data.
      expect(outsiderMail).toBeUndefined();
      expect(insiderMail).toBeDefined();

      const text = (m: { text?: unknown }) => String(m.text ?? "");
      expect(text(insiderMail!)).toContain("secret-data.txt");
      expect(text(insiderMail!)).toContain("classified payload");
    });
  });

  // ── 5. History must not leak private attachment data to non-insiders ──────

  describe("history privacy", () => {
    it.each([
      ["/rest/bug/:id/history", (id: number) => `/rest/bug/${id}/history`],
      [
        "/rest/v1/bug/:id/history",
        (id: number) => `/rest/v1/bug/${id}/history`,
      ],
    ])(
      "omits private attachment history from %s for a non-insider but not for insiders",
      async (_name, url) => {
        const bug = await makeBug("hist");
        const { insider, outsider } = await insiderAndOutsider("hist");
        await createAttachment(
          bug.id,
          insider.email,
          file({
            filename: "secret-data.txt",
            description: "classified payload",
            isPrivate: true,
          }),
        );
        const privateId = (
          await prisma.attachment.findFirstOrThrow({ where: { bugId: bug.id } })
        ).id;
        const insiderCookie = await loginAs(app, insider);
        await app.inject({
          method: "PATCH",
          url: `/rest/attachment/${privateId}`,
          headers: { cookie: insiderCookie },
          payload: { description: "revised classified payload" },
        });

        const outsiderCookie = await loginAs(app, outsider);
        const outsiderRes = await app.inject({
          method: "GET",
          url: url(bug.id),
          headers: { cookie: outsiderCookie },
        });
        expect(outsiderRes.statusCode).toBe(200);
        expect(outsiderRes.body).not.toContain("secret-data.txt");
        expect(outsiderRes.body).not.toContain("classified");

        const insiderRes = await app.inject({
          method: "GET",
          url: url(bug.id),
          headers: { cookie: insiderCookie },
        });
        expect(insiderRes.statusCode).toBe(200);
        expect(insiderRes.body).toContain("secret-data.txt");
        expect(insiderRes.body).toContain("revised classified payload");
      },
    );
  });

  // ── 6. DELETE /rest/attachment/:id — authorization even when enabled ───────

  describe("DELETE /rest/attachment/:id authorization", () => {
    beforeEach(async () => {
      await setSystemParameter("allow_attachment_deletion", "1");
    });
    afterEach(async () => {
      await setSystemParameter("allow_attachment_deletion", "0");
    });

    it("returns 404 and keeps the attachment when the caller cannot see the bug, even as its author", async () => {
      const bug = await hiddenBug("del-hidden");
      const author = await createUser();
      const attachment = await insertAttachment(bug.id, {
        authorEmail: author.email,
      });
      const cookie = await loginAs(app, author);

      const res = await app.inject({
        method: "DELETE",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
      });

      expect(res.statusCode).toBe(404);
      expect(
        await prisma.attachment.findUnique({ where: { id: attachment.id } }),
      ).not.toBeNull();
    });

    it("DELETE returns 404 to a non-insider for a private attachment (existence not leaked)", async () => {
      const bug = await makeBug("del-priv");
      const { outsider, insiderGroup } = await insiderAndOutsider("del-priv");
      const stranger = await createUser();
      await addToGroup(stranger.id, insiderGroup.id); // ensure the group has members, but outsider does not
      const attachment = await insertAttachment(bug.id, {
        filename: "secret-data.txt",
        isPrivate: true,
      });
      const cookie = await loginAs(app, outsider);

      const res = await app.inject({
        method: "DELETE",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
      });

      expect(res.statusCode).toBe(404);
      expect(res.body).not.toContain("secret-data.txt");
      expect(
        await prisma.attachment.findUnique({ where: { id: attachment.id } }),
      ).not.toBeNull();
    });

    it("returns 403 to an unauthorized user even with allow_attachment_deletion enabled", async () => {
      const bug = await makeBug("del-403");
      const attachment = await insertAttachment(bug.id);
      const bystander = await createUser();
      const cookie = await loginAs(app, bystander);

      const res = await app.inject({
        method: "DELETE",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
      });

      expect(res.statusCode).toBe(403);
      expect(
        await prisma.attachment.findUnique({ where: { id: attachment.id } }),
      ).not.toBeNull();
    });

    it("lets the author delete with allow_attachment_deletion enabled (intended behavior retained)", async () => {
      const bug = await makeBug("del-author");
      const author = await createUser();
      const attachment = await insertAttachment(bug.id, {
        authorEmail: author.email,
      });
      const cookie = await loginAs(app, author);

      const res = await app.inject({
        method: "DELETE",
        url: `/rest/attachment/${attachment.id}`,
        headers: { cookie },
      });

      expect(res.statusCode).toBe(204);
      expect(
        await prisma.attachment.findUnique({ where: { id: attachment.id } }),
      ).toBeNull();
    });
  });
});
