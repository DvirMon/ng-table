# What does `@ngp/table` have today that an MCP server or agent-facing docs could expose to consumers, how trustworthy is each source, and what is missing?

**Date:** 2027-01-01 · **Depth:** standard

## Answer

The most trustworthy source is the code: one barrel (`libs/table/src/index.ts:1-4`) and JSDoc on 70 of 83 runtime symbols.
Consumer prose is thin (3 site pages, `apps/site/content/nav.yml`) and the larger spec docs are partly stale or describe unbuilt features (`libs/table/docs/overview.md:51-52`, `:98`).
No generator reads TypeScript, and the library cannot be installed elsewhere (no `libs/table/package.json`; build target is an application bundle, `libs/table/project.json:28-49`).
Build the catalog from the barrel plus JSDoc plus typechecked stories; hand-write only requirements, traps and recipes; fix packaging and the known false statements first.

## Method

- Repo state: worktree `feat-agent-support`. All paths below are relative to it.
- Read-only: file reads and text search. No build, typecheck or test run.
- "Has JSDoc" means a doc block is present on the declaration. Accuracy of each block was not audited.
- "Has example" means an `@example` tag. Only the `withTree` and `ngpTableCell` examples were found broken; the others were not compiled.
- Line counts come from a search counting every line.

## Inventory

### 1. Public runtime API

Coverage: 83 runtime symbols (82 root, 1 in `@ngp/table/forms`). JSDoc 70/83. `@example` 18/83, of which 2 are broken.
Types: 60 named explicitly in the barrel, 34 declared in `api/types.ts`, plus the Config/Members types of sorting, filtering and grouping.
Paths in this section are under `libs/table/src/`.

