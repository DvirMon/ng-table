import * as z from 'zod';
import type { ContentStore, ExampleFile } from '../content.types.ts';
import { fence, notFound, textResult } from '../render.ts';
import { closeMatches } from '../search.ts';
import { READ_ONLY, withContent } from './tool.shared.ts';
import type { RegisterTool } from './tool.types.ts';

/** A topic is an example name, a guide page id, or a symbol a page covers. */
function findExample(content: ContentStore, topic: string): ExampleFile | undefined {
  const name = content.pages.get(topic)?.example ?? topic;
  const direct = content.examples.get(name);
  if (direct) return direct;

  const wanted = topic.toLowerCase();
  const page = [...content.pages.values()].find(
    (candidate) =>
      candidate.example && candidate.symbols.some((symbol) => symbol.toLowerCase() === wanted),
  );
  return page?.example ? content.examples.get(page.example) : undefined;
}

export const registerGetExample: RegisterTool = (server, loaded) => {
  server.registerTool(
    'get_example',
    {
      title: 'Get a complete ng-signal-table component',
      description:
        'Return one complete, type-checked Angular component. Start from it instead of writing table code from memory.',
      inputSchema: z.object({
        topic: z
          .string()
          .min(1)
          .max(80)
          .describe('Example name, guide page id or symbol, for example "sorting".'),
      }),
      annotations: READ_ONLY,
    },
    async ({ topic }) =>
      withContent(loaded, (content) => {
        const example = findExample(content, topic);
        if (!example) {
          return notFound(
            content,
            'example topic',
            topic,
            closeMatches(topic, content.examples.keys()),
            'get_example({ "topic": "minimal-table" })',
          );
        }
        return textResult(content, `${example.fileName}\n\n${fence(example.code)}`);
      }),
  );
};
