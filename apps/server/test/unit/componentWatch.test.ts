import { describe, expect, it } from 'vitest';
import { resolveRecipients } from '../../src/notifications/recipients';

const bug = {
  reporterEmail: 'reporter@x.io',
  component: { defaultAssignee: 'assignee@x.io' },
  ccs: [{ email: 'cc@x.io' }],
};

const recipientsFor = (
  eventType: 'FIELD_CHANGE' | 'COMMENT' | 100 | 101,
  componentWatchers: { email: string; flagRequestsOnly: boolean }[],
) =>
  resolveRecipients(
    bug,
    'actor@x.io',
    [],
    undefined,
    undefined,
    true,
    { eventType, componentWatchers },
  );

describe('component watch recipients', () => {
  it('adds full component watchers to ordinary bugmail recipients', () => {
    const recipients = recipientsFor('FIELD_CHANGE', [
      { email: 'watcher@x.io', flagRequestsOnly: false },
    ]);

    expect(recipients).toEqual([
      'reporter@x.io',
      'assignee@x.io',
      'cc@x.io',
      'watcher@x.io',
    ]);
  });

  it('de-duplicates component watchers against bug roles case-insensitively', () => {
    const recipients = recipientsFor('FIELD_CHANGE', [
      { email: 'CC@X.IO', flagRequestsOnly: false },
      { email: 'watcher@x.io', flagRequestsOnly: false },
      { email: 'WATCHER@X.IO', flagRequestsOnly: false },
    ]);

    expect(recipients).toEqual([
      'reporter@x.io',
      'assignee@x.io',
      'cc@x.io',
      'watcher@x.io',
    ]);
  });
});

describe('flag-requests-only component watcher preference', () => {
  it.each(['FIELD_CHANGE', 'COMMENT'] as const)(
    'excludes a flag-requests-only watcher from %s mail',
    (eventType) => {
      const recipients = recipientsFor(eventType, [
        { email: 'flags-only@x.io', flagRequestsOnly: true },
        { email: 'all-changes@x.io', flagRequestsOnly: false },
      ]);

      expect(recipients).toContain('all-changes@x.io');
      expect(recipients).not.toContain('flags-only@x.io');
    },
  );

  it.each([100, 101] as const)(
    'includes a flag-requests-only watcher in flag event %s mail',
    (eventType) => {
      const recipients = recipientsFor(eventType, [
        { email: 'flags-only@x.io', flagRequestsOnly: true },
      ]);

      expect(recipients).toContain('flags-only@x.io');
    },
  );
});