| Area / symbol                     | Source                                     | JSDoc | @example                        |
| --------------------------------- | ------------------------------------------ | ----- | ------------------------------- |
| core `createTable`                | api/create-table.ts:22                     | yes   | yes                             |
| core `createColumns`              | api/create-columns.ts:37                   | yes   | yes                             |
| core `createTableFeature`         | api/create-table-feature.ts:28             | yes   | no                              |
| core `composeFeatures`            | api/features/compose-features.ts:179       | yes   | yes                             |
| core `withComputed`               | api/features/with-computed.ts:63           | yes   | no                              |
| feature `withSorting`             | api/features/with-sorting/feature.ts:339   | yes   | yes                             |
| feature `withFiltering`           | api/features/with-filtering/feature.ts:49  | yes   | no                              |
| feature `withExpansion`           | api/features/with-expansion.ts:223         | yes   | yes                             |
| feature `withTree`                | api/features/with-tree/feature.ts:292      | yes   | broken (:289-291, no `columns`) |
| feature `withRowEdit`             | api/features/with-row-edit.ts:127          | yes   | no                              |
| feature `withOptimistic`          | api/features/with-optimistic.ts:57         | yes   | no (untagged snippet near :43)  |
| feature `withGrouping`            | api/features/with-grouping/feature.ts:273  | yes   | yes                             |
| feature `withSelection`           | api/features/with-selection/feature.ts:209 | yes   | no                              |
| helper `selectAllIds`             | api/features/with-selection/utils.ts:10    | yes   | no                              |
| filter rule `equals`              | api/features/with-filtering/rules.ts:74    | yes   | no                              |
| filter rule `contains`            | api/features/with-filtering/rules.ts:99    | yes   | no                              |
| filter rule `inRange`             | api/features/with-filtering/rules.ts:125   | yes   | no                              |
| filter rule `inDateRange`         | api/features/with-filtering/rules.ts:151   | yes   | no                              |
| filter rule `hasAny`              | api/features/with-filtering/rules.ts:177   | yes   | no                              |
| filter rule `hasNone`             | api/features/with-filtering/rules.ts:203   | yes   | no                              |
| filter rule `filter`              | api/features/with-filtering/rules.ts:233   | yes   | no                              |
| filter rule `anyOf`               | api/features/with-filtering/rules.ts:264   | yes   | no                              |
| matcher `isEqual`                 | api/features/with-filtering/matchers.ts:13 | no    | no                              |
| matcher `isContaining`            | api/features/with-filtering/matchers.ts:17 | no    | no                              |
| matcher `isInRange`               | api/features/with-filtering/matchers.ts:21 | no    | no                              |
| matcher `isInDateRange`           | api/features/with-filtering/matchers.ts:31 | no    | no                              |
| matcher `hasAnyOf`                | api/features/with-filtering/matchers.ts:41 | no    | no                              |
| matcher `hasNoneOf`               | api/features/with-filtering/matchers.ts:45 | no    | no                              |
| sort `sortNulls`                  | api/features/with-sorting/schema.ts:54     | yes   | no                              |
| sort `sortFn`                     | api/features/with-sorting/schema.ts:71     | yes   | no                              |
| sort `sortable`                   | api/features/with-sorting/schema.ts:91     | yes   | no                              |
| sort `sortingSchema`              | api/features/with-sorting/schema.ts:115    | yes   | yes                             |
| group rule `grouping`             | api/features/with-grouping/schema.ts:52    | yes   | no                              |
| group rule `groupKey`             | api/features/with-grouping/schema.ts:74    | yes   | no                              |
| group rule `groupingAsync`        | api/features/with-grouping/schema.ts:105   | yes   | no                              |
| group rule `groupOrder`           | api/features/with-grouping/schema.ts:129   | yes   | no                              |
| group rule `aggregate`            | api/features/with-grouping/schema.ts:146   | yes   | no                              |
| column `columnSchema`             | columns-schema/schema.ts:50                | yes   | no                              |
| column `visible`                  | columns-schema/rules.ts:15                 | yes   | no                              |
| column `visibleAsync`             | columns-schema/rules.ts:38                 | yes   | no                              |
| column `createColumnMetaKey`      | columns-schema/metadata.ts:16              | yes   | no                              |
| column `metadata`                 | columns-schema/metadata.ts:29              | yes   | no                              |
| column `readColumnMeta`           | columns-schema/metadata.ts:81              | yes   | no                              |
| mutation `insertRow`              | mutations/row-mutations.ts:20              | yes   | no                              |
| mutation `removeRow`              | mutations/row-mutations.ts:44              | yes   | yes                             |
| mutation `patchRow`               | mutations/row-mutations.ts:61              | no    | no                              |
| mutation `beginEdit`              | mutations/row-edit-mutations.ts:50         | yes   | no                              |
| mutation `createRow`              | mutations/row-edit-mutations.ts:107        | yes   | no                              |
| mutation `endEdit`                | mutations/row-edit-mutations.ts:172        | yes   | no                              |
| mutation `clearEdit`              | mutations/row-edit-mutations.ts:191        | yes   | no                              |
| mutation `captureEdit`            | mutations/optimistic-mutations.ts:34       | yes   | no                              |
| mutation `releaseEdit`            | mutations/optimistic-mutations.ts:60       | yes   | no                              |
| mutation `revertEdit`             | mutations/optimistic-mutations.ts:88       | yes   | no                              |
| mutation `discardEdit`            | mutations/optimistic-mutations.ts:117      | yes   | no                              |
| mutation `removeEdit`             | mutations/optimistic-mutations.ts:140      | yes   | no                              |
| mutation `patchEdit`              | mutations/optimistic-mutations.ts:167      | yes   | no                              |
| mutation `swapRowId`              | mutations/optimistic-mutations.ts:197      | yes   | no                              |
| mutation `setColumns`             | mutations/update-columns.ts:13             | yes   | no                              |
| mutation `reorderColumns`         | mutations/update-columns.ts:23             | yes   | no                              |
| mutation `toggleColumnVisibility` | mutations/update-columns.ts:30             | yes   | no                              |
| mutation `setGroupLevels`         | mutations/update-grouping.ts:4             | yes   | no                              |
| mutation `addGroupLevel`          | mutations/update-grouping.ts:10            | yes   | no                              |
| mutation `removeGroupLevel`       | mutations/update-grouping.ts:22            | yes   | no                              |
| mutation `reorderGroupLevels`     | mutations/update-grouping.ts:29            | yes   | no                              |
| engine `createWritableView`       | engine/writable-view.ts:14                 | no    | no                              |
| engine `pruneByIds`               | engine/rows.ts:87                          | yes   | no                              |
| engine `resolveIndex`             | engine/rows.ts:37                          | yes   | no                              |
| engine `mapNodes`                 | engine/render-stages.ts:52                 | yes   | no                              |
| engine `stage`                    | schema/stage-rules.ts:43                   | yes   | yes                             |
| engine `stageSchema`              | schema/stage-schema.ts:43                  | yes   | yes                             |
| token `NGP_TABLE_STORE`           | directives/table.tokens.ts:9               | no    | no                              |
| token `NGP_TABLE_ROW`             | directives/table.tokens.ts:10              | no    | no                              |
| token `NGP_TABLE_ROW_MOVE`        | directives/table.tokens.ts:11              | no    | no                              |

