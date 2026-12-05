import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { execFile, spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { buildApp } from '../../../src/app';
import { prisma } from '../../../src/db';
import { createTaxonomy, createUser, insertBug } from '../../helpers/fixtures';

const execFileAsync = promisify(execFile);

/** Runs the CLI with stdin closed: its `attach` reads stdin when it is not a TTY. */
function runProcess(
  command: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  stdin = '',
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { env, timeout: 15_000 });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', (code, signal) => {
      if (code === 0) resolvePromise({ stdout, stderr });
      else reject(new Error(`command failed (code=${code}, signal=${signal})\n${stderr}${stdout}`));
    });
    child.stdin.end(stdin);
  });
}
const CLIENTS_DIR = dirname(fileURLToPath(import.meta.url));
const PYTHON = process.env.TYPEZILLA_CLIENT_PYTHON ?? 'python3';
const BUGZILLA_CLI = process.env.TYPEZILLA_BUGZILLA_CLI ?? 'bugzilla';
const EMAIL = 'contract@x.io';
const PASSWORD = 'password123';

let app: ReturnType<typeof buildApp>;
let restUrl: string;
let isolatedHome: string;
let tokenFile: string;
let cliLoggedIn = false;

async function runPython(operation: 'login' | 'query' | 'create' | 'update' | 'attach') {
  const { stdout } = await execFileAsync(
    PYTHON,
    [resolve(CLIENTS_DIR, 'python_bugzilla_driver.py'), operation, restUrl],
    {
      env: { ...process.env, HOME: isolatedHome, XDG_CONFIG_HOME: join(isolatedHome, '.config') },
      timeout: 15_000,
    },
  );
  return JSON.parse(stdout) as unknown;
}

async function runCli(args: string[], authenticated = true) {
  // python-bugzilla's `bugzilla` CLI stores the login token in the INI
  // tokenfile; authenticated commands reuse it rather than logging in again
  // (a login prints "Logging into <host>" on stdout, which corrupts --json
  // output). Every test gets a fresh HOME, so seed the tokenfile with a real
  // login first — exactly what a user's second command relies on.
  const env = {
    ...process.env,
    HOME: isolatedHome,
    XDG_CONFIG_HOME: join(isolatedHome, '.config'),
    NO_COLOR: '1',
  };
  const globalArgs = ['--bugzilla', restUrl, '--tokenfile', tokenFile];
  if (authenticated && !cliLoggedIn) {
    await runProcess(BUGZILLA_CLI, [...globalArgs, 'login', EMAIL, PASSWORD], env);
    cliLoggedIn = true;
  }
  // python-bugzilla's CLI reads stdin unless it is a TTY, even when --file is
  // passed (it still uses --file's basename). Feed the file so the upload is
  // not empty; other commands get EOF immediately.
  const fileIndex = args.indexOf('--file');
  const stdin =
    args[0] === 'attach' && fileIndex >= 0 ? await readFile(args[fileIndex + 1]!, 'utf8') : '';
  try {
    return await runProcess(BUGZILLA_CLI, [...globalArgs, ...args], env, stdin);
  } catch (error) {
    const failure = error as { message?: string };
    throw new Error(`bugzilla-cli failed\n${failure.message ?? ''}`, { cause: error });
  }
}

async function seedBug() {
  const taxonomy = await createTaxonomy('contract');
  await insertBug(taxonomy, { summary: 'first contract bug', reporterEmail: EMAIL });
}

beforeEach(async () => {
  isolatedHome = await mkdtemp(join(tmpdir(), 'typezilla-real-clients-'));
  tokenFile = join(isolatedHome, 'tokens.json');
  cliLoggedIn = false;
  await createUser({ email: EMAIL, password: PASSWORD });
  app = buildApp();
  await app.listen({ host: '127.0.0.1', port: 0 });
  const address = app.server.address();
  if (address === null || typeof address === 'string')
    throw new Error('expected a TCP test server');
  restUrl = `http://127.0.0.1:${address.port}/rest/v1`;
});

afterEach(async () => {
  await app.close();
  await rm(isolatedHome, { recursive: true, force: true });
});

