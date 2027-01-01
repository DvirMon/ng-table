import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { loadContent } from './content.loader.ts';
import type { ContentStore } from './content.types.ts';

export const GUIDE_ROOT = resolve(import.meta.dirname, '..', '..', 'table', 'guide');

export function tempDir(): string {
  return mkdtempSync(join(tmpdir(), 'ng-signal-table-mcp-'));
}

export function writeFiles(root: string, files: Record<string, string>): void {
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
}

export function docsFiles(version = '9.9.9'): Record<string, string> {
  return {
    'sorting.md':
      '---\nid: sorting\ntitle: Sorting\nsummary: Sort rows.\nkeywords: [sort]\nsymbols: [withSorting]\nexample: examples/sorting.example.ts\n---\n\n# Sorting\n',
    'examples/sorting.example.ts': 'export const sorting = true;\n',
    'api.json': JSON.stringify({ schemaVersion: 1, version, symbols: [] }),
  };
}

/** The repository's own guide, served as the bundled copy. */
export function guideContent(): ContentStore {
  const loaded = loadContent({ cwd: tempDir(), bundledRoots: [GUIDE_ROOT], log: () => undefined });
  if (!loaded.ok) throw new Error(loaded.error);
  return loaded.content;
}