### Directives

No directive declares an output. `JSDoc / ex` is presence of a class doc block and `@example`.

| Class                                            | Selector                                                                                  | Inputs                                                 | Needs                               | JSDoc / ex            |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------- | --------------------- |
| `NgpTableDirective`                              | `table[ngpTable], div[ngpTable]` (ngp-table.directive.ts:62)                              | `ngpTable` required (:81)                              | table instance                      | yes / yes             |
| `NgpTableRowDirective`                           | `tr[ngpTableRow], div[ngpTableRow]` (ngp-table-row.directive.ts:30)                       | `ngpTableRow: RenderRow` required (:44)                | `ngpTable` ancestor                 | yes / yes             |
| `NgpTableCellDirective`                          | `td[ngpTableCell], div[ngpTableCell]` (ngp-table-cell.directive.ts:30)                    | `ngpTableCell: number`, column index (:43)             | `ngpTable` ancestor (:47)           | yes / broken (:26-27) |
| `NgpTableHeaderCellDirective`                    | `th[ngpTableHeaderCell], div[ngpTableHeaderCell]` (ngp-table-header-cell.directive.ts:21) | `ngpTableHeaderCell: number` (:30)                     | `ngpTable`                          | no / no               |
| `NgpTableTreeRowDirective`                       | `tr[ngpTableRow][ngpTableTreeRow]` and `div` form (ngp-table-tree-row.directive.ts:21)    | none                                                   | `ngpTableRow` on same element (:33) | yes / yes             |
| `NgpTableTreeToggleDirective`                    | `button[ngpTableTreeToggle]` (ngp-table-tree-toggle.directive.ts:30)                      | none                                                   | `withTree`, dev-mode throw (:8-14)  | yes / yes             |
| `NgpTablePanelDirective`                         | `[ngpTablePanel]` (ngp-table-panel.directive.ts:41)                                       | `ngpTablePanel: RowId` required (:53); `close()` (:89) | `withExpansion` (:20-26)            | yes / yes             |
| `NgpTablePanelToggleDirective`                   | `button[ngpTablePanelToggle]` (ngp-table-panel-toggle.directive.ts:29)                    | none declared                                          | `withExpansion` (:8-14)             | yes / yes             |
| `NgpTableRowMoveDirective`                       | `table[ngpTableRowMove], div[ngpTableRowMove]` (ngp-table-row-move.directive.ts:56)       | `flipTiming` (:64)                                     | `ngpTable` on same host (:66-67)    | no / no               |
| `NgpTableRowFieldDirective` (`@ngp/table/forms`) | `[ngpTableRowField]` (ngp-table-row-field.directive.ts:28)                                | `ngpTableRowField` (:35), `ngpTableRowFieldFrom` (:36) | `@angular/forms`                    | yes / no              |

Directive paths are under `libs/table/src/directives/`. The forms entry is `libs/table/src/forms/index.ts:1-6`.

### 2. Documentation

Consumer-usable, current enough to expose:

| Path                                              | Topic                   | Lines       | Caveat                        |
| ------------------------------------------------- | ----------------------- | ----------- | ----------------------------- |
| apps/site/content/overview.md                     | product overview        | 15          | very short                    |
| apps/site/content/getting-started/introduction.md | first table             | 25          | no template walkthrough       |
| apps/site/content/state-layer/sorting.md          | sorting                 | 66          | wrong server-sort advice (C6) |
| libs/table/CONTEXT.md                             | glossary                | 98          | vocabulary, not usage         |
| libs/table/README.md                              | one-paragraph summary   | 12          | no usage                      |
| libs/table/src/stories/tree/tree.mdx and siblings | per-feature story prose | not counted | Storybook-flavored            |

Consumer-shaped but spec documents (need checking against code before exposing):

