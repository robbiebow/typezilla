import { describe, expect, it } from 'vitest';
import { currentRequestId, runWithActor } from '../../src/middleware/actorContext';
import { activityEntry } from '../../src/repositories/activity';

const UUID_FORMAT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('activity request correlation', () => {
  it('provides distinct UUID request ids across actor scopes, preserves them across awaits, and honors a supplied id', async () => {
    expect(currentRequestId()).toBeUndefined();

    const firstId = await runWithActor({}, async () => {
      const idBeforeAwait = currentRequestId();
      await Promise.resolve();
      expect(currentRequestId()).toBe(idBeforeAwait);
      return idBeforeAwait;
    });
    const secondId = await runWithActor({}, async () => currentRequestId());

    expect(firstId).toMatch(UUID_FORMAT);
    expect(secondId).toMatch(UUID_FORMAT);
    expect(secondId).not.toBe(firstId);

    const suppliedId = 'caller-supplied-request-id';
    expect(runWithActor({ requestId: suppliedId }, () => currentRequestId())).toBe(suppliedId);
  });

  it('stamps activity entries with the current request id without changing impersonation attribution', () => {
    runWithActor({ impersonatedBy: 'admin@example.com' }, () => {
      const entry = activityEntry(42, 'target@example.com', 'status', 'open', 'closed');

      expect(entry.requestId).toBe(currentRequestId());
      expect(entry.actorEmail).toBe('admin@example.com');
      expect(entry.impersonatedBy).toBe('admin@example.com');
    });
  });

  it('leaves request id unset outside actor context and preserves existing activity values', () => {
    const entry = activityEntry(42, 'author@example.com', 'status', 'open', 'closed');

    expect(entry.requestId == null).toBe(true);
    expect(entry.actorEmail).toBe('author@example.com');
    expect(entry.oldValue).toBe('open');
    expect(entry.newValue).toBe('closed');
  });
});
