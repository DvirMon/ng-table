import * as z from 'zod';
import { textResult } from '../render.ts';
import { foreignNote, search, SEARCH_KINDS, type SearchKind } from '../search.ts';
import { READ_ONLY, withContent } from './tool.shared.ts';
import type { RegisterTool } from './tool.types.ts';

const FETCH_TOOL: Record<SearchKind, string> = {
  doc: 'get_doc',
  example: 'get_example',
  api: 'get_api',
};

export const registerSearchDocs: RegisterTool = (server, loaded) => {
  server.registerTool(
    'search_docs',
    {
      title: 'Search ng-signal-table docs',
      description:
        'Search the ng-signal-table guide pages, complete examples and API symbols. Call this before writing table code. ' +
        'Also accepts TanStack Table or AG Grid names and points to the equivalent here. ' +
        'Returns one line per hit with the call that fetches it.',
      inputSchema: z.object({
        query: z
          .string()
          .min(1)
          .max(200)
          .describe('Task or symbol, for example "sort by header click" or "withSelection".'),
        kind: z.enum(SEARCH_KINDS).optional().describe('Restrict to one kind of result.'),
        limit: z.number().int().min(1).max(20).optional().describe('Maximum hits, default 8.'),
      }),
      annotations: READ_ONLY,
    },
    async ({ query, kind, limit }) =>
      withContent(loaded, (content) => {
        const { hits, foreign } = search(content, query, kind, limit ?? 8);
        const notes = foreign.map(foreignNote);
        const lines = hits.map(
          (hit) =>
            `- ${FETCH_TOOL[hit.kind]}("${hit.id}"): ${hit.summary.replace(/\s+/g, ' ').slice(0, 160)}`,
        );
        const body = lines.length
          ? lines.join('\n')
          : `No match for "${query}". Try a feature name such as "sorting", or get_doc("index").`;
        return textResult(content, [...notes, body].join('\n'), {
          narrow: 'Pass a smaller limit or a kind.',
        });
      }),
  );
};
