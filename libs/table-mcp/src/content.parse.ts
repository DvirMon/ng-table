import * as z from 'zod';
import type { ApiSymbol, DocPage } from './content.types.ts';

const member = z.looseObject({
  name: z.string(),
  type: z.string(),
  optional: z.boolean().optional(),
  required: z.boolean().optional(),
  doc: z.string().optional(),
});

const symbol = z.looseObject({
  name: z.string(),
  kind: z.string(),
  area: z.string(),
  importPath: z.string(),
  signature: z.string(),
  summary: z.string(),
  remarks: z.string().optional(),
  selector: z.string().optional(),
  exportAs: z.string().optional(),
  returns: z.string().optional(),
  params: z.array(member).optional(),
  inputs: z.array(member).optional(),
  outputs: z.array(member).optional(),
  members: z.array(member).optional(),
  examples: z.array(z.looseObject({ lang: z.string(), code: z.string() })).optional(),
  related: z.array(z.string()).optional(),
});

const catalog = z.looseObject({
  schemaVersion: z.literal(1),
  version: z.string(),
  symbols: z.array(symbol),
});

export function parseCatalog(json: string): { version: string; symbols: ApiSymbol[] } {
  return catalog.parse(JSON.parse(json));
}

export interface ParsedPage {
  page: Omit<DocPage, 'example'>;
  /** The frontmatter `example` value, still unresolved. */
  examplePath: string | null;
}

export function parsePage(markdown: string, fileName: string): ParsedPage {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(markdown.replace(/^\uFEFF/, ''));
  if (!match) throw new Error(`${fileName}: missing frontmatter`);

  // Prettier wraps long lists over several lines; put each one back on its key's line.
  const frontmatter = (match[1] ?? '')
    .replace(/:[ \t]*\r?\n[ \t]+/g, ': ')
    .replace(/\[[^\]]*\]/g, (list) => list.replace(/\s+/g, ' '));

  const fields = new Map<string, string>();
  for (const line of frontmatter.split(/\r?\n/)) {
    const colon = line.indexOf(':');
    if (colon > 0) fields.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }

  const required = (key: string): string => {
    const value = unquote(fields.get(key) ?? '');
    if (!value) throw new Error(`${fileName}: frontmatter is missing "${key}"`);
    return value;
  };
  const list = (key: string): string[] =>
    (fields.get(key) ?? '')
      .replace(/^\[|\]$/g, '')
      .split(',')
      .map((item) => unquote(item.trim()))
      .filter(Boolean);

  const body = markdown
    .replace(/^\uFEFF/, '')
    .slice(match[0].length)
    .trim();
  const example = unquote(fields.get('example') ?? '');

  return {
    page: {
      id: required('id'),
      title: required('title'),
      summary: required('summary'),
      keywords: list('keywords'),
      symbols: list('symbols'),
      headings: [...body.matchAll(/^#{1,4}\s+(.+)$/gm)].map((heading) => (heading[1] ?? '').trim()),
      body,
    },
    examplePath: example && example !== 'null' ? example : null,
  };
}

function unquote(value: string): string {
  return value.replace(/^(['"])(.*)\1$/, '$2');
}
