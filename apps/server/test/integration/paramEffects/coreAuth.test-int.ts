/**
 * M2 task 23a, tester. Parameter-effect behavioral specifications for the
 * Core, General, Admin, Attachment and Auth parameters listed in
 * docs/parity/bugzilla-5.2-params.md.
 *
 * Every test in this file changes one parameter via the system parameter
 * store (the same store editparams.cgi parity writes to) and asserts that a
 * *behavior* changes on the wire — not merely that the row persists.
 * Grouped assertions always exercise the same parameter in both of its
 * settings.
 *
 * RED expectations: most of these parameter effects are not implemented yet
 * (the parameter is ignored at runtime). Each test names the behavior it
 * specifies; a pass without the owning behavior is a spec failure, not a
 * green light.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../../../src/app";
import { prisma } from "../../../src/db";
import {
  clearSentMails,
  getSentMails,
} from "../../../src/notifications/transport";
import { createAttachment } from "../../../src/repositories/attachmentRepository";
import { setSystemParameter } from "../../../src/repositories/systemParameterRepository";
import type { CreateAttachmentInput } from "@typezilla/shared";
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
} from "../../helpers/fixtures";

/** Every parameter this file touches; cleaned up in afterEach. */
const PARAMS = [
  "urlbase",
  "ssl_redirect",
  "sslbase",
  "cookiepath",
  "maintainer",
  "utf8",
  "utf8_collate",
  "shutdownhtml",
  "announcehtml",
  "upgrade_notification",
  "allowbugdeletion",
  "allowemailchange",
  "allowuserdeletion",
  "last_visit_keep_days",
  "allow_attachment_display",
  "attachment_base",
  "allow_attachment_deletion",
  "maxattachmentsize",
  "maxlocalattachment",
  "auth_env_id",
  "auth_env_email",
  "auth_env_realname",
  "user_info_class",
  "user_verify_class",
  "rememberlogin",
  "requirelogin",
  "webservice_email_filter",
  "emailregexp",
  "emailregexpdesc",
  "emailsuffix",
  "createemailregexp",
  "password_complexity",
  "password_check_on_login",
] as const;

const set = setSystemParameter;

let app: ReturnType<typeof buildApp>;

async function makeAdmin(suffix: string) {
  const admin = await createUser({ email: `admin-${suffix}@x.io` });
  const group =
    (await prisma.group.findUnique({ where: { name: "admin" } })) ??
    (await createGroupRow("admin"));
  await addToGroup(admin.id, group.id);
  return admin;
}

const makeBug = (suffix: string) => createTaxonomy(suffix).then(insertBug);

const file = (over: Partial<CreateAttachmentInput> = {}): CreateAttachmentInput =>
  ({
    filename: "plain.txt",
    mimeType: "text/plain",
    description: "d",
    content: Buffer.from("attachment body"),
    ...over,
  }) as CreateAttachmentInput;

