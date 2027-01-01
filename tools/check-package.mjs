#!/usr/bin/env node
// Checks a built ng-signal-table folder before it is published.
// Usage: node tools/check-package.mjs [dir]   (default: dist/libs/table)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const MIN_README_LINES = 60;
const root = path.resolve(process.argv[2] ?? 'dist/libs/table');
const errors = [];
const fail = (message) => errors.push(message);

if (!existsSync(path.join(root, 'package.json'))) {
  console.error(`check-package: no package.json in ${root}. Build the library first.`);
  process.exit(1);
}

const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) =>
    path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'),
  );
const read = (file) => readFileSync(path.join(root, file), 'utf8');

let manifest;
try {
  manifest = JSON.parse(read('package.json'));
} catch (error) {
  console.error(`check-package: package.json is not valid JSON: ${error.message}`);
  process.exit(1);
}

// Manifest fields
const required = [
  'name',
  'version',
  'description',
  'license',
  'keywords',
  'repository.url',
  'repository.directory',
  'bugs.url',
  'publishConfig.access',
  'sideEffects',
  'peerDependencies.@angular/core',
  'peerDependencies.@angular/forms',
  'peerDependencies.rxjs',
  'exports',
];
for (const field of required) {
  const value = field.split('.').reduce((node, key) => node?.[key], manifest);
  if (value === undefined || value === '') fail(`manifest: missing "${field}"`);
}
if (manifest.private) fail('manifest: "private" is set, npm will refuse to publish');
if (manifest.scripts?.prepublishOnly) {
  fail('manifest: has "prepublishOnly"; the library was not built in partial compilation mode');
}

// Exports
function targets(value) {
  if (typeof value === 'string') return [value];
  return Object.values(value ?? {}).flatMap(targets);
}
for (const key of ['.', './forms', './row-animation.css']) {
  if (!manifest.exports?.[key]) fail(`exports: missing "${key}"`);
}
for (const [key, value] of Object.entries(manifest.exports ?? {})) {
  for (const target of targets(value)) {
    const file = path.join(root, target);
    if (!existsSync(file) || !statSync(file).isFile()) {
      fail(`exports "${key}": target "${target}" does not exist`);
    } else if (/(?<!\.d)\.m?ts$/.test(target)) {
      fail(`exports "${key}": target "${target}" is TypeScript source, not build output`);
    }
  }
}

// Imports in published code and types
const ownEntries = new Set(
  Object.keys(manifest.exports ?? {}).map((key) => `${manifest.name}${key.slice(1)}`),
);
const specifierPatterns = [
  // `=` is excluded so `export const a = 'x'` is not read as an import.
  /^[ \t]*(?:import|export)\b[^'";=]*?['"]([^'"\n]+)['"]/gm,
  /^[ \t]*\}[ \t]*from[ \t]*['"]([^'"\n]+)['"]/gm,
  /^(?![ \t]*(?:\*|\/\/)).*?\bimport\(\s*['"]([^'"\n]+)['"]\s*\)/gm,
  /^\/\/\/[ \t]*<reference[ \t]+path=['"]([^'"\n]+)['"]/gm,
];
const isAlias = (spec) =>
  /^(?:~|@\/|#|libs\/|apps\/|src\/|tools\/|dist\/)/.test(spec) ||
  ((spec === manifest.name || spec.startsWith(`${manifest.name}/`)) && !ownEntries.has(spec));
const devOnly = /^(?:msw|vitest|storybook|@storybook\/|@nx\/)/;

for (const file of files.filter((name) => /\.(?:mjs|d\.ts|d\.mts)$/.test(name))) {
  const source = read(file);
  const specifiers = new Set(
    specifierPatterns.flatMap((pattern) => [...source.matchAll(pattern)].map((match) => match[1])),
  );
  for (const spec of specifiers) {
    if (spec.startsWith('.')) {
      const resolved = path.posix.join(path.posix.dirname(file), spec);
      if (resolved === '..' || resolved.startsWith('../')) {
        fail(`${file}: relative import "${spec}" leaves the package`);
      }
    } else if (path.isAbsolute(spec)) {
      fail(`${file}: absolute import "${spec}"`);
    } else if (isAlias(spec)) {
      fail(`${file}: path alias "${spec}" cannot be resolved by a consumer`);
    } else if (devOnly.test(spec)) {
      fail(`${file}: imports dev-only package "${spec}"`);
    }
  }
}

// Leaked dev files
const leaked =
  /(?:^|\/)(?:stories|fixtures|__mocks__|__screenshots__)\/|\.(?:spec|test|stories|mock|testing)\.|(?:^|\/)(?:mock\.(?:d\.)?m?ts|mockServiceWorker\.js)$/;
for (const file of files.filter((name) => leaked.test(name))) {
  fail(`${file}: story, spec or mock file must not be published`);
}

// Package files
for (const name of ['LICENSE', 'README.md', 'CHANGELOG.md']) {
  if (!files.includes(name)) fail(`missing ${name}`);
}
if (files.includes('README.md')) {
  const lines = read('README.md').trimEnd().split('\n').length;
  if (lines < MIN_README_LINES) {
    fail(`README.md has ${lines} lines; at least ${MIN_README_LINES} expected`);
  }
}
if (!files.some((file) => file.startsWith('docs/'))) fail('missing docs/ (no files in it)');

if (errors.length) {
  console.error(`check-package: ${errors.length} problem(s) in ${root}`);
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}
console.log(`check-package: ok (${files.length} files in ${root})`);