| Path                                                           | Lines |
| -------------------------------------------------------------- | ----- |
| libs/table/docs/overview.md (`status: draft`)                  | 248   |
| libs/table/docs/README.md                                      | 85    |
| libs/table/docs/status.md (generated)                          | 45    |
| libs/table/docs/1-state/prd.md                                 | 129   |
| libs/table/docs/1-state/architecture.md                        | 256   |
| libs/table/docs/1-state/columns.md                             | 237   |
| libs/table/docs/1-state/feature-authoring.md                   | 217   |
| libs/table/docs/1-state/row-mutations.md                       | 244   |
| libs/table/docs/1-state/state-persistence.md (unbuilt)         | 298   |
| libs/table/docs/1-state/features/filtering.md                  | 735   |
| libs/table/docs/1-state/features/row-editing.md                | 744   |
| libs/table/docs/1-state/features/grouping.md                   | 315   |
| libs/table/docs/1-state/features/tree.md                       | 299   |
| libs/table/docs/1-state/features/sorting.md                    | 259   |
| libs/table/docs/1-state/features/expansion.md                  | 245   |
| libs/table/docs/1-state/features/selection.md                  | 239   |
| libs/table/docs/1-state/features/column-pinning.md (unbuilt)   | 164   |
| libs/table/docs/1-state/features/column-sizing.md (unbuilt)    | 178   |
| libs/table/docs/1-state/features/drag-drop.md (unbuilt)        | 46    |
| libs/table/docs/1-state/features/pagination.md (unbuilt)       | 30    |
| libs/table/docs/1-state/features/infinite-scroll.md (unbuilt)  | 26    |
| libs/table/docs/1-state/features/virtual-scroll.md (unbuilt)   | 60    |
| libs/table/docs/2-columns/architecture.md                      | 428   |
| libs/table/docs/2-columns/reference/column-metadata.md         | 170   |
| libs/table/docs/2-columns/reference/data-derived.md            | 21    |
| libs/table/docs/2-columns/reference/ownership-model.md         | 96    |
| libs/table/docs/2-columns/reference/signal-forms-techniques.md | 137   |
| libs/table/docs/2-columns/reference/tier-1-intrinsic.md        | 130   |
| libs/table/docs/2-columns/reference/tier-2-layout.md           | 98    |
| libs/table/docs/2-columns/reference/tier-3-feature-config.md   | 104   |
| libs/table/docs/3-ui/architecture.md                           | 144   |
| libs/table/docs/3-ui/stories.md                                | 574   |
| libs/table/docs/3-ui/cross-cutting/accessibility.md            | 83    |
| libs/table/docs/3-ui/cross-cutting/styling-tokens.md           | 56    |
| libs/table/docs/3-ui/cross-cutting/virtual-scroll.md           | 93    |
| libs/table/docs/3-ui/directives/core.md                        | 223   |
| libs/table/docs/3-ui/directives/columns.md                     | 131   |
| libs/table/docs/3-ui/directives/sort.md                        | 149   |
| libs/table/docs/3-ui/directives/selection.md                   | 180   |
| libs/table/docs/3-ui/directives/expansion.md                   | 226   |
| libs/table/docs/3-ui/directives/grouping.md                    | 73    |
| libs/table/docs/3-ui/directives/tree.md                        | 218   |
| libs/table/docs/3-ui/directives/row-animation.md               | 323   |
| libs/table/docs/3-ui/directives/resizing.md (unbuilt)          | 21    |
| libs/table/docs/3-ui/directives/drag-drop.md (unbuilt)         | 28    |

Maintainer-only (exclude from consumer surfaces): `libs/table/docs/adr/` (32 ADRs), `libs/table/docs/decisions/` (7 files), `libs/table/docs/0-product/` (8 research files), every `work/` folder, `libs/table/docs/ticket.md`, `libs/table/docs/agents/`, `libs/table/CLAUDE.md`, `apps/site/docs/`, `AGENT.md`, `docs/agents/knowledge-base/`.

Root `llms.txt` (26 lines) lists only glossaries and maintainer docs; it has no consumer doc and no API entry.

### Contradictions found

