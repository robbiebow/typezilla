import { z } from 'zod';

export const NOTIFICATION_EVENTS = [
  'COMMENT',
  'FIELD_CHANGE',
  'ATTACHMENT',
  'FLAG',
  'WHINE',
] as const;
export const notificationEventSchema = z.enum(NOTIFICATION_EVENTS);
export type NotificationEvent = z.infer<typeof notificationEventSchema>;