describe('python-bugzilla real REST client', () => {
  it('logs in with a Bugzilla username and password', async () => {
    const result = await runPython('login');

    expect(result).toEqual({ logged_in: true });
  });

  it('queries bugs and decodes the returned fields', async () => {
    await seedBug();

    const result = await runPython('query');

    expect(result).toEqual([{ id: 1, summary: 'first contract bug' }]);
  });

  it('creates a bug through Bug.create', async () => {
    await createTaxonomy('contract');

    const result = await runPython('create');

    expect(result).toEqual({ id: 1, summary: 'created by python-bugzilla' });
  });

  it('updates a bug through Bug.update', async () => {
    await seedBug();

    const result = await runPython('update');

    expect(result).toEqual({ id: 1, summary: 'updated by python-bugzilla' });
  });

  it('uploads an attachment through Bug.add_attachment', async () => {
    await seedBug();

    const result = await runPython('attach');

    expect(result).toEqual({ id: 1 });
    const attachment = await prisma.attachment.findUniqueOrThrow({ where: { id: 1 } });
    expect(attachment).toMatchObject({
      bugId: 1,
      filename: 'python-client.txt',
      description: 'python client attachment',
      mimeType: 'text/plain',
    });
    expect(Buffer.from(attachment.content).toString()).toBe('python-bugzilla attachment');
  });
});

describe('bugzilla-cli real REST client', () => {
  it('logs in and saves a reusable login token', async () => {
    await runCli(['login', EMAIL, PASSWORD], false);

    const savedTokens = await readFile(tokenFile, 'utf8');
    // python-bugzilla writes an INI file keyed by the Bugzilla host, e.g.
    // `[127.0.0.1:1234]\ntoken = <hex>`. Assert the saved credential targets
    // this server and carries a non-empty token (the old JSON assertion was
    // written for a different client implementation).
    expect(savedTokens).toContain(new URL(restUrl).host);
    expect(savedTokens).toMatch(/^token\s*=\s*\S+/m);
  });

  it('queries bugs and emits machine-readable JSON', async () => {
    await seedBug();

    const { stdout } = await runCli(['query', '--summary', 'first contract bug', '--json']);

    // python-bugzilla's `--json` query output is {bugs: [...]}.
    const parsed = JSON.parse(stdout) as { bugs: unknown[] };
    expect(parsed.bugs).toEqual([
      expect.objectContaining({ id: 1, summary: 'first contract bug' }),
    ]);
  });

  it('creates a bug with the new command', async () => {
    await createTaxonomy('contract');

    await runCli([
      'new',
      '--product',
      'Pcontract',
      '--component',
      'Compcontract',
      '--version',
      'vcontract',
      '--summary',
      'created by bugzilla-cli',
      '--comment',
      'created through the real CLI',
    ]);

    expect(await prisma.bug.findUniqueOrThrow({ where: { id: 1 } })).toMatchObject({
      summary: 'created by bugzilla-cli',
      reporterEmail: EMAIL,
    });
  });

  it('updates a bug with the modify command', async () => {
    await seedBug();

    await runCli(['modify', '--summary', 'updated by bugzilla-cli', '1']);

    expect((await prisma.bug.findUniqueOrThrow({ where: { id: 1 } })).summary).toBe(
      'updated by bugzilla-cli',
    );
  });

  it('uploads a file with the attach command', async () => {
    await seedBug();
    const upload = join(isolatedHome, 'cli-client.txt');
    await writeFile(upload, 'bugzilla-cli attachment');

    await runCli([
      'attach',
      '--file',
      upload,
      '--description',
      'CLI client attachment',
      '--type',
      'text/plain',
      '1',
    ]);

    const attachment = await prisma.attachment.findUniqueOrThrow({ where: { id: 1 } });
    expect(attachment).toMatchObject({
      bugId: 1,
      filename: 'cli-client.txt',
      description: 'CLI client attachment',
      mimeType: 'text/plain',
    });
    expect(Buffer.from(attachment.content).toString()).toBe('bugzilla-cli attachment');
  });
});
