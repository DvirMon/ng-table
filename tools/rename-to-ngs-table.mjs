// Renames the package (@ngp/table -> ngs-table) and the code prefix (ngp -> ngs).
// For a branch that still has the `ngp` names. Usage: node tools/rename-to-ngs-table.mjs
// Works on tracked files only and is safe to run again. Regenerate generated files afterwards.
// Names on the short-lived `ng` prefix are not converted. Afterwards, search for `ngp`: a new
// library name without "table" in it has to be added to RULES.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const SELF = 'tools/rename-to-ngs-table.mjs';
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

const RULES = [
  // The package is unscoped now, so "no package of the scope" means "neither of the two".
  [
    /existsSync\(join\(root, 'node_modules', '@ngp'\)\)/g,
    "['ngs-table', 'ngs-table-mcp'].some((name) => existsSync(join(root, 'node_modules', name)))",
  ],
  [/must not contain @ngp packages/g, 'must not contain ngs-table packages'],
  [/(["'])@ngp\1,(\s*)\1table\1/g, '$1ngs-table$1'],
  [/@ngp(\[\\\\\/\]\+)table/g, 'ngs-table'],
  [/@ngp%2[fF]table/g, 'ngs-table'],
  // Also the form written inside a regex literal, `@ngp\/table`.
  [/@ngp\\?\/table/g, 'ngs-table'],
  [/\bNGP Table\b/g, 'NGS Table'],
  [/\bNGP(?='s\b| directive\b| structural\b| owns\b| owning\b)/g, 'NGS Table'],
  [/ngpTable/g, 'ngsTable'],
  [/NgpTable/g, 'NgsTable'],
  [/NGP_TABLE/g, 'NGS_TABLE'],
  [/ngp-table/g, 'ngs-table'],
  // Lower-cased forms: Markdown anchors.
  [/ngptable/g, 'ngstable'],
  // Library-owned names without "table" in them. Listed one by one: every other
  // `ngp` name belongs to ng-primitives, and `ngpt` is the docs site's prefix.
  [/\bngp(?=(?:ColumnWidth|ColumnHeader|FocusNewRow|NullableTextField|NullableSelectField)\b)/g, 'ngs'],
  [/\bngp-(?=(?:[a-z0-9]+-)*(?:host|toolbar)\b)/g, 'ngs-'],
  [/\bngp-(?=flip-(?:bench|trace)-|commit-counter\b|eval\b|prefixed\b|t(?![a-z-]))/g, 'ngs-'],
];

// Places where the bare prefix or scope name stands for ours.
const PER_FILE = {
  'libs/table-mcp/package.json': [[/^(\s*)"ngp"(?=,?\r?$)/gm, '$1"ngs"']],
  'libs/table-mcp/src/search.ts': [[/with table ngp'/g, "with table ngs'"]],
  'libs/table/project.json': [[/"prefix": "ngp"/g, '"prefix": "ngs"']],
  'libs/table/tools/check-readme.ts': [[/Ngp\\w\+/g, 'NgsTable\\w+']],
  'libs/table/CONTEXT.md': [[/`ngp`/g, '`ngs`']],
  'README.md': [[/`ngp\*`/g, '`ngs*`']],
  'apps/site/src/app/design-system/search/search-overlay.utils.ts': [
    [/starts at `ngp`/g, 'starts at `ngs`'],
  ],
};

const RENAMED_PATH = [/ngp-table/g, 'ngs-table'];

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

let edited = 0;
let moved = 0;

for (const file of trackedFiles()) {
  const buffer = readFileSync(file);
  if (buffer.includes(0)) continue;
  const before = buffer.toString('utf8');
  const after = rewrite(before, [...RULES, ...(PER_FILE[file] ?? [])]);
  if (after === before) continue;
  writeFileSync(file, after);
  edited++;
}

for (const file of trackedFiles()) {
  const target = file.replace(...RENAMED_PATH);
  if (target === file) continue;
  mkdirSync(dirname(target), { recursive: true });
  git('mv', file, target);
  moved++;
}

console.log(`${edited} files edited, ${moved} files renamed`);