| #   | Claim                                                                                                                                           | Counter-evidence                                                                                                                                       |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C1  | `libs/table/docs/overview.md:51` "`<th ngpTableColumn="name" ngpTableSort>Name</th>`"                                                           | `libs/table/src/index.ts:9-17` exports no such directive; search of `libs/table/src` finds neither name                                                |
| C2  | `libs/table/docs/overview.md:98` "`withPagination({ manual: true }),`" (also :147, :150, :157)                                                  | `libs/table/src/index.ts:44-75` has no `withPagination`                                                                                                |
| C3  | `libs/table/docs/overview.md:201` "`withGrouping()` is specified to depend on `withExpansion()`"                                                | `libs/table/src/api/features/with-grouping/feature.ts` never mentions `withExpansion`; collapse goes through the tree slice (near :163)                |
| C4  | `libs/table/docs/overview.md:133` "`withExpansion()` ... `{ expandedRows: Set<id> }`"                                                           | `libs/table/src/api/features/with-expansion.ts:64-66` contributes a member named `expansion`                                                           |
| C5  | `libs/table/docs/status.md:29` expansion UI code "none"                                                                                         | `libs/table/src/index.ts:13` and `:15` export the panel and panel-toggle directives                                                                    |
| C6  | `apps/site/content/state-layer/sorting.md:46-47` "React to `sortChanged` with your own `effect()`"                                              | `libs/table/src/api/features/with-sorting/feature.ts:59` "`readonly sortChanged: Observable<SortRule[]>;`"; an `effect()` does not track an Observable |
| C7  | `libs/table/README.md:4` zero runtime dependencies beyond `@angular/core` (same at `libs/table/CONTEXT.md:88`)                                  | `libs/table/docs/overview.md:24` "outside `@angular/*` and `rxjs`"; `with-sorting/feature.ts:59` uses RxJS; `/forms` needs `@angular/forms`            |
| C8  | Minimum Angular: `libs/table/CLAUDE.md:7` "19+"                                                                                                 | `libs/table/docs/overview.md:22` "17+"; installed `@angular/core` 22.2.2 (`package.json:30`); no `peerDependencies` anywhere declares the truth        |
| C9  | `ngp-table-cell.directive.ts:26-27` "`<td [ngpTableCell]="0">{{ row.name }}</td>`"                                                              | `libs/table/src/api/types.ts:28-73` `RenderRow` has no `name`; data is `row.data` or `row.cells`                                                       |
| C10 | `with-tree/feature.ts:289-291` "`createTable(data, { trackBy: 'id' }, withTree(...))`"                                                          | `libs/table/src/api/types.ts:216-217` requires `columns`                                                                                               |
| C11 | `libs/table/docs/README.md:57` lists `ngpTableColumn` as a directive                                                                            | `libs/table/src/index.ts:8-17`                                                                                                                         |
| C12 | `apps/site/content/getting-started/introduction.md:15` attribute-only directives never change DOM structure (same at `libs/table/CLAUDE.md:29`) | `ngp-table-row-field.directive.ts:55` creates embedded views (forms entry is structural)                                                               |

### 3. Worked examples

All hosts are under `libs/table/src/stories/`. Line counts are `.ts` + `.html`.

| Feature                      | Best copy source                      | Lines   | Consumer changes needed                                                                                      |
| ---------------------------- | ------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------ |
| core + tree                  | tree/tree-basic/                      | 62+51   | already imports the barrel (`.ts:9`); change to `@ngp/table`; inline `TREE_ROWS_MOCK`, `treeConfig`, toolbar |
| tree + filtering             | tree/tree-filtering/                  | 51+48   | deep imports; fixtures and `.filters.ts`                                                                     |
| tree row click               | tree/tree-row-click/                  | 83+33   | barrel imports                                                                                               |
| selection (multi)            | selection/multi-selection/            | 136+104 | deep imports (`.ts:2-6`); toolbar, event log, fixtures                                                       |
| selection (single)           | selection/single-selection/           | 64+51   | deep imports                                                                                                 |
| filtering client             | filtering/client-filtering/           | 183+130 | deep imports (`.ts:3-6`); needs `@angular/forms/signals`                                                     |
| filtering server             | filtering/server-filtering/           | 168+81  | HttpClient plus MSW fixtures (`filtering/fixtures/handlers.ts:1`)                                            |
| grouping                     | grouping/grouping-basic/ (9 variants) | 70+141  | barrel imports; async variant needs `httpResource` + MSW                                                     |
| row edit pessimistic         | row-edit/gated-single-pessimistic/    | 220+114 | deep imports; `@ngp/table/forms`; fake HTTP fixtures                                                         |
| row edit optimistic          | row-edit/gated-single-optimistic/     | 244+114 | same                                                                                                         |
| optimistic, no edit gate     | row-edit/live-optimistic/             | 189+80  | same                                                                                                         |
| row animation                | row-animation/                        | 60      | profiling harness, not a recipe                                                                              |
| composition / `withComputed` | composition/derived-state/            | 71+45   | deep imports (`.ts:2-7`)                                                                                     |

