// Imported by both the Angular app and `apps/site/tools/generate-content.mts` (run by Node with
// type stripping), so this file must stay dependency-free: no imports, no Angular, no DOM.

/** Folder under `public/` that holds one generated Markdown body file per page. */
export const PAGE_BODY_DIR = 'content';

/**
 * Where a page's Markdown body (frontmatter stripped) is served: `/features/row-editing` →
 * `/content/features/row-editing.md`. The generator writes the file at this path under `public/`
 * and the Doc Article page fetches it, so both must call this function.
 */
export function toPageBodyUrl(slug: string): string {
  return `/${PAGE_BODY_DIR}${slug}.md`;
}

/**
 * Where a demo's source files are served as JSON, `[{ name, code }]`: `row-editing/live-table` →
 * `/content/demos/row-editing/live-table.json`. Written by the generator from
 * `src/app/demos/<id>/`, fetched by the demo block; both call this function.
 */
export function toDemoSourceUrl(demo: string): string {
  return `/${PAGE_BODY_DIR}/demos/${demo}.json`;
}
