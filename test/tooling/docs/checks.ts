import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface Violation {
  filePath: string;
  line: number;
  rule?: string;
  target?: string;
  message?: string;
}

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const appDir = path.join(repoRoot, 'apps/web/src/app');
const configPath = path.join(repoRoot, '.markdownlint.json');

export interface MarkdownlintConfig {
  default: boolean;
  MD013?: boolean | { line_length?: number };
  MD025?: boolean;
  MD040?: boolean;
  MD041?: boolean;
  TZ001?: boolean | { allowlist?: string[] };
}

const SUPPORTED_RULES = ['MD013', 'MD025', 'MD040', 'MD041', 'TZ001'] as const;

function validateBooleanRule(cfg: Record<string, unknown>, rule: string): void {
  const value = cfg[rule];
  if (value !== undefined && typeof value !== 'boolean') {
    throw new Error(`Invalid markdownlint config: ${rule} must be a boolean`);
  }
}

function validateObjectRule(
  cfg: Record<string, unknown>,
  rule: 'MD013' | 'TZ001',
  allowedKeys: readonly string[],
): void {
  const value = cfg[rule];
  if (value === undefined || typeof value === 'boolean') return;
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`Invalid markdownlint config: ${rule} must be boolean or an object`);
  }
  for (const key of Object.keys(value)) {
    if (!allowedKeys.includes(key)) {
      throw new Error(`Invalid markdownlint config: unknown setting "${rule}.${key}"`);
    }
  }
}

function validateConfig(raw: unknown): MarkdownlintConfig {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new Error('Invalid markdownlint config: expected an object');
  }
  const cfg = raw as Record<string, unknown>;
  if (cfg.default !== undefined && typeof cfg.default !== 'boolean') {
    throw new Error('Invalid markdownlint config: default must be a boolean');
  }
  for (const key of Object.keys(cfg)) {
    if (key !== 'default' && !SUPPORTED_RULES.includes(key as (typeof SUPPORTED_RULES)[number])) {
      throw new Error(`Invalid markdownlint config: unknown rule "${key}"`);
    }
  }
  for (const rule of ['MD025', 'MD040', 'MD041']) {
    validateBooleanRule(cfg, rule);
  }
  validateObjectRule(cfg, 'MD013', ['line_length']);
  const md013 = cfg.MD013;
  if (typeof md013 === 'object' && md013 !== null && !Array.isArray(md013)) {
    const lineLength = (md013 as Record<string, unknown>).line_length;
    if (
      lineLength !== undefined &&
      (!Number.isInteger(lineLength) || (lineLength as number) <= 0)
    ) {
      throw new Error('Invalid markdownlint config: MD013.line_length must be a positive integer');
    }
  }
  validateObjectRule(cfg, 'TZ001', ['allowlist']);
  const tz001 = cfg.TZ001;
  if (typeof tz001 === 'object' && tz001 !== null && !Array.isArray(tz001)) {
    const allowlist = (tz001 as Record<string, unknown>).allowlist;
    if (
      allowlist !== undefined &&
      (!Array.isArray(allowlist) || allowlist.some((w) => typeof w !== 'string'))
    ) {
      throw new Error('Invalid markdownlint config: TZ001.allowlist must be an array of strings');
    }
  }
  return cfg as MarkdownlintConfig;
}

export function loadConfig(): MarkdownlintConfig {
  return validateConfig(JSON.parse(readFileSync(configPath, 'utf8')));
}

function lineLengthLimit(cfg: MarkdownlintConfig): number {
  const md013 = cfg.MD013;
  if (typeof md013 === 'object' && md013 !== null && md013.line_length !== undefined) {
    return md013.line_length;
  }
  return 100;
}

function tz001Allowlist(cfg: MarkdownlintConfig): string[] {
  const tz = cfg.TZ001;
  if (typeof tz === 'object' && tz !== null) return tz.allowlist ?? [];
  return [];
}

function lineOf(content: string, index: number): number {
  return content.slice(0, index).split('\n').length;
}

function isSentenceCase(heading: string, allowlist: Set<string>): boolean {
  const words = heading.match(/[A-Za-z]+/g) ?? [];
  return words.every((word, i) => {
    if (allowlist.has(word)) return true;
    if (i === 0) return /^[A-Z]/.test(word);
    return /^[a-z]/.test(word);
  });
}

