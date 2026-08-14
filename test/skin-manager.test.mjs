import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applySkin, removeSkin } from '../src/skin-manager.mjs';

async function fixture(t) {
  const root = await t.testDir?.();
  if (root) {
    return root;
  }

  const { mkdtemp } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { sep } = await import('node:path');
  return mkdtemp(`${tmpdir()}${sep}codex-skin-`);
}

async function makeTheme(themesDir, name, body) {
  await mkdir(themesDir, { recursive: true });
  await writeFile(join(themesDir, `${name}.md`), body, 'utf8');
}

test('applySkin preserves existing guidance and creates a backup', async (t) => {
  const root = await fixture(t);
  const codexHome = join(root, '.codex');
  const themesDir = join(root, 'themes');
  await mkdir(codexHome, { recursive: true });
  await writeFile(join(codexHome, 'AGENTS.md'), '# Existing\n\nKeep this line.\n', 'utf8');
  await makeTheme(themesDir, 'focus', '## Focus Skin\n\n- Be concise.\n');

  const result = await applySkin({
    codexHome,
    themesDir,
    skin: 'focus',
    now: () => new Date('2026-08-14T00:00:00.000Z')
  });

  const agents = await readFile(join(codexHome, 'AGENTS.md'), 'utf8');
  assert.match(agents, /# Existing/);
  assert.match(agents, /Keep this line\./);
  assert.match(agents, /BEGIN codex-skin: focus/);
  assert.match(agents, /## Focus Skin/);
  assert.equal(await readFile(result.backupPath, 'utf8'), '# Existing\n\nKeep this line.\n');
});

test('applySkin replaces the previous managed skin instead of duplicating it', async (t) => {
  const root = await fixture(t);
  const codexHome = join(root, '.codex');
  const themesDir = join(root, 'themes');
  await mkdir(codexHome, { recursive: true });
  await makeTheme(themesDir, 'focus', '## Focus Skin\n\n- Be concise.\n');
  await makeTheme(themesDir, 'warm', '## Warm Skin\n\n- Be friendly.\n');

  await applySkin({ codexHome, themesDir, skin: 'focus' });
  await applySkin({ codexHome, themesDir, skin: 'warm' });

  const agents = await readFile(join(codexHome, 'AGENTS.md'), 'utf8');
  assert.equal(agents.match(/BEGIN codex-skin:/g)?.length, 1);
  assert.doesNotMatch(agents, /Focus Skin/);
  assert.match(agents, /Warm Skin/);
});

test('removeSkin removes only the managed block', async (t) => {
  const root = await fixture(t);
  const codexHome = join(root, '.codex');
  const themesDir = join(root, 'themes');
  await mkdir(codexHome, { recursive: true });
  await makeTheme(themesDir, 'reviewer', '## Reviewer Skin\n\n- Review first.\n');

  await writeFile(join(codexHome, 'AGENTS.md'), 'Top note.\n\nBottom note.\n', 'utf8');
  await applySkin({ codexHome, themesDir, skin: 'reviewer' });
  await removeSkin({ codexHome });

  const agents = await readFile(join(codexHome, 'AGENTS.md'), 'utf8');
  assert.match(agents, /Top note\./);
  assert.match(agents, /Bottom note\./);
  assert.doesNotMatch(agents, /codex-skin/);
  assert.doesNotMatch(agents, /Reviewer Skin/);
});
