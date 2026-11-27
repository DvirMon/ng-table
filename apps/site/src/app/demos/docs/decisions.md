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
- **`::demo <feature>/<recipe>` mounts a demo in a page.** A leaf block in the shared Markdown
  config (`tools/content/markdown.mts`). The renderer emits a `demo` block; `ngpt-demo-block`
  loads the component from `demo.registry.ts` and the files from
  `public/content/demos/<id>.json`, which the generator writes from the demo's folder. Adding a
  demo means its folder, a registry line and the `::demo` line.
- **One Source tab, files joined.** `preview-window` takes one `code` string, so the files are
  joined, each under a `// <name>` banner, instead of changing that component to add a tab per file.