export function lintMarkdown(
  content: string,
  filePath: string,
  config?: MarkdownlintConfig | Record<string, unknown>,
): Violation[] {
  const cfg = config !== undefined ? validateConfig(config) : loadConfig();
  const violations: Violation[] = [];
  const lines = content.split('\n');
  let inFence = false;
  let h1Count = 0;

  const md013Enabled = cfg.MD013 === true || (typeof cfg.MD013 === 'object' && cfg.MD013 !== null);
  const md013Limit = lineLengthLimit(cfg);
  const tzEnabled = cfg.TZ001 === true || (typeof cfg.TZ001 === 'object' && cfg.TZ001 !== null);
  const allowlist = new Set(tz001Allowlist(cfg));

  lines.forEach((line, i) => {
    const lineNo = i + 1;
    const fence = line.match(/^\s*```(.*)$/);
    if (fence) {
      if (!inFence && cfg.MD040 && fence[1].trim() === '') {
        violations.push({ filePath, line: lineNo, rule: 'MD040' });
      }
      inFence = !inFence;
      return;
    }
    if (inFence) return;
    if (cfg.MD013 && md013Enabled && line.length > md013Limit) {
      violations.push({
        filePath,
        line: lineNo,
        rule: 'MD013',
        message: `MD013 line ${lineNo}: line length ${line.length} exceeds ${md013Limit}`,
      });
    }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      if (h[1].length === 1) {
        h1Count += 1;
        if (cfg.MD025 && h1Count === 2) {
          violations.push({ filePath, line: lineNo, rule: 'MD025' });
        }
      }
      if (tzEnabled && h[1].length <= 3) {
        const heading = h[2].trim();
        if (!isSentenceCase(heading, allowlist)) {
          violations.push({
            filePath,
            line: lineNo,
            rule: 'TZ001',
            message: `TZ001 line ${lineNo}: heading "${heading}" must use sentence case`,
          });
        }
      }
    }
  });

  if (cfg.MD041) {
    const firstContentLine = lines.find((line) => line.trim() !== '') ?? '';
    if (!/^#\s+/.test(firstContentLine)) {
      violations.push({ filePath, line: 1, rule: 'MD041' });
    }
  }
  return violations;
}

const LINK_RE = /\[[^\]]*\]\(([^)]+)\)/g;

function* linkTargets(content: string): Generator<{ target: string; line: number }> {
  for (const match of content.matchAll(LINK_RE)) {
    yield { target: match[1].trim(), line: lineOf(content, match.index) };
  }
}

export function checkInternalLinks(content: string, filePath: string): Violation[] {
  const violations: Violation[] = [];
  const dir = path.dirname(filePath);
  for (const { target, line } of linkTargets(content)) {
    if (target.startsWith('/')) continue;
    if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
    const clean = target.split('#')[0].split('?')[0];
    if (!clean) continue;
    const resolved = path.resolve(dir, clean);
    if (!existsSync(resolved)) {
      violations.push({ filePath, line, target });
    }
  }
  return violations;
}

function routeExists(route: string): boolean {
  const segments = route.split('/').filter(Boolean);
  if (segments.length === 0) {
    return existsSync(path.join(appDir, 'page.tsx'));
  }
  let current = appDir;
  for (const segment of segments) {
    let entries: string[];
    try {
      entries = readdirSync(current);
    } catch {
      return false;
    }
    const exact = entries.find((e) => e === segment);
    const wildcard = entries.find((e) => e.startsWith('[') && e.endsWith(']'));
    const match = exact ?? wildcard;
    if (!match) return false;
    current = path.join(current, match);
  }
  return existsSync(path.join(current, 'page.tsx'));
}

export function checkUiRouteLinks(content: string, filePath: string): Violation[] {
  const violations: Violation[] = [];
  for (const { target, line } of linkTargets(content)) {
    if (!target.startsWith('/')) continue;
    const clean = target.split('#')[0].split('?')[0];
    if (!clean) continue;
    if (!routeExists(clean)) {
      violations.push({ filePath, line, target });
    }
  }
  return violations;
}
