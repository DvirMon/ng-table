/**
 * The site's one Markdown configuration: `marked` plus the `:::note|tip|warning` callout block and
 * the `::demo <feature>/<recipe>` leaf block.
 * The content generator lexes pages with it; the page renderer (plan step B) must render with
 * the same instance, so both see the same headings in the same order.
 */

import { Marked, type TokenizerExtension, type Tokens } from 'marked';

export type CalloutVariant = 'note' | 'tip' | 'warning';

/** A `:::variant` … `:::` block. Its body is lexed as ordinary block Markdown. */
export interface CalloutToken extends Tokens.Generic {
  type: 'callout';
  raw: string;
  variant: CalloutVariant;
  tokens: Tokens.Generic[];
}

const CALLOUT_PATTERN = /^:::(note|tip|warning)[ \t]*\n([\s\S]*?)\n:::[ \t]*(?:\n+|$)/;

function isCalloutVariant(value: string): value is CalloutVariant {
  return value === 'note' || value === 'tip' || value === 'warning';
}

const callout: TokenizerExtension = {
  name: 'callout',
  level: 'block',
  start: (src) => src.match(/^:::/m)?.index,
  tokenizer(src) {
    const match = CALLOUT_PATTERN.exec(src);
    if (!match || !isCalloutVariant(match[1])) {
      return undefined;
    }
    const token: CalloutToken = {
      type: 'callout',
      raw: match[0],
      variant: match[1],
      tokens: [],
    };
    this.lexer.blockTokens(match[2], token.tokens);
    return token;
  },
  childTokens: ['tokens'],
};

/** A `::demo <feature>/<recipe>` line: a live demo from `src/app/demos/<feature>/<recipe>/`. */
export interface DemoToken extends Tokens.Generic {
  type: 'demo';
  raw: string;
  demo: string;
}

const DEMO_PATTERN =
  /^::demo[ \t]+([a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*)[ \t]*(?:\n+|$)/;

const demo: TokenizerExtension = {
  name: 'demo',
  level: 'block',
  start: (src) => src.match(/^::demo/m)?.index,
  tokenizer(src) {
    const match = DEMO_PATTERN.exec(src);
    if (!match) {
      return undefined;
    }
    const token: DemoToken = { type: 'demo', raw: match[0], demo: match[1] };
    return token;
  },
};

export function createMarkdown(): Marked {
  return new Marked({ gfm: true, extensions: [callout, demo] });
}
