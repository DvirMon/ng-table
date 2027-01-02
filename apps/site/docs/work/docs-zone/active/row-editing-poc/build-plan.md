# Row Editing proof of concept: build plan

Goal: one real page, `row-editing`, goes through the whole docs pipeline.
Proves: frontmatter, headings to TOC, code fences with highlighting, callouts,
tables, prev/next, search entry, one live demo with its source.

Sources: `build-docs-zone/plan.md`, `build-docs-zone/search-decisions.md`,
`row-editing-poc/review.md`, `row-editing-poc/page-template.md`,
`site-overview/site-overview.md`.

Branch `feat/row-editing-poc`, issue #276. #273 merged first and already
built S2, S3, S6 and S12 and most of S5; remaining work is the body delivery and
demo embedding in S5, the recipe preview in S9, S8, S11 and S14. S1, S4, S7 and S10 are done.

## Decisions made

| Topic       | Decision                                                                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Encoding    | Reverse the 112 garbled characters in `libs/table/docs/1-state/features/row-editing.md` with a script. Check the diff shows only those spots. Own fix commit. |
| API tables  | Hand-written for the proof of concept, checked once against `libs/table/src/index.ts`. Generating them is a later step (S13).                                 |
| Demos       | Site-owned, in `apps/site/src/app/demos/<feature>/<recipe>/`. The generator embeds each demo's files as text for the Source tab (highlighted at build time).  |
| Generator   | One generator, two outputs: `content.manifest.ts` and `search-index.json` (from `search-decisions.md`).                                                       |
| Search      | No search library. `groupSearchResults` stays.                                                                                                                |
| Nav item    | Pill, 10px radius, no left border (decided 2026-11-27). `nav-item` and its spec are updated.                                                                  |
| Page home   | `/features/row-editing`, a "Features" section (decided 2026-11-27).                                                                                           |
| API on page | Document `draft`, `endEdit` and `removeEdit`/`patchEdit`, each marked "may change" (decided 2026-11-27).                                                      |

## Open decisions

- **Decide: where the page lives.** `review.md` says
  `/state-layer/row-editing`. `page-template.md` proposes a
  "Features" section (`/features/row-editing`). Recommendation:
  Features, one page per feature. Blocks S2 and S4.
- **Decide: search details** (from `search-decisions.md`): index
  hidden pages (proposed: no); H3 breadcrumb with parent H2;
  mid-word matches. None block the proof of concept.
- **Decide: unsettled API on the page.** `draft`, `endEdit` rename
  (ADR-0013) and the `removeEdit`/`patchEdit` rename are unsettled.
  Recommendation: leave `draft` out, mark the others "may change".
  Blocks S4.
- **Not yet read** (S4 needs them): `0-product/row-editing.md`,
  `decisions/row-editing.md`, the row-edit story hosts.

## Steps

`depends_on` lists real blockers only.

