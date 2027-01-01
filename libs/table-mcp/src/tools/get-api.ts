import * as z from 'zod';
import { notFound, renderApi, textResult } from '../render.ts';
import { closeMatches, foreignNames, foreignNote } from '../search.ts';
import { READ_ONLY, withContent } from './tool.shared.ts';
import type { RegisterTool } from './tool.types.ts';

export const registerGetApi: RegisterTool = (server, loaded) => {
  server.registerTool(
    'get_api',
    {
      title: 'Look up one ng-signal-table symbol',
      description:
        'Return the import path, signature, documentation and related symbols of one exported function, type or directive.',
      inputSchema: z.object({
        symbol: z
          .string()
          .min(1)
          .max(120)
          .describe('Exported name, for example "createTable" or "NgpTableDirective".'),
      }),
      annotations: READ_ONLY,
    },
    async ({ symbol }) =>
      withContent(loaded, (content) => {
        const wanted = symbol.toLowerCase();
        // Exact spelling first: `filter` and `Filter…` names differ by case only.
        const sameName = [...content.symbols.values()].filter(
          (entry) => entry.name.toLowerCase() === wanted,
        );
        const found =
          content.symbols.get(symbol) ?? (sameName.length === 1 ? sameName[0] : undefined);
        if (!found) {
          const foreign = foreignNames(symbol);
          return notFound(
            content,
            'symbol',
            symbol,
            foreign.length
              ? foreign.flatMap((entry) => entry.symbols)
              : closeMatches(symbol, content.symbols.keys()),
            'get_api({ "symbol": "createTable" })',
            foreign.map(foreignNote),
          );
        }
        return textResult(content, renderApi(found), {
          narrow: 'Look up one of the related symbols instead.',
        });
      }),
  );
};
