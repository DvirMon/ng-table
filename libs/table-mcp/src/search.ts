import type { ContentStore } from './content.types.ts';
import { FOREIGN_NAMES, type ForeignName, MISTAKES_PAGE } from './search.aliases.ts';

export const SEARCH_KINDS = ['doc', 'example', 'api'] as const;
export type SearchKind = (typeof SEARCH_KINDS)[number];

export interface SearchHit {
  kind: SearchKind;
  id: string;
  summary: string;
  score: number;
}

export interface SearchOutcome {
  hits: SearchHit[];
  /** Names from other libraries found in the query. */
  foreign: ForeignName[];
}

interface Field {
  text: string;
  weight: number;
}

// "table" and "with" match nearly every entry, so they say nothing about intent.
const STOP_WORDS = new Set(
  'a an and are be can do does for from how i in is it my of on or the to use using what with table ng'.split(
    ' ',
  ),
);

// Our own name says nothing about intent, but "signal" alone does ("signal forms").
const PACKAGE_NAME = /\bng-signal-table(?:-mcp)?\b/gi;

const EXACT_SYMBOL = 1000;
const PAGE_OF_SYMBOL = 500;
const FOREIGN_PAGE = 2000;
const FOREIGN_SYMBOL = 800;

export function search(
  content: ContentStore,
  query: string,
  kind: SearchKind | undefined,
  limit: number,
): SearchOutcome {
  const raw: string[] = query.toLowerCase().match(/[a-z0-9_]+/g) ?? [];
  const terms = tokenize(query);
  const foreign = foreignNames(query);
  const replacements = new Set(foreign.flatMap((entry) => entry.symbols));
  const named = new Set(raw);
  const isNamed = (symbol: string): boolean => named.has(symbol.toLowerCase());

  const hits: SearchHit[] = [];
  const add = (hit: SearchHit): void => {
    if (hit.score > 0) hits.push(hit);
  };

  for (const symbol of content.symbols.values()) {
    let score = rank(terms, [
      { text: symbol.name, weight: 6 },
      { text: symbol.summary, weight: 2 },
    ]);
    if (isNamed(symbol.name)) score += EXACT_SYMBOL;
    if (replacements.has(symbol.name)) score += FOREIGN_SYMBOL;
    add({ kind: 'api', id: symbol.name, summary: symbol.summary, score });
  }

  for (const page of content.pages.values()) {
    let score = rank(terms, [
      { text: `${page.id} ${page.title}`, weight: 10 },
      { text: page.keywords.join(' '), weight: 8 },
      { text: page.symbols.join(' '), weight: 6 },
      { text: page.headings.join(' '), weight: 4 },
      { text: page.summary, weight: 3 },
    ]);
    if (page.symbols.some(isNamed)) score += PAGE_OF_SYMBOL;
    const docScore = foreign.length && page.id === MISTAKES_PAGE ? score + FOREIGN_PAGE : score;
    add({ kind: 'doc', id: page.id, summary: page.summary, score: docScore });
    if (page.example) {
      add({
        kind: 'example',
        id: page.example,
        summary: `Complete component: ${page.title}`,
        // Just under its page, so the explanation is read first.
        score: score - 1,
      });
    }
  }

  return {
    foreign,
    hits: hits
      .filter((hit) => !kind || hit.kind === kind)
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
      .slice(0, limit),
  };
}

/** Names in `text` that belong to another library, or to nothing in this one. */
export function foreignNames(text: string): ForeignName[] {
  const words: string[] = text.toLowerCase().match(/[a-z0-9_]+/g) ?? [];
  return FOREIGN_NAMES.filter((entry) => words.includes(entry.name.toLowerCase()));
}

export const foreignNote = ({ name, use }: ForeignName): string =>
  `${name} is not part of ng-signal-table: ${use}.`;

/** Up to `max` candidates that look like `input`. */
export function closeMatches(input: string, candidates: Iterable<string>, max = 5): string[] {
  const wanted = input.toLowerCase();
  return [...candidates]
    .map((candidate) => {
      const name = candidate.toLowerCase();
      const contained = wanted.length > 2 && (name.includes(wanted) || wanted.includes(name));
      const distance = editDistance(wanted, name);
      return { candidate, score: contained ? distance / 10 : distance };
    })
    .filter(({ score }) => score <= Math.max(2, wanted.length / 2))
    .sort((a, b) => a.score - b.score || a.candidate.localeCompare(b.candidate))
    .slice(0, max)
    .map(({ candidate }) => candidate);
}

/** Lowercase words, camelCase split, light stemming, stop words dropped. */
function tokenize(text: string): string[] {
  const words = text
    .replace(PACKAGE_NAME, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .match(/[a-z0-9]+/g);
  return [...new Set((words ?? []).filter((word) => !STOP_WORDS.has(word)).map(stem))];
}

function stem(word: string): string {
  if (word.length > 5 && word.endsWith('ing')) return word.slice(0, -3);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function rank(terms: string[], fields: Field[]): number {
  let score = 0;
  for (const { text, weight } of fields) {
    const words = tokenize(text);
    for (const term of terms) {
      if (words.includes(term)) score += weight;
      else if (term.length > 2 && words.some((word) => word.startsWith(term))) score += weight / 2;
    }
  }
  return score;
}

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const substitution = (previous[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1);
      current[j] = Math.min(substitution, (previous[j] ?? 0) + 1, (current[j - 1] ?? 0) + 1);
    }
    previous = current;
  }
  return previous[b.length] ?? 0;
}
