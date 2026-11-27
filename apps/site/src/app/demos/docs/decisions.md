# Demos: decisions

- **Site-owned, one folder per recipe.** `demos/<feature>/<recipe>/`, so a docs page's recipe
  and its live preview sit together. The library's story hosts are not reused: they carry
  fixtures, fake HTTP and undo bookkeeping a reader should not have to copy.
- **A demo is the code a reader copies.** Files split by concern (`.types.ts`, `.mock.ts`,
  `.demo.ts`), the component's template and styles inline so the Source tab shows one file per
  concern with nothing hidden. The content generator embeds these files as the Source tab.
- **In-memory data, no network.** A demo never calls a service.
- **`lib` is `es2022` in `apps/site/tsconfig.json`.** A demo imports `ng-signal-table` from source, so
  the site compiles library code that uses `Error` `cause`.
