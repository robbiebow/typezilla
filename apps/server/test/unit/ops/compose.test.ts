/**
 * Local Docker Compose port contract.
 *
 * The Foundation project on the same host already owns 3306, 1025 and 8025.
 * Typezilla's mailpit used to claim 1025/8025 too, so Docker refused to bind
 * them at start-up — and left the container *running* without published
 * ports, which makes Mailpit silently unreachable. These checks pin the
 * split so the two stacks cannot collide again.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (relative: string): string =>
  readFileSync(fileURLToPath(new URL(`../../../../../${relative}`, import.meta.url)), 'utf8');

const compose = (): string => read('docker-compose.yml');
const install = (): string => read('install.sh');
const readme = (): string => read('README.md');

/** The lines of one top-level service block (`  name:` up to the next service). */
function serviceBlock(source: string, name: string): string {
  const lines = source.split('\n');
  const start = lines.findIndex((line) => line === `  ${name}:`);
  if (start === -1) return '';
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^ {2}[A-Za-z0-9_.-]+:\s*$/.test(line));
  return [lines[start], ...(end === -1 ? rest : rest.slice(0, end))].join('\n');
}

describe('docker-compose local services', () => {
  it('publishes mailpit SMTP and UI on host ports 1026 and 8026', () => {
    const mailpit = serviceBlock(compose(), 'mailpit');
    expect(mailpit).not.toBe('');
    expect(mailpit).toMatch(/- "1026:1025"/);
    expect(mailpit).toMatch(/- "8026:8025"/);
  });

  it('never publishes the Foundation-owned host ports 1025 or 8025', () => {
    const source = compose();
    expect(source).not.toMatch(/"1025:1025"/);
    expect(source).not.toMatch(/"8025:8025"/);
  });

  it('restarts mysql and mailpit with the machine', () => {
    for (const service of ['mysql', 'mailpit']) {
      expect(serviceBlock(compose(), service)).toMatch(/^\s+restart: unless-stopped$/m);
    }
  });

  it('publishes mysql on host port 3307, leaving 3306 to the Foundation stack', () => {
    const mysql = serviceBlock(compose(), 'mysql');
    expect(mysql).toMatch(/- "3307:3306"/);
    expect(mysql).not.toMatch(/- "3306:3306"/);
  });

  it('points the documented dev DATABASE_URL at port 3307', () => {
    expect(read('.env.example')).toContain('localhost:3307/bugzilla');
    expect(read('.env.example')).not.toContain('localhost:3306');
    expect(read('README.md')).toContain('localhost:3307/bugzilla');
    expect(read('install.sh')).toMatch(/prompt DB_PORT\s+"Database port"\s+"3307"/);
  });

  it('documents the Mailpit UI on 8026, not the Foundation-owned 8025', () => {
    expect(install()).toContain('http://localhost:8026');
    expect(install()).not.toContain('http://localhost:8025');
    expect(readme()).toContain('http://localhost:8026');
  });
});
