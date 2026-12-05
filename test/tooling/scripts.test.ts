import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const packageJson = JSON.parse(
  readFileSync(fileURLToPath(new URL('../../package.json', import.meta.url)), 'utf8'),
) as { scripts: Record<string, string | undefined> };
const { scripts } = packageJson;

describe('root tooling scripts', () => {
  it.each([
    'format',
    'format:check',
    'lint',
    'lint:fix',
    'test:contract',
    'test:contract:clients',
    'test:fidelity',
  ])('exposes the %s script', (scriptName) => {
    expect(scripts[scriptName]).toEqual(expect.any(String));
  });

  it('makes format write changes', () => {
    expect(scripts.format).toEqual(expect.stringContaining('--write'));
  });

  it('keeps format:check read-only', () => {
    expect(scripts['format:check']).toEqual(expect.any(String));
    expect(scripts['format:check']).not.toContain('--write');
  });

  it('keeps the integration config and contract directory filter in test:contract', () => {
    expect(scripts['test:contract']).toContain('--config vitest.config.integration.ts');
    expect(scripts['test:contract']).toContain('test/contract');
  });

  it('opts into and selects only the real-client contract suite', () => {
    expect(scripts['test:contract:clients']).toEqual(
      expect.stringContaining('TYPEZILLA_REAL_CLIENTS=1'),
    );
    expect(scripts['test:contract:clients']).toContain(
      'test/contract/clients/realClients.contract.test-int.ts',
    );
  });
});
