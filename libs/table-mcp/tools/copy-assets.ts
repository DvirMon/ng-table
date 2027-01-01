/**
 * Completes `dist/libs/table-mcp` after `tsc`: package files plus `libs/table/guide/`
 * as `content/`, the fallback used when `ng-signal-table` is not installed.
 */

import { cpSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const PACKAGE_ROOT = resolve(import.meta.dirname, '..');
const REPO_ROOT = resolve(PACKAGE_ROOT, '..', '..');
const OUT = join(REPO_ROOT, 'dist', 'libs', 'table-mcp');

rmSync(join(OUT, 'content'), { recursive: true, force: true });
cpSync(resolve(PACKAGE_ROOT, '..', 'table', 'guide'), join(OUT, 'content'), { recursive: true });

for (const file of ['package.json', 'README.md', 'LICENSE']) {
  cpSync(join(PACKAGE_ROOT, file), join(OUT, file));
}
