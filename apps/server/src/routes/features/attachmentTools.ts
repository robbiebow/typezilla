import type { FastifyPluginAsync, FastifyRequest } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import {
  interdiffPatches,
  PatchBudgetError,
  renderPatchHtml,
  type InterdiffResult,
  type RenderedPatch,
} from '@typezilla/shared/patch';
import { CodedHttpError, NotFoundError, UnauthorizedError } from '../../errors';
import { resolveUser } from '../../middleware/auth';
import { isInsider, canViewBug } from '../../repositories/permissionRepository';
import { getAttachment, listAttachments } from '../../repositories/attachmentRepository';
import type { AuthUser } from '../../repositories/authRepository';
import { getSystemParameterValuesFresh } from '../../repositories/systemParameterRepository';
import {
  buildAppBaseRedirect,
  buildAttachmentBaseRedirect,
  isAttachmentBaseHost,
  type AttachmentBaseConfig,
} from '../attachmentBase';

/**
 * Patch tools (task 51, Bugzilla attachment.cgi diff/interdiff):
 * - GET /rest/attachment/:id/diff — rendered patch HTML (safe, script-free) or raw bytes
 * - GET /rest/attachment/interdiff — post-image interdiff of two patches
 * - GET /rest/attachment/:id/tools — attachment metadata, patch text, and sibling patches
 *
 * Content endpoints may be served anonymously on the configured attachment
 * base host (Bugzilla anonymous-content policy) but require login elsewhere;
 * on the application host public content is redirected to the base host, and
 * the JSON tools endpoint is redirected back to urlbase when reached on the
 * base host.
 */

/** Hard bound on patch size for rendering/interdiff (Bugzilla: 50000 lines). */
const MAX_PATCH_LINES = 50_000;

const idParams = z.object({ id: z.coerce.number().int() });

/**
 * Read fresh (never from the short-lived read cache): `attachment_base`
 * drives access routing and anonymous-content policy, so a cached value must
 * not survive an admin change or a table reset.
 */
async function baseConfig(): Promise<AttachmentBaseConfig> {
  const values = await getSystemParameterValuesFresh(['attachment_base', 'urlbase', 'sslbase']);
  return {
    attachmentBase: values.attachment_base,
    urlbase: values.urlbase,
    sslbase: values.sslbase,
  };
}

/**
 * Limit from the `maxattachmentsize` system parameter, converted to bytes
 * (the parameter is KB, as for uploads). Fresh read: a limit must apply
 * immediately.
 */
async function maxAttachmentBytes(): Promise<number> {
  const { maxattachmentsize } = await getSystemParameterValuesFresh(['maxattachmentsize']);
  const limitKb = Number(maxattachmentsize);
  return Number.isFinite(limitKb) && limitKb > 0 ? limitKb * 1024 : Infinity;
}

/**
 * Resolves the viewer of a content request: authenticated callers anywhere;
 * anonymous callers only on the attachment base host. Everyone else gets 401.
 */
async function authorizeContentViewer(
  request: FastifyRequest,
  config: AttachmentBaseConfig,
): Promise<AuthUser | null> {
  const user = request.user ?? (await resolveUser(request));
  if (user === null) {
    if (isAttachmentBaseHost(config, request.host)) return null;
    throw new UnauthorizedError('authentication required');
  }
  request.user = user;
  return user;
}

/**
 * 404 (existence never leaked) unless the viewer can see the attachment's
 * bug; private attachments are visible to insiders only.
 */
async function assertAttachmentVisible(
  attachment: { bugId: number; isPrivate: boolean },
  viewer: AuthUser | null,
): Promise<void> {
  if (!(await canViewBug(attachment.bugId, viewer?.id, viewer?.email))) {
    throw new NotFoundError('attachment not found');
  }
  if (attachment.isPrivate && (viewer === null || !(await isInsider(viewer.id)))) {
    throw new NotFoundError('attachment not found');
  }
}

const flagOn = (value: string | undefined) => value === '1' || value === 'true';
const flagOff = (value: string | undefined) => value === '0' || value === 'false';

function attachmentMeta(row: {
  id: number;
  bugId: number;
  authorEmail: string;
  filename: string;
  description: string;
  mimeType: string;
  size: number;
  isObsolete: boolean;
  isPrivate: boolean;
  isPatch: boolean;
  createdAt: Date;
}) {
  return {
    id: row.id,
    bugId: row.bugId,
    authorEmail: row.authorEmail,
    filename: row.filename,
    description: row.description,
    mimeType: row.mimeType,
    size: row.size,
    isObsolete: row.isObsolete,
    isPrivate: row.isPrivate,
    isPatch: row.isPatch,
    createdAt: row.createdAt,
  };
}

/** Decodes attachment bytes as strict UTF-8; 400 when invalid. */
function decodeUtf8(content: Uint8Array, label: string): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(content);
  } catch {
    throw new CodedHttpError(400, 'attachment_invalid_utf8', `${label} is not valid UTF-8`);
  }
}

