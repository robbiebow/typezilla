import { describe, expect, it, vi } from 'vitest';
import { createDebounce, shouldIgnore } from '../../scripts/demo-watch.mjs';

describe('createDebounce', () => {
  it('coalesces bursts of calls into one trailing invocation', () => {
    // Arrange
    vi.useFakeTimers();
    let calls = 0;
    const debounced = createDebounce(1000, () => {
      calls += 1;
    });

    // Act
    debounced();
    vi.advanceTimersByTime(500);
    debounced();
    debounced();
    vi.advanceTimersByTime(999);
    expect(calls).toBe(0);
    vi.advanceTimersByTime(1);

    // Assert
    expect(calls).toBe(1);
    vi.useRealTimers();
  });

  it('invokes the latest callback registered before the wait elapses', () => {
    // Arrange
    vi.useFakeTimers();
    const seen: string[] = [];
    const debounced = createDebounce(100, (arg?: string) => {
      seen.push(arg ?? 'none');
    });

    // Act
    debounced();
    vi.advanceTimersByTime(50);
    debounced();
    vi.advanceTimersByTime(100);

    // Assert
    expect(seen).toEqual(['none']);
    vi.useRealTimers();
  });
});

describe('shouldIgnore', () => {
  it.each([
    'apps/web/.next/static/chunk.js',
    'apps/web/node_modules/next/package.json',
    'node_modules/.pnpm/foo.js',
    'packages/shared/.tsbuildinfo',
  ])('ignores build output and dependencies (%s)', (relativePath) => {
    expect(shouldIgnore(relativePath)).toBe(true);
  });

  it.each([
    'apps/web/src/app/page.tsx',
    'apps/web/src/lib/i18n.ts',
    'packages/shared/src/search/booleanChart.ts',
    'apps/web/public/logo.svg',
  ])('accepts first-party sources and assets (%s)', (relativePath) => {
    expect(shouldIgnore(relativePath)).toBe(false);
  });
});
