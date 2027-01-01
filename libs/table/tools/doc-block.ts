/**
 * Reads a JSDoc block from its raw text, for the catalog tools.
 *
 * The TypeScript tag parser treats every line starting with `@` as a new tag, which cuts a
 * template example off at its first `@for`.
 */

import type ts from 'typescript';

export interface DocTag {
  name: string;
  text: string;
  // Position of the tag inside the block, for line numbers.
  offset: number;
}

const TEMPLATE_BLOCKS =
  /^(for|if|else|switch|case|default|defer|placeholder|loading|error|empty|let)$/;

export function parseDocBlock(block: ts.JSDoc): { description: string; tags: DocTag[] } {
  const raw = block.getText();
  const description: string[] = [];
  const tags: { name: string; lines: string[]; offset: number }[] = [];
  let fenced = false;
  let offset = 0;

  for (const rawLine of raw.split('\n')) {
    const line = rawLine
      .replace(/\r$/, '')
      .replace(/^\s*\/\*\*/, '')
      .replace(/\*\/\s*$/, '')
      .replace(/^\s*\* ?/, '');
    const tag = fenced ? null : /^\s*@(\w+)\s?(.*)$/.exec(line);
    if (tag && !TEMPLATE_BLOCKS.test(tag[1])) {
      tags.push({ name: tag[1], lines: [tag[2]], offset });
      fenced = tag[2].trim().startsWith('```');
    } else {
      (tags.at(-1)?.lines ?? description).push(line);
      if (line.trim().startsWith('```')) {
        fenced = !fenced;
      }
    }
    offset += rawLine.length + 1;
  }

  return {
    description: description.join('\n').trim(),
    tags: tags.map(({ name, lines, offset }) => ({ name, text: lines.join('\n').trim(), offset })),
  };
}

// Separates an example's code from the Markdown fence around it, when it has one.
export function splitFence(text: string): { lang: string; code: string } {
  const fenced = /^```(\w*)\n([\s\S]*?)\n?```$/.exec(text.trim());
  if (fenced) {
    return { lang: fenced[1] || 'ts', code: fenced[2] };
  }
  const code = text.trim();
  return { lang: code.startsWith('<') ? 'html' : 'ts', code };
}
