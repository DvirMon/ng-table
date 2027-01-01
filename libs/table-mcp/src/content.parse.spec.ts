import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { parsePage } from './content.parse.ts';
import { GUIDE_ROOT } from './content.testing.ts';

describe('parsePage', () => {
  const pages = readdirSync(GUIDE_ROOT).filter((name) => name.endsWith('.md'));

  // Prettier wraps long lists over several lines, so a YAML parser is the reference.
  it.each(pages)('reads the same frontmatter as a YAML parser: %s', (name) => {
    const markdown = readFileSync(join(GUIDE_ROOT, name), 'utf8');
    const expected = parse(markdown.split(/^---\r?$/m)[1] ?? '');

    const { page, examplePath } = parsePage(markdown, name);

    expect({
      id: page.id,
      title: page.title,
      summary: page.summary,
      keywords: page.keywords,
      symbols: page.symbols,
      example: examplePath,
    }).toEqual({
      id: expected.id,
      title: expected.title,
      summary: expected.summary,
      keywords: expected.keywords ?? [],
      symbols: expected.symbols ?? [],
      example: expected.example ?? null,
    });
  });
});
