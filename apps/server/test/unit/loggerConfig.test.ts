import { describe, expect, it } from 'vitest';
import { loggerConfig } from '../../src/app';

// Contract under test:
//   loggerConfig(env = process.env): false | { level: string }
// Under NODE_ENV=test, logging is disabled unless LOG_LEVEL is set, so the
// integration suite doesn't print a JSON line per request (~1000 lines per run).

describe('loggerConfig', () => {
  it('disables logging under NODE_ENV=test', () => {
    expect(loggerConfig({ NODE_ENV: 'test' } as NodeJS.ProcessEnv)).toBe(false);
  });

  it('keeps logging when LOG_LEVEL is set under NODE_ENV=test', () => {
    expect(
      loggerConfig({ NODE_ENV: 'test', LOG_LEVEL: 'debug' } as NodeJS.ProcessEnv),
    ).toMatchObject({ level: 'debug' });
  });

  it('logs at debug outside production and test', () => {
    expect(loggerConfig({ NODE_ENV: 'development' } as NodeJS.ProcessEnv)).toMatchObject({
      level: 'debug',
    });
  });

  it('logs at info in production by default', () => {
    expect(loggerConfig({ NODE_ENV: 'production' } as NodeJS.ProcessEnv)).toMatchObject({
      level: 'info',
    });
  });
});
