import { spawnSync, type SpawnSyncReturns } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));
const biomeConfigPath = join(repositoryRoot, 'biome.json');
const subprocessTimeout = 30_000;

type BiomeConfig = {
  formatter?: {
    indentStyle?: string;
    indentWidth?: number;
    lineEnding?: string;
    lineWidth?: number;
  };
  javascript?: {
    formatter?: {
      quoteStyle?: string;
      semicolons?: string;
    };
  };
  vcs?: {
    enabled?: boolean;
    clientKind?: string;
    useIgnoreFile?: boolean;
  };
  files?: {
    includes?: string[];
  };
};

function readBiomeConfig(): BiomeConfig {
  return JSON.parse(readFileSync(biomeConfigPath, 'utf8')) as BiomeConfig;
}

function runBiome(args: string[], input?: string): SpawnSyncReturns<string> {
  return spawnSync('corepack', ['pnpm', 'exec', 'biome', ...args], {
    cwd: repositoryRoot,
    encoding: 'utf8',
    input,
    timeout: subprocessTimeout,
  });
}

function processOutput(result: SpawnSyncReturns<string>): string {
  return [
    `exit status: ${String(result.status)}`,
    result.error ? `process error: ${result.error.message}` : undefined,
    `stdout:\n${result.stdout}`,
    `stderr:\n${result.stderr}`,
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

describe('Biome configuration', () => {
  it('has a root biome.json', () => {
    expect(existsSync(biomeConfigPath)).toBe(true);
  });

  it('configures two-space indentation, LF endings, and the candidate 100-column width', () => {
    const config = readBiomeConfig();

    expect(config.formatter).toMatchObject({
      indentStyle: 'space',
      indentWidth: 2,
      lineEnding: 'lf',
      lineWidth: 100,
    });
  });

  it('configures JavaScript single quotes and required semicolons', () => {
    const config = readBiomeConfig();

    expect(config.javascript?.formatter).toMatchObject({
      quoteStyle: 'single',
      semicolons: 'always',
    });
  });

  it('uses Git and the repository ignore file through VCS integration', () => {
    const config = readBiomeConfig();

    expect(config.vcs).toEqual({
      enabled: true,
      clientKind: 'git',
      useIgnoreFile: true,
    });
  });

  it('excludes generated Prisma output and generated or dependency artifacts', () => {
    const config = readBiomeConfig();

    expect(config.files?.includes).toEqual(
      expect.arrayContaining([
        '!apps/server/src/generated',
        '!graphify-out',
        '!pnpm-lock.yaml',
        '!**/.next',
        '!**/dist',
        '!**/coverage',
        '!apps/web/next-env.d.ts',
      ]),
    );
  });
});

describe('Biome executable', () => {
  it(
    'canonicalizes double quotes and four-space indentation from stdin',
    () => {
      const input = 'function greet(name: string) {\n    return "Hello, " + name;\n}\n';
      const result = runBiome(['format', '--stdin-file-path=fixture.ts'], input);

      expect(result.status, processOutput(result)).toBe(0);
      expect(result.stdout).toBe("function greet(name: string) {\n  return 'Hello, ' + name;\n}\n");
    },
    subprocessTimeout,
  );

  it(
    'reports the entire repository as formatted',
    () => {
      const result = runBiome(['format', '.']);

      expect(result.status, processOutput(result)).toBe(0);
    },
    subprocessTimeout,
  );

  it(
    'lints the entire repository without errors while allowing warnings',
    () => {
      const result = runBiome(['lint', '.']);

      expect(result.status, processOutput(result)).toBe(0);
    },
    subprocessTimeout,
  );
});
