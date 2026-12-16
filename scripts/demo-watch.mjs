#!/usr/bin/env node
// Watch first-party sources, rebuild the web app, and restart the demo web
// service so https://typezilla-demo.robbiebow.com reflects each change.
//
// Usage: corepack pnpm demo:watch
// Assumes the demo systemd units from docs/demo-cloudflare.md are installed.

import { spawnSync } from 'node:child_process';
import { watch } from 'node:fs';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(fileURLToPath(import.meta.url), '..', '..');
const webDir = path.join(repoRoot, 'apps', 'web');
const webUnit = 'typezilla-demo-web';
const debounceMs = 1000;

export function createDebounce(waitMs, fn) {
  let timer = null;
  return (arg) => {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(arg);
    }, waitMs);
  };
}

export function shouldIgnore(relativePath) {
  const normalized = relativePath.split(path.sep).join('/');
  const segments = normalized.split('/');
  return segments.some(
    (segment) =>
      segment === 'node_modules' ||
      segment === '.next' ||
      segment === '.git' ||
      segment.endsWith('.tsbuildinfo'),
  );
}

function watchedDirectories() {
  const dirs = [webDir, path.join(repoRoot, 'packages')];
  return dirs.filter((dir) => {
    try {
      readdirSync(dir);
      return true;
    } catch {
      return false;
    }
  });
}

function run(command, args, options) {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  return result.status === 0;
}

function unitIsActive(unit) {
  const result = spawnSync('systemctl', ['--user', 'is-active', '--quiet', unit]);
  return result.status === 0;
}

function rebuildAndRestart() {
  const startedAt = Date.now();
  console.log('[demo-watch] change detected, rebuilding web app...');
  if (!run('corepack', ['pnpm', 'exec', 'next', 'build'], { cwd: webDir })) {
    console.error('[demo-watch] build failed; demo keeps serving the previous build');
    return;
  }
  if (!unitIsActive(webUnit)) {
    console.log(`[demo-watch] ${webUnit} is not active; build output is ready for the next start`);
    return;
  }
  if (!run('systemctl', ['--user', 'restart', webUnit])) {
    console.error(`[demo-watch] failed to restart ${webUnit}`);
    return;
  }
  console.log(`[demo-watch] demo updated in ${Math.round((Date.now() - startedAt) / 1000)}s`);
}

function main() {
  const rebuild = createDebounce(debounceMs, rebuildAndRestart);
  let watchers = 0;
  for (const dir of watchedDirectories()) {
    try {
      watch(dir, { recursive: true }, (_event, filename) => {
        const relative = path.relative(repoRoot, path.join(dir, filename ?? ''));
        if (!shouldIgnore(relative)) rebuild(relative);
      });
      watchers += 1;
      console.log(`[demo-watch] watching ${path.relative(repoRoot, dir)}`);
    } catch (error) {
      console.error(`[demo-watch] cannot watch ${dir}:`, error?.message ?? error);
    }
  }
  if (watchers === 0) {
    console.error('[demo-watch] nothing to watch; exiting');
    process.exit(1);
  }
  console.log('[demo-watch] Ctrl-C to stop');
}

const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);
if (isDirectRun) main();
