#!/usr/bin/env node
/**
 * Cross-platform installer for Taste Skill 2.6 for Antigravity.
 *
 * Installs the native Antigravity plugin (design-taste-frontend +
 * taste-copywriting, rules, logo, docs, and MIT attribution) into:
 *   ~/.gemini/config/plugins/taste-skill-antigravity
 */
import { access, cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PLUGIN_DIR_NAME = 'taste-skill-antigravity';
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');

const ITEMS_TO_COPY = [
  'plugin.json',
  'README.md',
  'CREDITS.md',
  'LICENSE',
  'NOTICE',
  'assets',
  'rules',
  'skills',
  'docs',
];

/**
 * Parse supported CLI arguments into an options object.
 * @param {string[]} argv Raw process arguments.
 * @returns {{ target: string, dryRun: boolean, force: boolean }}
 */
export function parseArgs(argv) {
  let target = path.join(homedir(), '.gemini', 'config', 'plugins', PLUGIN_DIR_NAME);
  let dryRun = false;
  let force = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--workspace') {
      target = path.join(process.cwd(), '.agents', 'plugins', PLUGIN_DIR_NAME);
    } else if (arg === '--target' && argv[i + 1]) {
      target = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--force') {
      force = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node scripts/install.mjs [--workspace] [--target <dir>] [--force] [--dry-run]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { target, dryRun, force };
}

/**
 * Check whether a path exists.
 * @param {string} targetPath Path to check.
 * @returns {Promise<boolean>}
 */
async function exists(targetPath) {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Execute plugin installation.
 * @returns {Promise<void>}
 */
async function main() {
  const options = parseArgs(process.argv.slice(2));
  console.log('\nTaste Skill 2.6 for Antigravity Installer');
  console.log('Upstream credits: leonxlnx — https://github.com/Leonxlnx/taste-skill (MIT)\n');
  console.log(`Source:      ${REPO_ROOT}`);
  console.log(`Destination: ${options.target}`);

  const targetExists = await exists(options.target);
  if (targetExists && !options.force) {
    const entries = await readdir(options.target);
    if (entries.length > 0 && !options.dryRun) {
      throw new Error(
        `Destination already exists and is not empty: ${options.target}\n` +
        'Re-run with --force to replace it.'
      );
    }
  }

  if (options.dryRun) {
    console.log('\n[dry-run] Would copy:', ITEMS_TO_COPY.join(', '));
    return;
  }

  if (targetExists && options.force) {
    await rm(options.target, { recursive: true, force: true });
  }
  await mkdir(options.target, { recursive: true });

  for (const item of ITEMS_TO_COPY) {
    const src = path.join(REPO_ROOT, item);
    if (!(await exists(src))) {
      throw new Error(`Missing expected package item: ${src}`);
    }
    const dst = path.join(options.target, item);
    const info = await stat(src);
    await cp(src, dst, { recursive: info.isDirectory(), force: true });
  }

  console.log(`\nInstalled design-taste-frontend and taste-copywriting to: ${options.target}`);
  console.log('\nDone! Both skills are discovered automatically on the next Antigravity turn.');
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main().catch((error) => {
    console.error(`\nError: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  });
}
