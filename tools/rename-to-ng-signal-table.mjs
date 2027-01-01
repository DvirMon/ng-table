// Renames the package (@ngp/table -> ng-signal-table) and the code prefix (ngp -> ng).
// Usage: node tools/rename-to-ng-signal-table.mjs [package|prefix]   (no argument runs both)
// Works on tracked files only and is safe to run again. Regenerate generated files afterwards.
// A branch that only wants `prefix` should have run `package` first.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const SELF = 'tools/rename-to-ng-signal-table.mjs';
const EXCLUDED = [
  /(^|\/)archive\//,
  /(^|\/)docs\/discovery\//,
  /^apps\/site\/docs\/design-handoff\//,
  /^docs\/agent-support\/plan\.md$/,
  // Holds no name of ours.
  /(^|\/)package-lock\.json$/,
];

// A URL pinned to a commit points at the old paths for good.
const PINNED_URL =
  /https:\/\/(?:raw\.githubusercontent\.com|github\.com)\/[^\s)\]|<>"']*\/[0-9a-f]{7,40}\/[^\s)\]|<>"']*/g;

// Names of the package and of the MCP server. Both phases run them first, so the
// `ng-table` rule of the prefix phase never catches one.
const IDENTITY = [
  [/@ngp\/table-mcp/g, 'ng-signal-table-mcp'],
  [/ngp-table-mcp/g, 'ng-signal-table-mcp'],
  [/build-ngp-table/g, 'build-ng-signal-table'],
  [/(mcp__|mcp_servers\.|io\.github\.dvirmon\/|--scope project |ng add )ngp-table\b/g, '$1ng-signal-table'],
  [/(["'])ngp-table\1/g, '$1ng-signal-table$1'],
  [/\bngp-table(?=:(?:start|end)\b)/g, 'ng-signal-table'],
];

const PACKAGE = [
  ...IDENTITY,
  // The package is unscoped now, so "no package of the scope" means "neither of the two".
  [
    /existsSync\(join\(root, 'node_modules', '@ngp'\)\)/g,
    "['ng-signal-table', 'ng-signal-table-mcp'].some((name) => existsSync(join(root, 'node_modules', name)))",
  ],
  [/must not contain @ngp packages/g, 'must not contain ng-signal-table packages'],
  [/(["'])@ngp\1,(\s*)\1table\1/g, '$1ng-signal-table$1'],
  [/@ngp(\[\\\\\/\]\+)table/g, 'ng-signal-table'],
  [/@ngp%2[fF]table/g, 'ng-signal-table'],
  // Also the form written inside a regex literal, `@ngp\/table`.
  [/@ngp\\?\/table/g, 'ng-signal-table'],
  [/\bNGP Table\b/g, 'NG Signal Table'],
  [/\bNGP(?='s\b| directive\b| structural\b)/g, 'NG Signal Table'],
];

const PREFIX = [
  ...IDENTITY,
  [/ngpTable/g, 'ngTable'],
  [/NgpTable/g, 'NgTable'],
  [/NGP_TABLE/g, 'NG_TABLE'],
  [/ngp-table/g, 'ng-table'],
  // Lower-cased forms: Markdown anchors.
  [/ngptable/g, 'ngtable'],
  // Library-owned names without "table" in them. Listed one by one: every other
  // `ngp` name belongs to ng-primitives, and `ngpt` is the docs site's prefix.
  [/\bngp(?=(?:ColumnWidth|ColumnHeader|FocusNewRow|NullableTextField|NullableSelectField)\b)/g, 'ng'],
  [/\bngp-(?=(?:[a-z0-9]+-)*(?:host|toolbar)\b)/g, 'ng-'],
  [/\bngp-(?=flip-(?:bench|trace)-|commit-counter\b|eval\b|prefixed\b|t(?![a-z-]))/g, 'ng-'],
];

// Places where the bare prefix or scope class name stands for ours.
const PER_FILE = {
  package: {
    'libs/table-mcp/package.json': [[/^(\s*)"ngp"(?=,?\r?$)/gm, '$1"ng-signal-table"']],
    'libs/table-mcp/src/search.ts': [[/with table ngp'/g, "with table ng'"]],
  },
  prefix: {
    'libs/table/project.json': [[/"prefix": "ngp"/g, '"prefix": "ng"']],
    'libs/table/tools/check-readme.ts': [[/Ngp\\w\+/g, 'NgTable\\w+']],
    'libs/table/CONTEXT.md': [[/`ngp`/g, '`ng`']],
    'README.md': [[/`ngp\*`/g, '`ng*`']],
    'apps/site/src/app/design-system/search/search-overlay.utils.ts': [
      [/starts at `ngp`/g, 'starts at `ng`'],
    ],
  },
};

const PHASES = {
  package: { rules: PACKAGE, paths: [/build-ngp-table(?=\/)/, 'build-ng-signal-table'] },
  prefix: { rules: PREFIX, paths: [/ngp-table(?=[^/]*$)/, 'ng-table'] },
};

const requested = process.argv.slice(2);
const unknown = requested.filter((phase) => !(phase in PHASES));
if (unknown.length) {
  console.error(`unknown phase: ${unknown.join(', ')} (use: package, prefix)`);
  process.exit(1);
}
const phases = requested.length
  ? Object.keys(PHASES).filter((phase) => requested.includes(phase))
  : Object.keys(PHASES);

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
process.chdir(git('rev-parse', '--show-toplevel').trim());

const trackedFiles = () =>
  git('ls-files', '-z')
    .split('\0')
    .filter((file) => file && file !== SELF && !EXCLUDED.some((pattern) => pattern.test(file)))
    .filter((file) => existsSync(file));

function rewrite(text, rules) {
  const pinned = [];
  const masked = text.replace(PINNED_URL, (url) => `\u0001${pinned.push(url) - 1}\u0001`);
  const renamed = rules.reduce((result, [from, to]) => result.replace(from, to), masked);
  // eslint-disable-next-line no-control-regex
  return renamed.replace(/\u0001(\d+)\u0001/g, (_, index) => pinned[Number(index)]);
}

for (const phase of phases) {
  const { rules, paths } = PHASES[phase];
  let edited = 0;
  let moved = 0;

  for (const file of trackedFiles()) {
    const buffer = readFileSync(file);
    if (buffer.includes(0)) continue;
    const before = buffer.toString('utf8');
    const after = rewrite(before, [...rules, ...(PER_FILE[phase][file] ?? [])]);
    if (after === before) continue;
    writeFileSync(file, after);
    edited++;
  }

  for (const file of trackedFiles()) {
    const target = file.replace(...paths);
    if (target === file) continue;
    mkdirSync(dirname(target), { recursive: true });
    git('mv', file, target);
    moved++;
  }

  console.log(`${phase}: ${edited} files edited, ${moved} files renamed`);
}
