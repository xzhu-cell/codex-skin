#!/usr/bin/env node
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySkin, defaultCodexHome, listSkins, removeSkin, showSkin } from '../src/skin-manager.mjs';

const HELP = `codex-skin

Usage:
  codex-skin list
  codex-skin show <skin>
  codex-skin apply <skin>
  codex-skin remove
  codex-skin path

Options:
  --codex-home <path>   Use another Codex home folder
  --themes-dir <path>   Use another themes folder

Examples:
  codex-skin list
  codex-skin apply focus
  codex-skin remove
`;

export async function main(argv = process.argv.slice(2), io = console) {
  const { command, args, options } = parseArgs(argv);

  if (!command || command === 'help' || command === '--help' || command === '-h') {
    io.log(HELP.trimEnd());
    return 0;
  }

  if (command === 'path') {
    io.log(join(options.codexHome || defaultCodexHome(), 'AGENTS.md'));
    return 0;
  }

  if (command === 'list') {
    const skins = await listSkins({ themesDir: options.themesDir });
    io.log(skins.join('\n'));
    return 0;
  }

  if (command === 'show') {
    io.log((await showSkin({ themesDir: options.themesDir, skin: args[0] })).trimEnd());
    return 0;
  }

  if (command === 'apply') {
    const result = await applySkin({
      codexHome: options.codexHome,
      themesDir: options.themesDir,
      skin: args[0]
    });
    io.log(`Applied ${result.skin} to ${result.agentsPath}`);
    if (result.backupPath) {
      io.log(`Backup: ${result.backupPath}`);
    }
    return 0;
  }

  if (command === 'remove') {
    const result = await removeSkin({ codexHome: options.codexHome });
    io.log(`Removed codex-skin block from ${result.agentsPath}`);
    if (result.backupPath) {
      io.log(`Backup: ${result.backupPath}`);
    }
    return 0;
  }

  throw new Error(`Unknown command: ${command}`);
}

function parseArgs(argv) {
  const positionals = [];
  const options = {};

  for (let i = 0; i < argv.length; i += 1) {
    const value = argv[i];
    if (value === '--codex-home') {
      options.codexHome = argv[++i];
    } else if (value === '--themes-dir') {
      options.themesDir = argv[++i];
    } else {
      positionals.push(value);
    }
  }

  return {
    command: positionals[0],
    args: positionals.slice(1),
    options
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then((code) => {
    process.exitCode = code;
  }).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
