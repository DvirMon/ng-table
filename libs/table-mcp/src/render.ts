import type { CallToolResult } from '@modelcontextprotocol/server';
import type { ApiMember, ApiSymbol, ContentStore } from './content.types.ts';

/** Roughly 6,000 tokens, well under the 10,000-token client warning. */
export const MAX_RESULT_CHARS = 24_000;

export function versionLine(content: ContentStore): string {
  const origin =
    content.source === 'installed'
      ? 'from the installed package'
      : `from the bundled copy (${content.fallbackReason ?? 'installed docs not used'})`;
  return `ng-signal-table ${content.version} docs, ${origin}.`;
}

export function textResult(
  content: ContentStore,
  body: string,
  options: { isError?: boolean; narrow?: string } = {},
): CallToolResult {
  let text = `${versionLine(content)}\n\n${body}`;
  if (text.length > MAX_RESULT_CHARS) {
    const note = `\n\n[Truncated. ${options.narrow ?? 'Use search_docs with a narrower query.'}]`;
    text = text.slice(0, MAX_RESULT_CHARS - note.length) + note;
  }
  return { content: [{ type: 'text', text }], ...(options.isError && { isError: true }) };
}

export function notFound(
  content: ContentStore,
  what: string,
  value: string,
  matches: string[],
  validCall: string,
  notes: string[] = [],
): CallToolResult {
  const close = matches.length ? `Close matches: ${matches.join(', ')}.\n` : '';
  return textResult(
    content,
    [`Unknown ${what} "${value}".`, ...notes, `${close}Valid call: ${validCall}`].join('\n'),
    {
      isError: true,
    },
  );
}

export function fence(code: string, lang = 'ts'): string {
  return `\`\`\`${lang}\n${code.trim()}\n\`\`\``;
}

export function renderApi(symbol: ApiSymbol): string {
  const members = (title: string, list: ApiMember[] | undefined): string | undefined =>
    list?.length
      ? `## ${title}\n${list
          .map((item) => {
            const optional = item.optional || item.required === false ? '?' : '';
            const doc = item.doc ? ` - ${item.doc.replace(/\s+/g, ' ')}` : '';
            return `- \`${item.name}${optional}: ${item.type.replace(/\s+/g, ' ')}\`${doc}`;
          })
          .join('\n')}`
      : undefined;

  // An example that is only a fence marker carries nothing.
  const examples = (symbol.examples ?? []).filter(({ code }) => code.replace(/```\w*/g, '').trim());

  return [
    `# ${symbol.name} (${symbol.kind})`,
    `Import: \`import { ${symbol.name} } from '${symbol.importPath}';\``,
    symbol.selector && `Selector: \`${symbol.selector}\``,
    symbol.exportAs && `Export as: \`${symbol.exportAs}\``,
    symbol.summary,
    symbol.remarks,
    fence(symbol.signature),
    members('Parameters', symbol.params),
    symbol.returns && `## Returns\n${symbol.returns}`,
    members('Inputs', symbol.inputs),
    members('Outputs', symbol.outputs),
    members('Members', symbol.members),
    examples.length > 0 &&
      `## Examples\n${examples
        .map(({ code, lang }) => (code.includes('```') ? code : fence(code, lang)))
        .join('\n\n')}`,
    symbol.related?.length && `Related: ${symbol.related.join(', ')}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}
