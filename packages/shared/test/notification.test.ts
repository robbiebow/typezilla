import { describe, expect, it } from 'vitest';
import { NOTIFICATION_EVENTS, notificationEventSchema } from '@typezilla/shared';

describe('notificationEventSchema', () => {
  it.each(['COMMENT', 'FIELD_CHANGE', 'ATTACHMENT', 'FLAG', 'WHINE'])('accepts %s', (event) => {
    expect(notificationEventSchema.parse(event)).toBe(event);
  });

  it('rejects an unknown event', () => {
    expect(notificationEventSchema.safeParse('OTHER').success).toBe(false);
  });

  it('lists exactly the five events in NOTIFICATION_EVENTS', () => {
    expect([...NOTIFICATION_EVENTS].sort()).toEqual([
      'ATTACHMENT',
      'COMMENT',
      'FIELD_CHANGE',
      'FLAG',
      'WHINE',
    ]);
  });
});
