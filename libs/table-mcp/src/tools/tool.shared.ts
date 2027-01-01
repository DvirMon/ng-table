import type { CallToolResult } from '@modelcontextprotocol/server';
import type { ContentResult, ContentStore } from '../content.types.ts';

export const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;

export function withContent(
  loaded: ContentResult,
  run: (content: ContentStore) => CallToolResult,
): CallToolResult {
  if (loaded.ok) return run(loaded.content);
  return {
    content: [{ type: 'text', text: `${loaded.error} Reinstall ng-signal-table-mcp.` }],
    isError: true,
  };
}
