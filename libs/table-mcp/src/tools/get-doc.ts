import * as z from 'zod';
import { notFound, textResult } from '../render.ts';
import { closeMatches } from '../search.ts';
import { READ_ONLY, withContent } from './tool.shared.ts';
import type { RegisterTool } from './tool.types.ts';

export const registerGetDoc: RegisterTool = (server, loaded) => {
  server.registerTool(
    'get_doc',
    {
      title: 'Read one ng-signal-table guide page',
      description:
        'Return one guide page by id. Ids come from search_docs; "index" lists them all.',
      inputSchema: z.object({
        id: z.string().min(1).max(80).describe('Guide page id, for example "sorting".'),
      }),
      annotations: READ_ONLY,
    },
    async ({ id }) =>
      withContent(loaded, (content) => {
        const page = content.pages.get(id);
        if (!page) {
          return notFound(
            content,
            'guide page',
            id,
            closeMatches(id, content.pages.keys()),
            'get_doc({ "id": "getting-started" })',
          );
        }
        const example = page.example
          ? `\n\nComplete component: get_example("${page.example}")`
          : '';
        return textResult(content, page.body + example);
      }),
  );
};
