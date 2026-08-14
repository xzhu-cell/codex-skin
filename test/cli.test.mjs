import { execFile } from 'node:child_process';
import { mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { promisify } from 'node:util';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const execFileAsync = promisify(execFile);

test('CLI list prints bundled skins when run as a script', async () => {
  const { stdout } = await execFileAsync(process.execPath, ['./bin/codex-skin.mjs', 'list']);

  assert.match(stdout, /focus/);
  assert.match(stdout, /reviewer/);
  assert.match(stdout, /warm/);
});

test('CLI path prints the platform-native AGENTS path', async () => {
  const codexHome = await mkdtemp(join(tmpdir(), 'codex-skin-home-'));
  const { stdout } = await execFileAsync(process.execPath, [
    './bin/codex-skin.mjs',
    'path',
    '--codex-home',
    codexHome
  ]);

  assert.equal(stdout.trim(), join(codexHome, 'AGENTS.md'));
});
