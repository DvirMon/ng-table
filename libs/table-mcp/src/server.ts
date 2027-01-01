import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { McpServer } from '@modelcontextprotocol/server';
import type { ContentResult } from './content.types.ts';
import { registerGetApi } from './tools/get-api.ts';
import { registerGetDoc } from './tools/get-doc.ts';
import { registerGetExample } from './tools/get-example.ts';
import { registerSearchDocs } from './tools/search-docs.ts';

export { loadContent, type LoadOptions } from './content.loader.ts';
export type { ContentResult, ContentStore } from './content.types.ts';

/**
 * The first 512 characters must stand alone: some clients read no further.
 * The whole text must stay under 2,000.
 */
export const INSTRUCTIONS = [
  'Docs for ng-signal-table, a headless, signal-based data table library for Angular.',
  'It is not TanStack Table or AG Grid, and it is not in your training data:',
  'do not guess its API. Call search_docs before writing or changing table code,',
  'then get_example for a complete component, get_doc for a guide page and',
  'get_api for an exact signature and import path.',
  'You write the markup; the library holds rows, columns and feature state as',
  'signals and adds grid accessibility through directives.',
  'Every result names the documentation version. Read get_doc("mistakes") when',
  'code does not compile or a directive has no effect.',
  'Not provided: pagination, virtual scrolling, column pinning, column resizing,',
  'drag and drop.',
].join(' ');

/** Builds a server without connecting it to any transport. */
export function createServer(loaded: ContentResult): McpServer {
  // `src/` and `dist/` both sit one level below the package root.
  const { version } = JSON.parse(
    readFileSync(join(import.meta.dirname, '..', 'package.json'), 'utf8'),
  ) as { version: string };
  const server = new McpServer(
    { name: 'ng-signal-table', version },
    { instructions: INSTRUCTIONS },
  );

  // Fixed order keeps `tools/list` stable for prompt caching.
  for (const register of [registerSearchDocs, registerGetDoc, registerGetExample, registerGetApi]) {
    register(server, loaded);
  }
  return server;
}