/** Raw multipart body builder (same wire format as restApi.test-int.ts). */
function multipart(
  parts: { name: string; value: string | Buffer; filename?: string; type?: string }[],
) {
  const boundary = "----paramboundary";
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

const upload = async (url: string, cookie: string, parts: Parameters<typeof multipart>[0]) => {
  const { payload, contentType } = multipart(parts);
  return app.inject({
    method: "POST",
    url,
    headers: { cookie, "content-type": contentType },
    payload,
  });
};

describe("parameter effects: Core / General / Admin / Attachment / Auth", () => {
  beforeEach(() => {
    app = buildApp();
    clearSentMails();
  });
  afterEach(async () => {
    await app.close();
    await prisma.systemParameter.deleteMany({
      where: { name: { in: [...PARAMS] } },
    });
  });

  // ── Core ─────────────────────────────────────────────────────────────────

  describe("urlbase", () => {
    it("builds the password-reset mail link as an absolute URL under urlbase", async () => {
      await set("urlbase", "https://bugs.example.com");
      const user = await createUser({ email: "urlbase-user@x.io" });
      const res = await app.inject({
        method: "POST",
        url: "/auth/forgot-password",
        payload: { email: user.email },
      });
      expect(res.statusCode).toBe(202);
      const mail = getSentMails().find((m) => m.to === user.email);
      expect(mail).toBeDefined();
      const link = String(mail?.text ?? "").match(/https?:\/\/\S+/)?.[0];
      expect(link).toBeDefined();
      expect(link!.startsWith("https://bugs.example.com/")).toBe(true);
    });
  });

  describe("ssl_redirect", () => {
    it("redirects plain-http requests to https when enabled and serves them when disabled", async () => {
      const user = await createUser();
      const cookie = await loginAs(app, user);
      const plain = { cookie, "x-forwarded-proto": "http" };
      await set("ssl_redirect", "1");
      const redirected = await app.inject({
        method: "GET",
        url: "/rest/bug",
        headers: plain,
      });
      expect(redirected.statusCode).toBe(301);
      expect(redirected.headers.location).toMatch(/^https:/);

      await set("ssl_redirect", "0");
      const served = await app.inject({
        method: "GET",
        url: "/rest/bug",
        headers: plain,
      });
      expect(served.statusCode).toBe(200);
    });
  });

  describe("sslbase", () => {
    it("redirects http traffic to the sslbase host", async () => {
      const user = await createUser();
      const cookie = await loginAs(app, user);
      await set("ssl_redirect", "1");
      await set("sslbase", "https://secure.example.com");
      const res = await app.inject({
        method: "GET",
        url: "/rest/bug",
        headers: { cookie, "x-forwarded-proto": "http" },
      });
      expect(res.statusCode).toBe(301);
      expect(res.headers.location!.startsWith("https://secure.example.com/")).toBe(true);
    });
  });

  describe("cookiepath", () => {
    it("scopes the login session cookie to cookiepath", async () => {
      await set("cookiepath", "/bugzilla");
      const user = await createUser();
      const res = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email: user.email, password: user.password },
      });
      expect(res.statusCode).toBe(200);
      const sid = res.cookies.find((c) => c.name === "sid");
      expect(sid?.path).toBe("/bugzilla");
    });
  });

  // ── General ──────────────────────────────────────────────────────────────

  describe("shutdownhtml", () => {
    it("serves the shutdown page with 503 while set, and serves traffic once cleared", async () => {
      const user = await createUser();
      const cookie = await loginAs(app, user);
      await set("shutdownhtml", "<p>down for maintenance</p>");
      const down = await app.inject({
        method: "GET",
        url: "/rest/bug",
        headers: { cookie },
      });
      expect(down.statusCode).toBe(503);
      expect(down.body).toContain("down for maintenance");

      await set("shutdownhtml", "");
      const up = await app.inject({
        method: "GET",
        url: "/rest/bug",
        headers: { cookie },
      });
      expect(up.statusCode).toBe(200);
    });
  });

  describe("maintainer", () => {
    it("names the maintainer on the shutdown page so users know who to contact", async () => {
      const user = await createUser();
      const cookie = await loginAs(app, user);
      await set("shutdownhtml", "shutting down");
      await set("maintainer", "owner@example.com");
      const res = await app.inject({
        method: "GET",
        url: "/rest/bug",
        headers: { cookie },
      });
      expect(res.statusCode).toBe(503);
      expect(res.body).toContain("owner@example.com");
    });
  });

  describe("announcehtml", () => {
    it("adds the announcement banner to responses without blocking them", async () => {
      await set("announcehtml", "<b>Big announcement</b>");
      const user = await createUser();
      const cookie = await loginAs(app, user);
      const res = await app.inject({
        method: "GET",
        url: "/rest/bug",
        headers: { cookie },
      });
      expect(res.statusCode).toBe(200);
      expect(res.body).toContain("Big announcement");
    });
  });

  describe("utf8", () => {
    it("round-trips non-ASCII bug data unchanged with utf8 enabled", async () => {
      await set("utf8", "utf8mb4");
      const author = await createUser({ email: "utf8-author@x.io" });
      const cookie = await loginAs(app, author);
      const t = await createTaxonomy("utf8");
      const created = await app.inject({
        method: "POST",
        url: "/rest/bug",
        headers: { cookie },
        payload: {
          summary: "Grüße – ✓ érdekesség",
          productId: t.product.id,
          componentId: t.component.id,
          versionId: t.version.id,
          reporterEmail: author.email,
        },
      });
      expect(created.statusCode).toBe(201);
      const id = created.json().id;
      const read = await app.inject({
        method: "GET",
        url: `/rest/bug/${id}`,
        headers: { cookie },
      });
      expect(read.statusCode).toBe(200);
      expect(read.json().summary).toBe("Grüße – ✓ érdekesség");
    });
  });

  describe("utf8_collate", () => {
    it("matches user lookups case-insensitively under the unicode collation", async () => {
      await set("utf8_collate", "utf8mb4_unicode_520_ci");
      const user = await createUser({ email: "collate-user@x.io" });
      const cookie = await loginAs(app, user);
      const res = await app.inject({
        method: "GET",
        url: `/rest/user/${encodeURIComponent("COLLATE-USER@X.IO")}`,
        headers: { cookie },
      });
      expect(res.statusCode).toBe(200);
      expect(res.json().id).toBe(user.id);
    });
  });

  describe("upgrade_notification", () => {
    it("reports available release info when enabled and stays silent when off", async () => {
      await set("upgrade_notification", "disabled");
      const off = await app.inject({ method: "GET", url: "/rest/version" });
      expect(off.statusCode).toBe(200);
      expect(JSON.stringify(off.json())).not.toMatch(/upgrade|release/i);

      await set("upgrade_notification", "latest_stable_release");
      const on = await app.inject({ method: "GET", url: "/rest/version" });
      expect(on.statusCode).toBe(200);
      expect(JSON.stringify(on.json())).toMatch(/latest stable|upgrade|release/i);
    });
  });

  // ── Admin ────────────────────────────────────────────────────────────────

  describe("allowbugdeletion", () => {
    it("gates bug deletion by an admin: 403 when off, gone when on", async () => {
      const admin = await makeAdmin("bugdel");
      const cookie = await loginAs(app, admin);
      const bug = await makeBug("bugdel");
      await set("allowbugdeletion", "0");
      const refused = await app.inject({
        method: "DELETE",
        url: `/rest/bug/${bug.id}`,
        headers: { cookie },
      });
      expect(refused.statusCode).toBe(403);
      expect(await prisma.bug.findUnique({ where: { id: bug.id } })).not.toBeNull();

      await set("allowbugdeletion", "1");
      const deleted = await app.inject({
        method: "DELETE",
        url: `/rest/bug/${bug.id}`,
        headers: { cookie },
      });
      expect([200, 204]).toContain(deleted.statusCode);
      expect(await prisma.bug.findUnique({ where: { id: bug.id } })).toBeNull();
    });
  });

  describe("allowemailchange", () => {
    it("gates self-service email changes: 403 when off, accepted when on", async () => {
      const user = await createUser({ email: "emailchange-old@x.io" });
      const cookie = await loginAs(app, user);
      const body = { password: user.password, newEmail: "emailchange-new@x.io" };

      await set("allowemailchange", "0");
      const refused = await app.inject({
        method: "POST",
        url: "/auth/email/change",
        headers: { cookie },
        payload: body,
      });
      expect(refused.statusCode).toBe(403);
      expect(
        await prisma.user.findUnique({ where: { email: "emailchange-old@x.io" } }),
      ).not.toBeNull();

      await set("allowemailchange", "1");
      const allowed = await app.inject({
        method: "POST",
        url: "/auth/email/change",
        headers: { cookie },
        payload: body,
      });
      expect(allowed.statusCode).toBeLessThan(400);
    });
  });

  describe("allowuserdeletion", () => {
    it("gates admin user deletion: 403 and user kept when off, removed when on", async () => {
      const admin = await makeAdmin("userdel");
      const cookie = await loginAs(app, admin);
      const victim = await createUser({ email: "userdel-victim@x.io" });

      await set("allowuserdeletion", "0");
      const refused = await app.inject({
        method: "DELETE",
        url: `/rest/user/${encodeURIComponent(victim.email)}`,
        headers: { cookie },
      });
      expect(refused.statusCode).toBe(403);
      expect(
        await prisma.user.findUnique({ where: { email: victim.email } }),
      ).not.toBeNull();

      await set("allowuserdeletion", "1");
      const deleted = await app.inject({
        method: "DELETE",
        url: `/rest/user/${encodeURIComponent(victim.email)}`,
        headers: { cookie },
      });
      expect([200, 204]).toContain(deleted.statusCode);
      expect(await prisma.user.findUnique({ where: { email: victim.email } })).toBeNull();
    });
  });

  describe("last_visit_keep_days", () => {
    it("prunes last-visit timestamps older than the window but keeps recent ones", async () => {
      await set("last_visit_keep_days", "30");
      const days = (n: number) => new Date(Date.now() - n * 24 * 3600 * 1000);
      const stale = await createUser({ email: "stale-visit@x.io" });
      const recent = await createUser({ email: "recent-visit@x.io" });
      await prisma.user.update({
        where: { id: stale.id },
        data: { lastVisitAt: days(40) } as never,
      });
      const recentTimestamp = days(2);
      await prisma.user.update({
        where: { id: recent.id },
        data: { lastVisitAt: recentTimestamp } as never,
      });

      // Any login triggers the last-visit maintenance pass.
      const trigger = await createUser({ email: "visit-trigger@x.io" });
      await loginAs(app, trigger);

      const staleRow = await prisma.user.findUniqueOrThrow({
        where: { id: stale.id },
      });
      const recentRow = await prisma.user.findUniqueOrThrow({
        where: { id: recent.id },
      });
      const staleVisit = (staleRow as unknown as { lastVisitAt: Date | null }).lastVisitAt;
      const recentVisit = (recentRow as unknown as { lastVisitAt: Date | null }).lastVisitAt;
      expect(staleVisit).toBeNull(); // outside the 30-day window: dropped
      expect(recentVisit).not.toBeNull(); // inside the window: retained
      expect(recentVisit!.getTime()).toBe(recentTimestamp.getTime());
    });
  });

  // ── Attachment ────────────────────────────────────────────────────────────

  describe("allow_attachment_display", () => {
    it("serves attachments inline when display is allowed, as downloads when not", async () => {
      const user = await createUser({ email: "att-display@x.io" });
      const bug = await makeBug("attdisp");
      const id = await createAttachment(bug.id, user.email, file());
      const cookie = await loginAs(app, user);

      await set("allow_attachment_display", "0");
      const download = await app.inject({
        method: "GET",
        url: `/rest/attachment/${id}`,
        headers: { cookie },
      });
      expect(download.statusCode).toBe(200);
      expect(download.headers["content-disposition"]).toMatch(/^attachment/);

      await set("allow_attachment_display", "1");
      const inline = await app.inject({
        method: "GET",
        url: `/rest/attachment/${id}`,
        headers: { cookie },
      });
      expect(inline.statusCode).toBe(200);
      expect(inline.headers["content-disposition"]).toMatch(/^inline/);
    });
  });

  describe("attachment_base", () => {
    it("redirects attachment downloads to the alternate base URL", async () => {
      await set("attachment_base", "https://att.example.com");
      const user = await createUser({ email: "att-base@x.io" });
      const bug = await makeBug("attbase");
      const id = await createAttachment(bug.id, user.email, file());
      const cookie = await loginAs(app, user);
      const res = await app.inject({
        method: "GET",
        url: `/rest/attachment/${id}`,
        headers: { cookie },
      });
      expect([301, 302]).toContain(res.statusCode);
      expect(res.headers.location!.startsWith("https://att.example.com/")).toBe(true);
    });
  });

  describe("allow_attachment_deletion", () => {
    it("gates attachment deletion for the author: 403 when off, deleted when on", async () => {
      const user = await createUser({ email: "att-del@x.io" });
      const bug = await makeBug("attdel");

      await set("allow_attachment_deletion", "0");
      const idOff = await createAttachment(bug.id, user.email, file());
      const cookie = await loginAs(app, user);
      const refused = await app.inject({
        method: "DELETE",
        url: `/rest/attachment/${idOff}`,
        headers: { cookie },
      });
      expect(refused.statusCode).toBe(403);
      expect(
        await prisma.attachment.findUnique({ where: { id: idOff } }),
      ).not.toBeNull();

      await set("allow_attachment_deletion", "1");
      const idOn = await createAttachment(bug.id, user.email, file());
      const deleted = await app.inject({
        method: "DELETE",
        url: `/rest/attachment/${idOn}`,
        headers: { cookie },
      });
      expect([200, 204]).toContain(deleted.statusCode);
      expect(await prisma.attachment.findUnique({ where: { id: idOn } })).toBeNull();
    });
  });

  describe("maxattachmentsize", () => {
    it("rejects uploads over the limit in KB but accepts smaller ones", async () => {
      await set("maxattachmentsize", "1");
      const user = await createUser({ email: "att-size@x.io" });
      const bug = await makeBug("attsize");
      const cookie = await loginAs(app, user);

      const big = await upload(`/rest/bug/${bug.id}/attachment`, cookie, [
        {
          name: "file",
          value: Buffer.alloc(2048, "x"), // 2 KB > 1 KB
          filename: "big.txt",
          type: "text/plain",
        },
      ]);
      expect(big.statusCode).toBe(400);

      const small = await upload(`/rest/bug/${bug.id}/attachment`, cookie, [
        {
          name: "file",
          value: Buffer.alloc(256, "x"),
          filename: "small.txt",
          type: "text/plain",
        },
      ]);
      expect(small.statusCode).toBe(201);
    });
  });

  describe("maxlocalattachment", () => {
    it("rejects locally-stored uploads larger than the local storage allowance", async () => {
      await set("maxlocalattachment", "1");
      const user = await createUser({ email: "att-local@x.io" });
      const bug = await makeBug("attlocal");
      const cookie = await loginAs(app, user);

      const res = await upload(`/rest/bug/${bug.id}/attachment`, cookie, [
        {
          name: "file",
          value: Buffer.alloc(4096, "x"), // 4 KB > 1 KB
          filename: "huge.txt",
          type: "text/plain",
        },
      ]);
      expect(res.statusCode).toBe(400);
      // The rejection must be caused by the size limit, not something else.
      expect(res.body.toLowerCase()).toMatch(/size|limit|large|attachment/);
    });
  });

  // ── Auth ─────────────────────────────────────────────────────────────────

  describe("auth_env_email", () => {
    it("authenticates a request from the configured email env header without a cookie", async () => {
      await set("user_info_class", "Env");
      await set("auth_env_email", "HTTP_X_USER_EMAIL");
      const user = await createUser({ email: "env-email@x.io" });
      const res = await app.inject({
        method: "GET",
        url: "/rest/user/preferences",
        headers: { "x-user-email": user.email },
      });
      expect(res.statusCode).toBe(200);
    });
  });

  describe("auth_env_id", () => {
    it("authenticates a request from the configured user-id env header", async () => {
      await set("user_info_class", "Env");
      await set("auth_env_id", "HTTP_X_USER_ID");
      const user = await createUser({ email: "env-id@x.io" });
      const res = await app.inject({
        method: "GET",
        url: "/rest/user/preferences",
        headers: { "x-user-id": String(user.id) },
      });
      expect(res.statusCode).toBe(200);
    });
  });

  describe("auth_env_realname", () => {
    it("records the env-supplied real name when env auth provisions a new account", async () => {
      await set("user_info_class", "Env");
      await set("auth_env_email", "HTTP_X_USER_EMAIL");
      await set("auth_env_realname", "HTTP_X_USER_REALNAME");
      const res = await app.inject({
        method: "GET",
        url: "/rest/user/preferences",
        headers: {
          "x-user-email": "env-new@x.io",
          "x-user-realname": "Env Provisioned User",
        },
      });
      expect(res.statusCode).toBe(200);
      const created = await prisma.user.findUnique({
        where: { email: "env-new@x.io" },
      });
      expect(created?.realName).toBe("Env Provisioned User");
    });
  });

  describe("user_info_class", () => {
    it("Env trusts the env header, CGI does not", async () => {
      const user = await createUser({ email: "info-class@x.io" });
      const headers = { "x-user-email": user.email };

      await set("user_info_class", "Env");
      await set("auth_env_email", "HTTP_X_USER_EMAIL");
      const env = await app.inject({
        method: "GET",
        url: "/rest/user/preferences",
        headers,
      });
      expect(env.statusCode).toBe(200);

      await set("user_info_class", "CGI");
      const cgi = await app.inject({
        method: "GET",
        url: "/rest/user/preferences",
        headers,
      });
      expect(cgi.statusCode).toBe(401);
    });
  });

  describe("user_verify_class", () => {
    it("DB verifies against the stored hash; a non-DB class never falls back to DB", async () => {
      await set("user_verify_class", "DB");
      const user = await createUser({ email: "verify-class@x.io" });
      const db = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email: user.email, password: user.password },
      });
      expect(db.statusCode).toBe(200);

      await set("user_verify_class", "LDAP");
      const ldap = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email: user.email, password: user.password },
      });
      // Correct DB password must not verify when the verify class is LDAP:
      // the DB is not consulted as a fallback.
      expect(ldap.statusCode).toBe(401);
    });
  });

  describe("rememberlogin", () => {
    it("off issues a session-only cookie, on issues a persistent one", async () => {
      await set("rememberlogin", "off");
      const user = await createUser();
      const off = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email: user.email, password: user.password },
      });
      expect(off.statusCode).toBe(200);
      const offCookie = off.cookies.find((c) => c.name === "sid");
      expect(offCookie?.expires ?? offCookie?.maxAge).toBeUndefined();

      await set("rememberlogin", "on");
      const on = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email: user.email, password: user.password },
      });
      expect(on.statusCode).toBe(200);
      const onCookie = on.cookies.find((c) => c.name === "sid");
      expect(onCookie?.expires ?? onCookie?.maxAge).toBeDefined();
    });
  });

  describe("requirelogin", () => {
    it("blocks anonymous access when on, allows it when off", async () => {
      await set("requirelogin", "1");
      const blocked = await app.inject({ method: "GET", url: "/rest/bug" });
      expect(blocked.statusCode).toBe(401);

      await set("requirelogin", "0");
      const open = await app.inject({ method: "GET", url: "/rest/bug" });
      expect(open.statusCode).toBe(200);
    });
  });

  describe("webservice_email_filter", () => {
    it("hides user email addresses from webservice calls by unprivileged users when on", async () => {
      const bug = await makeBug("wsemail");
      const viewer = await createUser({ email: "wsemail-viewer@x.io" });
      const cookie = await loginAs(app, viewer);
      await set("webservice_email_filter", "1");
      const filtered = await app.inject({
        method: "GET",
        url: `/rest/bug/${bug.id}`,
        headers: { cookie },
      });
      expect(filtered.statusCode).toBe(200);
      expect(JSON.stringify(filtered.json())).not.toContain(bug.reporterEmail);

      await set("webservice_email_filter", "0");
      const visible = await app.inject({
        method: "GET",
        url: `/rest/bug/${bug.id}`,
        headers: { cookie },
      });
      expect(visible.statusCode).toBe(200);
      expect(JSON.stringify(visible.json())).toContain(bug.reporterEmail);
    });
  });

  describe("emailregexp", () => {
    it("registration accepts only addresses matching the configured regexp", async () => {
      await set("emailregexp", "q:^[0-9]+@x\\.io$:");
      const bad = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email: "letters@x.io", password: "passw0rd123" },
      });
      expect(bad.statusCode).toBe(400);

      const good = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email: "12345@x.io", password: "passw0rd123" },
      });
      expect(good.statusCode).toBe(201);
    });
  });

  describe("emailregexpdesc", () => {
    it("surfaces the configured description when registration email is rejected", async () => {
      await set("emailregexp", "q:^\\d+@x\\.io$:");
      await set("emailregexpdesc", "Only numeric addresses on x.io are permitted here.");
      const res = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email: "letters@x.io", password: "passw0rd123" },
      });
      expect(res.statusCode).toBe(400);
      expect(res.body).toContain("Only numeric addresses on x.io are permitted here.");
    });
  });

  describe("emailsuffix", () => {
    it("appends the configured suffix to bare usernames at registration", async () => {
      await set("emailsuffix", "@corp.example");
      const res = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email: "jane.doe", password: "passw0rd123" },
      });
      expect(res.statusCode).toBe(201);
      expect(
        await prisma.user.findUnique({ where: { email: "jane.doe@corp.example" } }),
      ).not.toBeNull();
    });
  });

  describe("createemailregexp", () => {
    it("opens self-registration for matching addresses and closes it when the regexp is empty", async () => {
      await set("createemailregexp", ".*");
      const open = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email: "create-open@x.io", password: "passw0rd123" },
      });
      expect(open.statusCode).toBe(201);

      await set("createemailregexp", "");
      const closed = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email: "create-closed@x.io", password: "passw0rd123" },
      });
      expect(closed.statusCode).toBe(403);
    });
  });

  describe("password_complexity", () => {
    it("no_constraints accepts weak passwords while has_numbers rejects them", async () => {
      await set("password_complexity", "no_constraints");
      const weak = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email: "weakpw@x.io", password: "weakpass" },
      });
      expect(weak.statusCode).toBe(201);

      await set("password_complexity", "letters_numbers");
      const rejected = await app.inject({
        method: "POST",
        url: "/auth/register",
        payload: { email: "nopw@x.io", password: "plainsecret" },
      });
      expect(rejected.statusCode).toBe(400);
    });
  });

  describe("password_check_on_login", () => {
    it("flags a weak stored password for change at login when on, logs in silently when off", async () => {
      // Pre-existing account whose stored password no longer meets the
      // (newly raised) complexity policy.
      const user = await createUser({
        email: "stale-pw@x.io",
        password: "plainsecret",
      });
      await set("password_complexity", "letters_numbers");

      await set("password_check_on_login", "1");
      const flagged = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email: user.email, password: user.password },
      });
      expect(flagged.statusCode).toBeLessThan(500);
      const flagBody = flagged.json();
      expect(
        flagBody?.mustChangePassword ?? flagBody?.forceNewPassword,
      ).toBe(true);

      await set("password_check_on_login", "0");
      const silent = await app.inject({
        method: "POST",
        url: "/auth/login",
        payload: { email: user.email, password: user.password },
      });
      expect(silent.statusCode).toBe(200);
      expect(
        silent.json()?.mustChangePassword ?? silent.json()?.forceNewPassword,
      ).toBeFalsy();
    });
  });
});
