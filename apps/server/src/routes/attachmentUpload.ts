import type { FastifyRequest } from 'fastify';
import { ForbiddenError, ValidationError } from '../errors';
import { isInsider } from '../repositories/permissionRepository';

export interface AttachmentUpload {
  filename: string;
  mimeType: string;
  content: Uint8Array<ArrayBuffer>;
  isPrivate: boolean;
  description?: string;
  isPatch?: boolean;
}

/**
 * `is_private` is reserved for members of the `insider` group (Bugzilla
 * insidergroup); anyone else creating privately gets 403 and nothing is
 * created. Shared by the multipart read and the JSON upload path so both
 * enforce the same gate.
 */
export async function assertPrivateAttachmentAllowed(
  userId: number,
  isPrivate: boolean,
): Promise<void> {
  if (isPrivate && !(await isInsider(userId))) {
    throw new ForbiddenError('only insiders may create private attachments');
  }
}

/**
 * Reads a multipart attachment upload: the `file` part (Bugzilla clients send
 * `data`) plus the optional `is_private`, `description`, and `ispatch` fields.
 * `is_private=1` is reserved for members of the `insider` group; see
 * {@link assertPrivateAttachmentAllowed}.
 */
export async function readAttachmentUpload(
  request: FastifyRequest,
  userId: number,
): Promise<AttachmentUpload> {
  let upload: { filename: string; mimeType: string; content: Uint8Array<ArrayBuffer> } | null =
    null;
  let isPrivate = false;
  let isPatch: boolean | undefined;
  let description: string | undefined;
  // `parts()` traverses fields and files alike; each part must be consumed
  // before the iterator advances.
  for await (const part of request.parts()) {
    if (part.type === 'file') {
      if (upload === null && (part.fieldname === 'file' || part.fieldname === 'data')) {
        upload = {
          filename: part.filename,
          mimeType: part.mimetype,
          content: new Uint8Array(await part.toBuffer()),
        };
      } else {
        await part.toBuffer(); // drain an unexpected file part
      }
    } else if (part.fieldname === 'is_private') {
      isPrivate = String(part.value).trim() === '1';
    } else if (part.fieldname === 'ispatch') {
      isPatch = String(part.value).trim() === '1';
    } else if (part.fieldname === 'description' && typeof part.value === 'string') {
      description = part.value;
    }
  }
  if (!upload) throw new ValidationError('file part is required');
  await assertPrivateAttachmentAllowed(userId, isPrivate);
  return { ...upload, isPrivate, description, isPatch };
}