No dedicated example exists for: a minimal `createTable` table, sorting alone (header click UI), `withExpansion` detail panel (no story template uses `ngpTablePanel`), column schema / visibility / metadata, custom feature authoring (only inside filtering server story).
`ngpTableHeaderCell` appears in no story template found by search.
Mechanical rewrite for consumers: every `'../../../index'` or `'../../../api/...'` import becomes `'@ngp/table'` (`'@ngp/table/forms'` for the row field); `fixtures/*` and `../../styles/*` must be inlined or dropped.
Barrel-style imports are used by the grouping hosts and two tree hosts; the rest use deep paths, which would not resolve from a published package.

### 4. Generators already present

| Generator                              | Reads                                                    | Writes                                                                                                       | `--check`                       | Reuse                                                      |
| -------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------- | ---------------------------------------------------------- |
| libs/table/tools/generate-overloads.ts | its own constants (`ARITY = 15`, :23)                    | `create-table.overloads.ts`, `compose-features.overloads.ts`                                                 | byte compare, exit 1 (:160-196) | write/dry-run/check skeleton                               |
| libs/table/tools/generate-status.ts    | doc frontmatter `capability` / `spec` / `code`           | `libs/table/docs/status.md`                                                                                  | none (only `--dry-run`)         | capability list; values are hand-set and can be stale (C5) |
| tools/generate-llms-txt.mts            | `package.json`, `CONTEXT.md` frontmatter, sources at :41 | root `llms.txt`                                                                                              | string compare (:548-568)       | frontmatter parser, check pattern                          |
| apps/site/tools/generate-content.mts   | `apps/site/content/**.md`, `nav.yml`                     | content manifest, `public/search-index.json` (records with id, title, section, body; code excluded :217-224) | fails when stale (:441-453)     | best base for a docs search tool: per-heading chunking     |

CI runs only `llms:check` (`.github/workflows/ci.yml:33`); no search hit shows the other checks in CI or in `.githooks/`.
No generator reads TypeScript or JSDoc, and no typedoc or compodoc setup was seen.
`.claude/skills/docs-page` does not exist in this worktree.

### 5. Consumer traps