const attachmentToolsRoutes: FastifyPluginAsync = async (fastify) => {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  app.get(
    '/rest/attachment/:id/diff',
    { schema: { tags: ['attachments'], params: idParams } },
    async (request, reply) => {
      const config = await baseConfig();
      const viewer = await authorizeContentViewer(request, config);
      const attachment = await getAttachment(request.params.id);
      await assertAttachmentVisible(attachment, viewer);
      const redirect = buildAttachmentBaseRedirect(config, {
        bugId: attachment.bugId,
        host: request.host,
        path: request.url,
      });
      if (redirect !== null) return reply.redirect(redirect, 302);

      const content = Buffer.from(attachment.content);
      const maxBytes = await maxAttachmentBytes();
      if (content.byteLength > maxBytes) {
        throw new CodedHttpError(
          413,
          'attachment_too_large',
          `attachment exceeds the limit of ${maxBytes} bytes`,
        );
      }
      const query = request.query as { format?: string; collapsed?: string; headers?: string };
      const isRaw = (query.format ?? 'html') === 'raw';
      if (isRaw || !attachment.isPatch) {
        // Raw bytes, and the raw fallback for non-patch attachments.
        return reply
          .header('content-type', 'text/plain; charset=utf-8')
          .header('x-content-type-options', 'nosniff')
          .send(content);
      }

      const text = decodeUtf8(content, 'attachment');
      if (text.split('\n').length > MAX_PATCH_LINES) {
        throw new CodedHttpError(
          413,
          'patch_too_large',
          `patch exceeds the limit of ${MAX_PATCH_LINES} lines`,
        );
      }
      let rendered: RenderedPatch;
      try {
        rendered = renderPatchHtml(text, {
          description: attachment.description,
          headers: !flagOff(query.headers),
          collapsed: flagOn(query.collapsed),
        });
      } catch (error) {
        throw new CodedHttpError(
          400,
          'attachment_invalid_patch',
          error instanceof Error ? error.message : 'invalid patch',
        );
      }
      return reply
        .header('content-type', 'text/html; charset=utf-8')
        .headers(rendered.headers)
        .send(rendered.html);
    },
  );

  app.get(
    '/rest/attachment/interdiff',
    { schema: { tags: ['attachments'] } },
    async (request, reply) => {
      const config = await baseConfig();
      const viewer = await authorizeContentViewer(request, config);
      const query = request.query as {
        oldid?: string;
        newid?: string;
        format?: string;
        collapsed?: string;
        headers?: string;
      };
      if (
        typeof query.oldid !== 'string' ||
        typeof query.newid !== 'string' ||
        !/^\d+$/.test(query.oldid) ||
        !/^\d+$/.test(query.newid)
      ) {
        throw new CodedHttpError(
          400,
          'attachment_id_not_integer',
          'oldid and newid must be positive integers',
        );
      }
      // Authorization of both attachments happens before any cross-bug or
      // content validation, so a hidden or private attachment never reveals
      // that the other id exists or mismatches.
      const oldAttachment = await getAttachment(Number(query.oldid));
      const newAttachment = await getAttachment(Number(query.newid));
      await assertAttachmentVisible(oldAttachment, viewer);
      await assertAttachmentVisible(newAttachment, viewer);
      if (oldAttachment.bugId !== newAttachment.bugId) {
        throw new CodedHttpError(
          400,
          'attachment_bug_id_mismatch',
          'old and new attachments must belong to the same bug',
        );
      }
      if (!oldAttachment.isPatch || !newAttachment.isPatch) {
        throw new CodedHttpError(400, 'attachment_not_a_patch', 'both attachments must be patches');
      }
      const redirect = buildAttachmentBaseRedirect(config, {
        bugId: oldAttachment.bugId,
        host: request.host,
        path: request.url,
      });
      if (redirect !== null) return reply.redirect(redirect, 302);

      const maxBytes = await maxAttachmentBytes();
      const oldText = decodeUtf8(Buffer.from(oldAttachment.content), 'old attachment');
      const newText = decodeUtf8(Buffer.from(newAttachment.content), 'new attachment');
      let result: InterdiffResult;
      try {
        result = interdiffPatches(oldText, newText, {
          maxLines: MAX_PATCH_LINES,
          maxOutputBytes: maxBytes,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (error instanceof PatchBudgetError) {
          throw new CodedHttpError(413, 'interdiff_too_large', message);
        }
        throw new CodedHttpError(400, 'interdiff_failed', message);
      }
      if ((query.format ?? 'html') === 'raw') {
        return reply
          .header('content-type', 'text/plain; charset=utf-8')
          .header('x-content-type-options', 'nosniff')
          .send(result.diff);
      }
      const rendered = renderPatchHtml(result.diff, {
        warnings: result.warnings,
        headers: !flagOff(query.headers),
        collapsed: flagOn(query.collapsed),
      });
      return reply
        .header('content-type', 'text/html; charset=utf-8')
        .headers(rendered.headers)
        .send(rendered.html);
    },
  );

  app.get(
    '/rest/attachment/:id/tools',
    { schema: { tags: ['attachments'], params: idParams } },
    async (request, reply) => {
      // The tools endpoint is JSON-only and never served from the attachment
      // base host: redirect back to the application origin before any auth.
      const config = await baseConfig();
      if (isAttachmentBaseHost(config, request.host)) {
        const back = buildAppBaseRedirect(config, request.url);
        if (back !== null) return reply.redirect(back, 302);
      }
      const user = request.user ?? (await resolveUser(request));
      if (user === null) throw new UnauthorizedError('authentication required');
      request.user = user;
      const attachment = await getAttachment(request.params.id);
      await assertAttachmentVisible(attachment, user);
      const siblings = (await listAttachments(attachment.bugId, { viewerId: user.id }))
        .filter((row) => row.id !== attachment.id && row.isPatch)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);
      return {
        attachment: attachmentMeta(attachment),
        patchText: attachment.isPatch ? attachment.content.toString('utf8') : null,
        otherPatches: siblings.map((row, index) => ({
          ...attachmentMeta(row),
          selected: index === 0,
        })),
      };
    },
  );
};

export default attachmentToolsRoutes;
