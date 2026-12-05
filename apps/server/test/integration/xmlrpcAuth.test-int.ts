/**
 * XML-RPC transport auth hardening (M6 task 104 review).
 *
 * Bugzilla accepts the login token inside the params struct (`Bugzilla_token`)
 * for callers that cannot set a cookie or header, and `User.logout` revokes the
 * token it was called with. These specs pin both behaviours; the replay
 * fixtures only cover login/password credentials.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { createUser } from '../helpers/fixtures';
import { decodeXmlRpcResponse, encodeXmlRpcCall } from '../contract/xmlrpcHarness';

const EMAIL = 'xmlrpc-auth@x.io';
const PASSWORD = 'password123';

let app: ReturnType<typeof buildApp>;

beforeEach(() => {
  app = buildApp();
});

afterEach(async () => {
  await app.close();
});

async function call(method: string, params: Record<string, unknown>) {
  const res = await app.inject({
    method: 'POST',
    url: '/xmlrpc.cgi',
    headers: { 'content-type': 'text/xml' },
    payload: encodeXmlRpcCall(method, params),
  });
  expect(res.statusCode).toBe(200);
  return decodeXmlRpcResponse(res.body);
}

describe('XML-RPC token authentication', () => {
  it('accepts a User.login token in the params struct and revokes it on User.logout', async () => {
    const user = await createUser({ email: EMAIL, password: PASSWORD });

    const login = await call('User.login', { login: EMAIL, password: PASSWORD });
    expect(login).toMatchObject({ result: { id: user.id, token: expect.any(String) } });
    const token = (login as { result: { token: string } }).result.token;

    const before = await call('User.get', { ids: [user.id], Bugzilla_token: token });
    expect(before).toMatchObject({ result: { users: [{ id: user.id, email: EMAIL }] } });

    await expect(call('User.logout', { Bugzilla_token: token })).resolves.toEqual({ result: '' });

    // The revoked token is no longer a caller, so User.get's logged-out `ids`
    // guard (Bugzilla's 505) is the correct fault.
    const after = await call('User.get', { ids: [user.id], Bugzilla_token: token });
    expect(after).toEqual({
      fault: {
        code: 505,
        string:
          'Logged-out users cannot use the "ids" argument to this function to access any user information.',
      },
    });
  });

  it('honors User.get exclude_fields', async () => {
    const user = await createUser({ email: EMAIL, password: PASSWORD });

    const login = await call('User.login', { login: EMAIL, password: PASSWORD });
    const token = (login as { result: { token: string } }).result.token;

    const result = await call('User.get', {
      names: [EMAIL],
      Bugzilla_token: token,
      exclude_fields: ['real_name', 'can_login'],
    });
    expect(result).toEqual({
      result: { users: [{ id: user.id, name: EMAIL, email: EMAIL }] },
    });
  });
});