| #   | Likely mistake                                                        | Reality                                                                       | Evidence                                                                          |
| --- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| T1  | TanStack calls (`useTable`, `getRowModel`, column helper)             | `createTable`, `table.renderRows()`, `row.cells[column.id]`                   | api/types.ts:268; api/types.ts:72                                                 |
| T2  | Reading `table.rows` / `table.sorting` without `()`                   | signals                                                                       | api/types.ts:267-271; with-sorting/feature.ts:53                                  |
| T3  | Passing an array or `computed()` as data                              | must be `WritableSignal<TRow[]>`                                              | api/types.ts:11                                                                   |
| T4  | Plain array of column objects, or no `columns`                        | `createColumns()` result, required                                            | api/types.ts:104-116; api/types.ts:216-217                                        |
| T5  | `createTable` in a method or service without injector                 | injection context or `config.injector`                                        | api/create-table.ts:11; api/create-table.ts:29                                    |
| T6  | Changing config later, or mutating the array in place                 | config read once; write through `table.value.update(...)`                     | api/create-table.ts:12; api/types.ts:282-284                                      |
| T7  | Binding `(sortChange)` or calling `effect()` on `sortChanged`         | RxJS Observables; no directive outputs                                        | with-sorting/feature.ts:59; with-selection/feature.ts:32                          |
| T8  | Passing features as an array, object or `.pipe()`                     | trailing positional arguments, max 15; order controls type visibility         | libs/table/CLAUDE.md:233-244; generate-overloads.ts:23                            |
| T9  | Composing `withRowEdit()` with `withOptimistic()`                     | duplicate `editing` member throws; row edit already includes it               | libs/table/CLAUDE.md:69-72; api/features/with-row-edit.ts:30                      |
| T10 | Using `withExpansion` to collapse groups or tree rows                 | expansion is detail panels; groups and trees use the tree slice               | with-grouping/feature.ts:161-163; with-expansion.ts:64-66                         |
| T11 | Tree or panel directive without its feature                           | dev-mode throw only                                                           | ngp-table-tree-toggle.directive.ts:8-14; ngp-table-panel-toggle.directive.ts:8-14 |
| T12 | `ngpTableTreeRow` without `ngpTableRow`                               | selector does not match, fails silently                                       | ngp-table-tree-row.directive.ts:21                                                |
| T13 | `[ngpTableCell]="column.id"` or `"name"`                              | takes the 0-based column index                                                | ngp-table-cell.directive.ts:43                                                    |
| T14 | `ngpTableSort`, `ngpTableColumn`, `withPagination` from old docs      | do not exist; sort header is own markup calling `toggleSort`, own `aria-sort` | index.ts:8-19; ngp-table-header-cell.directive.ts:15-19                           |
| T15 | Toggle directive on `<a>` or `<span>`, `ngpTable` on a custom element | selectors match only `button`, `table`, `div`, `tr`, `td`, `th`               | ngp-table-tree-toggle.directive.ts:30; ngp-table.directive.ts:62                  |
| T16 | Importing `NgpTableRowFieldDirective` from `@ngp/table`               | lives in `@ngp/table/forms`; form is built over `table.draft`                 | forms/index.ts:1-6; api/features/with-row-edit.ts:31-33                           |
| T17 | Reading `row.data.x` on every render row                              | `data` is `null` on group rows                                                | api/types.ts:35-36                                                                |
| T18 | `withFiltering()` with no schema, then `table.filters`                | no `filters` member; schema must return an object literal                     | with-filtering/feature.ts:45-46; engine/filters/build.ts:67-70                    |
| T19 | Forgetting directive classes in component `imports`                   | standalone directives must be listed                                          | tree-basic-story-host.component.ts:22-28                                          |

Code paths in this table are under `libs/table/src/` unless they start with `libs/`. T19's silent-failure consequence is an inference from Angular attribute-selector behavior.

### 6. Packaging gaps

| Gap                                                                                        | Evidence                                                                                   |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| No library `package.json` (name, version, `exports`, `types`, `peerDependencies`, `files`) | no `libs/table/package.json`                                                               |
| Build is an app bundle, not a library build; no declaration output                         | libs/table/project.json:28-49 (`@angular/build:application`, browser entry `src/index.ts`) |
| No ng-packagr config                                                                       | no `libs/table/ng-package.json`                                                            |
| `@ngp/table/forms` has no packaged entry; not a build input                                | libs/table/project.json:28-49                                                              |
| Imports resolve only through workspace path aliases                                        | tsconfig.base.json:17-18                                                                   |
| Root package is private, version 0.0.0                                                     | package.json:2-6                                                                           |
| No docs, `llms.txt` or agent file would ship                                               | no `files` list exists                                                                     |
| Root README has commands, no consumer install step                                         | README.md:12-15                                                                            |

### 7. Recommended content model

Symbol record:

| Field                                                   | Source of truth                       | Mode                       |
| ------------------------------------------------------- | ------------------------------------- | -------------------------- |
| name, entry point, kind                                 | `src/index.ts`, `src/forms/index.ts`  | generated                  |
| area (core, feature, rule, mutation, directive, engine) | source folder                         | generated                  |
| signature and referenced types                          | TypeScript compiler over declarations | generated                  |
| summary, params, throws, examples                       | JSDoc                                 | generated; fix the 13 gaps |
| selector, inputs, exportAs                              | decorator and `input()` declarations  | generated                  |
| since / stability                                       | none today                            | hand-written               |

Feature record:

