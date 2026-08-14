import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const BEGIN = '<!-- BEGIN codex-skin:';
const END = '<!-- END codex-skin -->';
const SKIN_NAME_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

export function defaultCodexHome() {
  return process.env.CODEX_HOME || join(homedir(), '.codex');
}

export function defaultThemesDir() {
  return fileURLToPath(new URL('../themes', import.meta.url));
}

export async function listSkins({ themesDir = defaultThemesDir() } = {}) {
  const entries = await readdir(themesDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name.slice(0, -3))
    .sort();
}

export async function showSkin({ themesDir = defaultThemesDir(), skin } = {}) {
  const themePath = themePathFor(themesDir, skin);
  return readFile(themePath, 'utf8');
}

export async function applySkin({
  codexHome = defaultCodexHome(),
  themesDir = defaultThemesDir(),
  skin,
  now = () => new Date()
} = {}) {
  const theme = await showSkin({ themesDir, skin });
  await mkdir(codexHome, { recursive: true });

  const agentsPath = join(codexHome, 'AGENTS.md');
  const existing = await readTextIfExists(agentsPath);
  const backupPath = await backupIfNeeded({ agentsPath, existing, codexHome, now });
  const next = replaceManagedBlock(existing, makeManagedBlock(skin, theme));

  await writeFile(agentsPath, next, 'utf8');
  return { agentsPath, backupPath, skin };
}

export async function removeSkin({
  codexHome = defaultCodexHome(),
  now = () => new Date()
} = {}) {
  const agentsPath = join(codexHome, 'AGENTS.md');
  const existing = await readTextIfExists(agentsPath);
  const backupPath = await backupIfNeeded({ agentsPath, existing, codexHome, now });
  const next = removeManagedBlock(existing);

  await writeFile(agentsPath, next, 'utf8');
  return { agentsPath, backupPath };
}

function themePathFor(themesDir, skin) {
  assertSkinName(skin);
  return join(themesDir, `${skin}.md`);
}

function assertSkinName(skin) {
  if (!skin || !SKIN_NAME_PATTERN.test(skin)) {
    throw new Error('Skin name must use lowercase letters, numbers, and dashes.');
  }
}

async function readTextIfExists(path) {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      return '';
    }
    throw error;
  }
}

async function backupIfNeeded({ agentsPath, existing, codexHome, now }) {
  if (!existing) {
    return null;
  }

  const backupDir = join(codexHome, '.codex-skin-backups');
  await mkdir(backupDir, { recursive: true });
  const stamp = now().toISOString().replaceAll(':', '-').replace(/\.\d{3}Z$/, 'Z');
  const backupPath = join(backupDir, `AGENTS.${stamp}.md`);
  await writeFile(backupPath, existing, 'utf8');
  return backupPath;
}

function makeManagedBlock(skin, theme) {
  return `${BEGIN} ${skin} -->\n${theme.trimEnd()}\n${END}`;
}

function replaceManagedBlock(existing, block) {
  const withoutManaged = removeManagedBlock(existing).trimEnd();
  return withoutManaged ? `${withoutManaged}\n\n${block}\n` : `${block}\n`;
}

function removeManagedBlock(existing) {
  const pattern = new RegExp(`\\n?${escapeRegExp(BEGIN)}[^\\n]*-->[\\s\\S]*?${escapeRegExp(END)}\\n?`, 'g');
  return existing.replace(pattern, '\n').replace(/\n{3,}/g, '\n\n').trimEnd() + (existing ? '\n' : '');
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