| #   | Step                                                                                                                                                                                                                                                                                     | Type  | depends_on                              |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------------------- |
| S1  | Repair encoding of `row-editing.md`                                                                                                                                                                                                                                                      | chore | none                                    |
| S2  | **Done in #273.** Content contract: frontmatter schema (`label`, `slug`, `archetype`, `eyebrow?`, `hidden?`) and `nav.yml`                                                                                                                                                               | code  | none (needs the page-location decision) |
| S3  | **Done in #273** (`heading-anchor.ts`). One named heading-to-anchor function, plus its rule written in the spec                                                                                                                                                                          | code  | none                                    |
| S4  | Write the consumer page `apps/site/content/features/row-editing.md` with hand-written API tables                                                                                                                                                                                         | docs  | S1, S2                                  |
| S5  | **Mostly done in #273.** Left: embedding demo files, and delivering each page's Markdown body to the browser (Shiki now runs lazily in `code-block`, not in the generator). Generator: parse each page once; write `content.manifest.ts` and `search-index.json`; `npm run site:content` | code  | S2, S3                                  |
| S6  | **Done in #273** (`checkTreeMatchesPages`, `checkAnchors`). Checks: fail on a slug/tree mismatch, and on a search record whose anchor has no heading                                                                                                                                     | code  | S5                                      |
| S7  | **Done on main (#275).** Routing and page state: tree-driven routes, one `PageState` resolver, Not Found                                                                                                                                                                                 | code  | S5                                      |
| S8  | **Owned by #281** (`feat/281-docs-zone-docs-shell`): shell, sidebar and TOC from the manifest. Left after it: pagination and the `docs` navbar variant. Docs shell v3: floating panels, sidebar from tree, TOC from headings, pagination, `docs` navbar variant                          | code  | S7                                      |
| S9  | **Mostly done on main** (`markdown-body`: headings, callouts, code fences). Left: `preview-window` for recipes. Renderer: HTML string in `ngptProse`, callouts, `preview-window` for recipes                                                                                             | code  | S5                                      |
| S10 | **Done** (`apps/site/src/app/demos/row-editing/live-table/`). One demo: `live-table` ported from its story host, in-memory data                                                                                                                                                          | code  | none                                    |
| S11 | Doc Article page, replaces `doc-placeholder`                                                                                                                                                                                                                                             | code  | S4, S8, S9, S10                         |
| S12 | **Done in #273.** Search: lazy-load `search-index.json`, replace `search.mock.ts`, keep recents                                                                                                                                                                                          | code  | S5                                      |
| S13 | Follow-up, not in the proof of concept: generate API tables from `libs/table/src`                                                                                                                                                                                                        | code  | S11                                     |
| S14 | Acceptance run                                                                                                                                                                                                                                                                           | check | S6, S11, S12                            |

## Dependency graph

```mermaid
graph TD
  S1[S1 repair encoding] --> S4[S4 write page]
  S2[S2 content contract] --> S4
  S2 --> S5[S5 generator]
  S3[S3 anchor function] --> S5
  S5 --> S6[S6 checks]
  S5 --> S7[S7 routing + page state]
  S5 --> S9[S9 renderer]
  S5 --> S12[S12 search index load]
  S7 --> S8[S8 docs shell v3]
  S4 --> S11[S11 Doc Article page]
  S8 --> S11
  S9 --> S11
  S10[S10 live-table demo] --> S11
  S11 --> S13[S13 generated API tables]
  S6 --> S14[S14 acceptance]
  S11 --> S14
  S12 --> S14
```

Dependency: S2, S3 → S5 → S7 → S8 → S11 → S14.
Parallel-safe now: [S1, S2, S3, S10].
Parallel-safe after S5: [S6, S7, S9, S12].

## Acceptance (S14)

- `nx run site:typecheck` clean, run twice (second run is source-clean,
  so templates are checked). Project name from `project.json`.
- `npm run site:content` is clean; `npm run llms:check` stays clean.
- The `row-editing` page shows: H1, lede, TOC with 2 or more H2s,
  highlighted code, a callout, tables, prev/next.
- The `live-table` recipe shows a Preview tab and a Source tab with the
  demo's own files.
- Search finds the page, and an H2 and H3 under it, and jumps to the
  anchor.
- A made-up slug shows Not Found.
- Page text says no keyboard handling ships, and marks unsettled API
  as "may change".

Running builds, tests and the dev server is your call; this plan does
not start them.

## Constraints

- Follow `apps/site/docs/CONVENTIONS.md`: `ngpt` attribute-hosted
  components, `data-*` state, no barrels, local icons, a
  `docs/decisions.md` per new domain.
- Never hand-edit generated files (manifest, search index, `llms.txt`).
- Existing tests are read-only. Fix code, not tests.
- Commits: emoji conventional header, `Refs: #N` trailer; `Closes #N`
  in the PR body only. Rebase-merge only.