| Field                                  | Source of truth                                                               | Mode                                           |
| -------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------- |
| config fields, members added           | `With*Config` and `*Members` interfaces with their JSDoc                      | generated                                      |
| companion rules, mutations, directives | none declared in code                                                         | hand-written map, validated against the barrel |
| requires, conflicts, ordering          | throws in `engine/slots.ts` and `engine/stage-order.ts`; prose in `CLAUDE.md` | hand-written                                   |
| when to use, not to use                | `CONTEXT.md` terms plus new text                                              | hand-written                                   |
| build status                           | barrel presence                                                               | generated; do not use `status.md` frontmatter  |

Example record:

| Field                             | Source of truth                                                                                   | Mode                      |
| --------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------- |
| code                              | story host `.ts` and `.html` (compiled by the repo, so it cannot silently drift once typechecked) | generated                 |
| imports rewritten to `@ngp/table` | import rewrite step                                                                               | generated                 |
| fixtures inlined                  | `fixtures/` files                                                                                 | generated or hand-trimmed |
| title, intent, features used      | `.stories.ts` doc text and feature calls                                                          | mixed                     |

Hand-written only: install and setup, minimal first table, template skeleton, the trap list (section 5), TanStack-to-ngp vocabulary map, the feature compatibility matrix.
Keep the MCP server and any `llms-full.txt` as two renderings of one generated JSON, with a `--check` mode run in CI.

## Synthesis

- Code versus prose: code and JSDoc agree with each other apart from two examples; prose drifts in both directions (names things that do not exist, marks shipped things as missing). Generate from code, treat prose as opt-in per reviewed page.
- `docs/status.md` looks authoritative because it is generated, but it only re-prints hand-set frontmatter (C5).
- Stories are the richest material and are compiled, yet most are harness-shaped (deep imports, mocks, MSW). A catalog needs either a rewrite step or a small set of purpose-written minimal examples; the five missing topics need the latter anyway.
- Order of work: packaging (consumers cannot install), then fix C1-C12 in exposed pages, then the generator, then the MCP server.

## Against

- A hand-written `llms.txt` plus a few pages would be cheaper than a generator while the library is unpublished and has no external users; the barrel can still change quickly.
- Typechecked story code is not the same as good consumer code; auto-extracting it may teach harness habits.

## Not researched

- External MCP, `llms.txt` or agent-rules conventions (this is an in-repo survey).
- Story `.mdx` accuracy, `apps/site` rendering components, and the unbuilt-feature spec docs' content.
- Accuracy of each JSDoc block against behavior.

## Unverified

- Whether the two broken examples are the only broken ones: a typecheck of extracted `@example` blocks would confirm.
- Story hosts were not typechecked in this pass; a template-aware typecheck would confirm they compile.
- Contradiction checks of the large feature specs under `docs/1-state/features/` were limited to text search; only `overview.md` was found stale in detail.
- Type export count is a sum of explicit names and declarations, not a compiler-resolved export list.

## Sources

Every claim above cites path and line inline. Files that carry the main conclusions:

|     | Source                                                                                   | Version  | Verified                                        |
| --- | ---------------------------------------------------------------------------------------- | -------- | ----------------------------------------------- |
| R1  | libs/table/src/index.ts                                                                  | worktree | yes, read in full                               |
| R2  | libs/table/src/forms/index.ts                                                            | worktree | yes, read                                       |
| R3  | libs/table/src/api/types.ts                                                              | worktree | yes, read                                       |
| R4  | libs/table/project.json                                                                  | worktree | yes, read; build target is an application build |
| R5  | package.json                                                                             | worktree | yes, read                                       |
| R6  | libs/table/docs/overview.md                                                              | worktree | yes, checked claims; found C1-C4                |
| R7  | libs/table/docs/status.md                                                                | worktree | yes, read; found C5                             |
| R8  | apps/site/content/state-layer/sorting.md                                                 | worktree | yes, read; found C6                             |
| R9  | libs/table/tools/generate-overloads.ts                                                   | worktree | yes, read                                       |
| R10 | libs/table/tools/generate-status.ts                                                      | worktree | yes, read                                       |
| R11 | tools/generate-llms-txt.mts                                                              | worktree | yes, read                                       |
| R12 | apps/site/tools/generate-content.mts                                                     | worktree | yes, read                                       |
| R13 | libs/table/src/stories/tree/tree-basic/tree-basic-story-host.component.ts                | worktree | yes, read                                       |
| R14 | libs/table/src/stories/selection/multi-selection/multi-selection-story-host.component.ts | worktree | yes, read                                       |
