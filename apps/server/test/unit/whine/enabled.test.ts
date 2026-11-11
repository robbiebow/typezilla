/**
 * M4 Wave C3 (task 17): the whine scheduler enable switch.
 *
 * Contract (apps/server/src/whine/scheduler.ts):
 *   whineEnabled(): boolean — reads process.env.WHINE_ENABLED and process.env.NODE_ENV:
 *     WHINE_ENABLED='1'  -> on in every non-test environment
 *     WHINE_ENABLED='0'  -> off everywhere
 *     unset              -> on only when NODE_ENV === 'production'
 *     NODE_ENV === 'test' is a hard off switch, even with WHINE_ENABLED='1'
 *   (decision 13). The same module exports startWhineScheduler(), wired in server.ts
 *   after listen; importing the module must never start a timer by itself.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const load = () => import(/* @vite-ignore */ '../../../src/whine/scheduler');

const ENV_KEYS = ['NODE_ENV', 'WHINE_ENABLED'] as const;
const saved: Record<string, string | undefined> = {};

beforeEach(() => {
  for (const k of ENV_KEYS) saved[k] = process.env[k];
});

afterEach(() => {
  for (const k of ENV_KEYS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

describe('whineEnabled — WHINE_ENABLED=1', () => {
  it('is on in production', async () => {
    process.env.NODE_ENV = 'production';
    process.env.WHINE_ENABLED = '1';
    const { whineEnabled } = await load();
    expect(whineEnabled()).toBe(true);
  });

  it('is on in development', async () => {
    process.env.NODE_ENV = 'development';
    process.env.WHINE_ENABLED = '1';
    const { whineEnabled } = await load();
    expect(whineEnabled()).toBe(true);
  });

  it('is hard-off when NODE_ENV=test', async () => {
    process.env.NODE_ENV = 'test';
    process.env.WHINE_ENABLED = '1';
    const { whineEnabled } = await load();
    expect(whineEnabled()).toBe(false);
  });
});

describe('whineEnabled — WHINE_ENABLED=0', () => {
  it('is off in production', async () => {
    process.env.NODE_ENV = 'production';
    process.env.WHINE_ENABLED = '0';
    const { whineEnabled } = await load();
    expect(whineEnabled()).toBe(false);
  });

  it('is off in development', async () => {
    process.env.NODE_ENV = 'development';
    process.env.WHINE_ENABLED = '0';
    const { whineEnabled } = await load();
    expect(whineEnabled()).toBe(false);
  });

  it('is off when NODE_ENV=test', async () => {
    process.env.NODE_ENV = 'test';
    process.env.WHINE_ENABLED = '0';
    const { whineEnabled } = await load();
    expect(whineEnabled()).toBe(false);
  });
});

describe('whineEnabled — WHINE_ENABLED unset', () => {
  it('is on in production', async () => {
    process.env.NODE_ENV = 'production';
    delete process.env.WHINE_ENABLED;
    const { whineEnabled } = await load();
    expect(whineEnabled()).toBe(true);
  });

  it('is off in development', async () => {
    process.env.NODE_ENV = 'development';
    delete process.env.WHINE_ENABLED;
    const { whineEnabled } = await load();
    expect(whineEnabled()).toBe(false);
  });

  it('is off when NODE_ENV=test', async () => {
    process.env.NODE_ENV = 'test';
    delete process.env.WHINE_ENABLED;
    const { whineEnabled } = await load();
    expect(whineEnabled()).toBe(false);
  });
});
