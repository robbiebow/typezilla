import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ValidationError } from '../../src/errors';
import { validateParameterValue } from '../../../../packages/shared/src/params/registry';

const mocks = vi.hoisted(() => ({
  radiusAuthenticate: vi.fn(),
  localAuthenticate: vi.fn(),
  getStoredSystemParameters: vi.fn(),
}));

vi.mock('../../src/auth/radiusClient', () => ({
  radiusAuthenticate: mocks.radiusAuthenticate,
}));
vi.mock('../../src/auth/providers/local', () => ({
  localAuthProvider: {
    authenticate: mocks.localAuthenticate,
    register: vi.fn(),
    logout: vi.fn(),
    resolveSessionUser: vi.fn(),
  },
}));
vi.mock('../../src/repositories/systemParameterRepository', () => ({
  getStoredSystemParameters: mocks.getStoredSystemParameters,
  isParamOn: vi.fn(() => false),
}));
import { withVerifyClasses } from '../../src/auth/paramAuth';
import { authenticateCompat } from '../../src/services/authService';
import { processJsonRpc } from '../../src/rpc/jsonrpc';
import { authenticateRadius } from '../../src/auth/providers/radius';

const baseProvider = {
  authenticate: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  resolveSessionUser: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getStoredSystemParameters.mockResolvedValue({});
});

describe('RADIUS configuration validation', () => {
  it('rejects RADIUS authentication without a shared secret before sending a request', async () => {
    await expect(
      authenticateRadius(
        { email: 'jane@example.com', password: 'password123' },
        { server: 'radius.example.com:1812' },
      ),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(mocks.radiusAuthenticate).not.toHaveBeenCalled();
  });

  it('rejects a malformed NAS IP address instead of silently omitting it', async () => {
    await expect(
      authenticateRadius(
        { email: 'jane@example.com', password: 'password123' },
        { server: 'radius.example.com:1812', secret: 'secret', nasIp: '999.1.2.3' },
      ),
    ).rejects.toBeInstanceOf(ValidationError);
    expect(mocks.radiusAuthenticate).not.toHaveBeenCalled();
  });
});

describe('API transport authentication', () => {
  it('delegates compat login to the app auth provider (verify-class chain)', async () => {
    const provider = {
      ...baseProvider,
      authenticate: vi.fn().mockResolvedValue({
        user: { id: 7, email: 'api@example.com', realName: null },
        session: { id: 's', expiresAt: new Date() },
      }),
    };

    const result = await authenticateCompat(
      { login: 'api@example.com', password: 'password123' },
      provider,
    );

    expect(provider.authenticate).toHaveBeenCalledWith({
      email: 'api@example.com',
      password: 'password123',
    });
    expect(result.user.id).toBe(7);
  });
});

describe('JSON-RPC transport provider propagation', () => {
  it('passes the app provider into User.login', async () => {
    const provider = {
      ...baseProvider,
      authenticate: vi.fn().mockResolvedValue({
        user: { id: 9, email: 'json@example.com', realName: null },
        session: { id: 's', expiresAt: new Date() },
      }),
    };

    const response = await processJsonRpc(
      {
        method: 'User.login',
        params: [{ login: 'json@example.com', password: 'password123' }],
        id: 1,
      },
      provider,
    );

    void response; // token minting hits the real repository; the seam under test is provider propagation
    expect(provider.authenticate).toHaveBeenCalledWith({
      email: 'json@example.com',
      password: 'password123',
    });
  });
});

describe('ordered user_verify_class chaining', () => {
  it('does not hide an infrastructure failure by trying another account verifier', async () => {
    mocks.getStoredSystemParameters.mockResolvedValue({ user_verify_class: 'DB,RADIUS' });
    const databaseFailure = new Error('database unavailable');
    mocks.localAuthenticate.mockRejectedValue(databaseFailure);

    await expect(
      withVerifyClasses(baseProvider).authenticate({
        email: 'jane@example.com',
        password: 'password123',
      }),
    ).rejects.toBe(databaseFailure);
    expect(mocks.radiusAuthenticate).not.toHaveBeenCalled();
  });

  it('rejects unknown verify classes during parameter validation', () => {
    expect(validateParameterValue('user_verify_class', 'DB,Unknown')).toMatchObject({ ok: false });
  });

  it('rejects an empty verify class entry during parameter validation', () => {
    expect(validateParameterValue('user_verify_class', 'DB,,RADIUS')).toMatchObject({ ok: false });
  });
});
