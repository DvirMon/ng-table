export interface DocPage {
  id: string;
  title: string;
  summary: string;
  keywords: string[];
  symbols: string[];
  headings: string[];
  /** Markdown without the frontmatter. */
  body: string;
  /** Topic of the page's example, when it has one. */
  example: string | null;
}

export interface ExampleFile {
  /** File name without `.example.ts`. */
  topic: string;
  fileName: string;
  code: string;
}

export interface ApiMember {
  name: string;
  type: string;
  optional?: boolean;
  required?: boolean;
  doc?: string;
}

export interface ApiSymbol {
  name: string;
  kind: string;
  area: string;
  importPath: string;
  signature: string;
  summary: string;
  remarks?: string;
  selector?: string;
  exportAs?: string;
  returns?: string;
  params?: ApiMember[];
  inputs?: ApiMember[];
  outputs?: ApiMember[];
  members?: ApiMember[];
  examples?: { lang: string; code: string }[];
  related?: string[];
}

export type ContentSource = 'installed' | 'bundled';

export interface ContentStore {
  version: string;
  source: ContentSource;
  /** Why the installed package was not used, when the bundled copy is served. */
  fallbackReason?: string;
  pages: ReadonlyMap<string, DocPage>;
  examples: ReadonlyMap<string, ExampleFile>;
  symbols: ReadonlyMap<string, ApiSymbol>;
}

export type ContentResult = { ok: true; content: ContentStore } | { ok: false; error: string };
