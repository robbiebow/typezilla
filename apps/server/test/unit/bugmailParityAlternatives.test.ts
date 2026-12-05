/** pv3 M5 / task 83 (RED): multipart alternatives, escaping and private data. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendMail = vi.fn(async (_message: unknown) => ({}));
const getUserPreference = vi.fn(async (userId: number, name: string) => ({
  value:
    state.settings[`${userId}:${name}`] ??
    (name === 'email_format' ? 'html' : name === 'timezone' ? 'UTC' : 'en'),
}));
const state = vi.hoisted(() => ({
  bug: null as any,
  users: [] as { id: number; email: string; locale?: string }[],
  settings: {} as Record<string, string>,
}));

vi.mock('../../src/notifications/transport', () => ({
  getTransport: () => ({ sendMail }),
}));
vi.mock('../../src/repositories/watchUserRepository', () => ({
  getWatchers: vi.fn(async () => []),
}));
vi.mock('../../src/repositories/componentWatchRepository', () => ({
  getComponentWatchers: vi.fn(async () => []),
}));
vi.mock('../../src/repositories/emailPreferenceRepository', () => ({
  getPreferencesForUsers: vi.fn(async () => new Set<number>()),
}));
vi.mock('../../src/repositories/userPreferenceRepository', () => ({
  getUserPreference,
}));
vi.mock('../../src/repositories/systemParameterRepository', () => ({
  getSystemParameter: vi.fn(async (name: string) =>
    name === 'urlbase' ? 'https://bugs.example.test/' : '',
  ),
  getSystemParameterValue: vi.fn(async () => null),
}));
vi.mock('../../src/db', () => {
  const find = (email: string) =>
    state.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
  return {
    prisma: {
      bug: { findUnique: vi.fn(async () => state.bug) },
      groupMember: { findMany: vi.fn(async () => []), findFirst: vi.fn(async () => null) },
      group: { findMany: vi.fn(async () => []) },
      groupInheritance: { findMany: vi.fn(async () => []) },
      productGroupControl: { findMany: vi.fn(async () => []) },
      systemParameter: { findUnique: vi.fn(async () => null) },
      user: {
        findUnique: vi.fn(async ({ where }: any) =>
          where.email !== undefined
            ? find(where.email)
            : (state.users.find((user) => user.id === where.id) ?? null),
        ),
        findMany: vi.fn(async ({ where }: any) =>
          state.users.filter((user) =>
            (where.email.in as string[]).some(
              (email) => email.toLowerCase() === user.email.toLowerCase(),
            ),
          ),
        ),
      },
    },
  };
});

import { sendBugMail } from '../../src/notifications/bugmail';

const baseBug = () => ({
  id: 5,
  productId: 1,
  summary: 'Summary <img src=x onerror=alert(1)> & more',
  reporterEmail: 'reporter@x.io',
  component: { name: 'Component', defaultAssignee: 'reporter@x.io' },
  product: { name: 'Product' },
  ccs: [],
  groups: [],
});

const messageTo = (to: string) =>
  sendMail.mock.calls.find(([message]) => (message as { to: string }).to === to)?.[0] as any;
const headerText = (message: any) => JSON.stringify(message?.headers ?? {});

beforeEach(() => {
  sendMail.mockClear();
  getUserPreference.mockClear();
  state.bug = baseBug();
  state.users = [{ id: 1, email: 'reporter@x.io', locale: 'en' }];
  state.settings = {};
});

describe('HTML and plain-text alternatives', () => {
  it('defaults to a plain-text part plus an HTML alternative', async () => {
    await sendBugMail(5, 'actor@x.io', [], 'COMMENT', 'ordinary comment');

    const message = messageTo('reporter@x.io');
    expect(message.text).toContain('ordinary comment');
    expect(message.html).toContain('ordinary comment');
    expect(getUserPreference).toHaveBeenCalledWith(1, 'email_format');
  });

  it('sends only plain text when the recipient chooses text_only', async () => {
    state.settings['1:email_format'] = 'text_only';

    await sendBugMail(5, 'actor@x.io', [], 'COMMENT', 'plain please');

    const message = messageTo('reporter@x.io');
    expect(message.text).toContain('plain please');
    expect(message.html).toBeUndefined();
    expect(getUserPreference).toHaveBeenCalledWith(1, 'email_format');
  });

  it('HTML-escapes summary, comment and change values while preserving literal plain text', async () => {
    const comment = '<script>alert("comment")</script> & comment';
    await sendBugMail(
      5,
      'actor@x.io',
      [{ field: 'summary', oldValue: '<old>', newValue: '<b>new</b> & unsafe' }],
      'COMMENT',
      comment,
    );

    const message = messageTo('reporter@x.io');
    expect(message.text).toContain(comment);
    expect(message.text).toContain('<b>new</b> & unsafe');
    expect(message.html).toContain(
      '&lt;script&gt;alert(&quot;comment&quot;)&lt;/script&gt; &amp; comment',
    );
    expect(message.html).toContain('&lt;b&gt;new&lt;/b&gt; &amp; unsafe');
    expect(message.html).toContain('&lt;img src=x onerror=alert(1)&gt; &amp; more');
    expect(message.html).not.toContain('<script>');
    expect(message.html).not.toContain('<img src=x');
    expect(message.html).not.toContain('<b>new</b>');
  });
});

describe('private data across alternatives and headers', () => {
  it('redacts private change data from text, HTML and X-Bugzilla-Changed-Fields for non-insiders', async () => {
    await sendBugMail(
      5,
      'actor@x.io',
      [
        { field: 'severity', oldValue: 'major', newValue: 'critical', isPrivate: false },
        {
          field: 'attachment',
          oldValue: null,
          newValue: 'secret-<img>.bin',
          isPrivate: true,
        },
      ],
      'COMMENT',
      'public <comment>',
    );

    const message = messageTo('reporter@x.io');
    expect(message).toBeDefined();
    expect(message.text).toContain('critical');
    expect(message.html).toContain('critical');
    expect(message.text).not.toContain('secret-');
    expect(message.html).not.toContain('secret-');
    expect(headerText(message)).not.toContain('secret-');
    expect(headerText(message)).not.toContain('attachment');
    expect(headerText(message)).toContain('severity');
  });

  it('redacts private comment text from both alternatives for non-insiders', async () => {
    await sendBugMail(
      5,
      'actor@x.io',
      [
        { field: 'severity', oldValue: 'major', newValue: 'critical' },
        {
          field: 'longdescs.isprivate',
          oldValue: '0',
          newValue: '1',
          isPrivate: true,
        },
      ],
      'COMMENT',
      'TOP-SECRET <script>private</script>',
    );

    const message = messageTo('reporter@x.io');
    expect(message).toBeDefined();
    expect(message.text).toContain('critical');
    expect(message.text).not.toContain('TOP-SECRET');
    expect(message.html).toContain('critical');
    expect(message.html).not.toContain('TOP-SECRET');
  });
});
