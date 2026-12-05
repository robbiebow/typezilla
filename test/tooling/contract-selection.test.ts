import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';
import { configDefaults } from 'vitest/config';
import integrationConfig from '../../apps/server/vitest.config.integration';

const execFileAsync = promisify(execFile);
const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));
const subprocessTimeout = 30_000;

async function listContractFiles(
  selection: string,
  realClients: '0' | '1',
): Promise<string[]> {
  const { stdout } = await execFileAsync(
    'corepack',
    [
      'pnpm',
      '--filter',
      '@typezilla/server',
      'exec',
      'vitest',
      'list',
      '--filesOnly',
      '--config',
      'vitest.config.integration.ts',
      selection,
    ],
    {
      cwd: repositoryRoot,
      env: {
        ...process.env,
        TYPEZILLA_PARITY_SPECS: '1',
        TYPEZILLA_REAL_CLIENTS: realClients,
      },
      timeout: subprocessTimeout,
      maxBuffer: 1024 * 1024,
    },
  );

  return stdout
    .split(/\r?\n/)
    .map((line) => line.trim().replaceAll('\\', '/'))
    .filter((line) => line.includes('test/contract/'))
    .map((line) => line.slice(line.indexOf('test/contract/')))
    .sort();
}

describe('contract test selection', () => {
  it('lists exactly the three offline contract files and excludes real clients by default', async () => {
    const files = await listContractFiles('test/contract', '0');

    expect(files).toEqual([
      'test/contract/clients/jsonrpc.contract.test-int.ts',
      'test/contract/replay.contract.test-int.ts',
      'test/contract/xmlrpc.contract.test-int.ts',
    ]);
    expect(files).not.toContain(
      'test/contract/clients/realClients.contract.test-int.ts',
    );
  }, 60_000);

  it('includes real clients when explicitly selected with TYPEZILLA_REAL_CLIENTS=1', async () => {
    const files = await listContractFiles(
      'test/contract/clients/realClients.contract.test-int.ts',
      '1',
    );

    expect(files).toContain(
      'test/contract/clients/realClients.contract.test-int.ts',
    );
  }, 60_000);

  it('retains Vitest default excludes in the resolved integration config', () => {
    expect(integrationConfig.test?.exclude).toEqual(
      expect.arrayContaining(configDefaults.exclude),
    );
  });
});
