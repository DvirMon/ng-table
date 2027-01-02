# What does every Storybook story demonstrate, and what does it take to make each a live demo on the docs site?

**Date:** 2027-01-02 · **Mode:** internal-coverage

## Answer

- `libs/table` has 29 story files with 30 story exports and 6 MDX pages. `apps/site` has no stories.
- No story can be mounted by the site unchanged. Each must be copied into `apps/site/src/app/demos/<feature>/<recipe>/` and adapted.
- Verdicts for the 30: 26 move, 2 merge, 2 drop. "Move" means copy and adapt.
- The costly part is fake HTTP (MSW) and Storybook controls. The site has neither.
- A reader has no story for plain sorting, the detail panel, or column schema.

## Method and source reliability

- Read from this checkout (`feat/row-editing-poc`). Line numbers refer to it.
- No shell was available, so `git show` and `git ls-tree` were **not** run.
- `origin/main` is `427f775c` (`.git/refs/remotes/origin/main:1`). `packed-refs` still shows an older SHA.
- Proxy for `origin/main`: `.claude/worktrees/feat-agent-support`, on `chore/rebase-302`, which was rebased onto `427f775c` (`.git/logs/refs/heads/chore/rebase-302:2`). It is `origin/main` plus the #297 row-schema work.
- The proxy has the same 29 story files plus `row-schema-demo`. So `origin/main` very likely has the same 29 (inference).

## How site demos work today

| Fact                                                               | Evidence                                                               |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| A page writes `::demo <feature>/<recipe>`                          | `apps/site/tools/content/markdown.mts:47-55`                           |
| The component is lazy-loaded from a hand-written registry          | `apps/site/src/app/demos/demo.registry.ts:8-33`                        |
| It is mounted with `NgComponentOutlet`, with no inputs             | `apps/site/src/app/content/markdown-body/demo-block/demo-block.html:6` |
| The Source tab holds only the `.ts` files in the demo's own folder | `apps/site/tools/generate-content.mts:280-296`                         |
| Demos are site-owned; story hosts are deliberately not reused      | `apps/site/src/app/demos/docs/decisions.md:3-5`                        |
| Template and styles inline; in-memory data, no service calls       | `apps/site/src/app/demos/docs/decisions.md:6-9`                        |
| Demos import `@ngp/table` from source                              | `tsconfig.base.json:17-18`, `decisions.md:10-11`                       |
| The plan says port the hosts and replace MSW with fake services    | `apps/site/docs/work/docs-zone/active/build-docs-zone/plan.md:20`      |
| 6 demos exist: 5 sorting and `row-editing/live-table`              | `demo.registry.ts:8-33`                                                |

### What a story must change to become a site demo

1. Merge the host `.ts`, `.html` and `.css` into one `.demo.ts` with inline template and styles. The generator ignores `.html` and `.css`.
2. Copy types and mock rows into `<recipe>.types.ts` and `<recipe>.mock.ts` inside the demo folder.
3. Rewrite relative imports (`../../../api/...`) to `@ngp/table`. The row-field directive comes from `@ngp/table/forms` (`libs/table/src/forms/index.ts:3-4`).
4. Replace `ChangeDetection` defaults with `OnPush`, as the existing demos do (`live-table.demo.ts:19`).
5. Replace each Storybook control (a component `input()`) with an on-screen control or a fixed value.
6. Replace `HttpClient`/`httpResource` plus MSW with a fake function in `.mock.ts`, as `server-side-sorting.demo.ts:88` does. The site does not provide `HttpClient` (`apps/site/src/app/app.config.ts:12-15`).
7. Inline the toolbar child component, or keep it as another `.ts` file in the folder.
8. Restyle. `story-host.css` is dark-only with fixed colors (`libs/table/src/stories/styles/story-host.css:1-49`). The existing demos also hard-code dark colors (`live-table.demo.ts:47-78`).
9. Keep component styles under the 8 kB error budget (`apps/site/project.json:34-38`).
10. Add one registry line, the `::demo` line, and for a new page a `nav.yml` entry (`apps/site/content/nav.yml:1-16`).

### Share or copy

**Copy.** Sharing would break three things:

- The Source tab shows only files in the demo folder, so shared hosts and fixtures would be invisible (`generate-content.mts:287-289`).
- Hosts import library internals by relative path and take Storybook args as inputs (`live-table-story-host.component.ts:1-27, 56-57`).
- The site has already ruled against reuse (`demos/docs/decisions.md:3-5`).

The cost: two copies that can drift. The one existing port shows it. The story host has sorting, insert, discard, undo, save and failure paths (264 lines of TS). The site demo has only commit-on-blur (`live-table.demo.ts:81-95`).

Mock arrays could technically be shared, since they are plain data, but the Source tab rule still requires them in the demo folder.

### Storybook-only dependencies

| Dependency                                        | Where                                                        | On the site                       |
| ------------------------------------------------- | ------------------------------------------------------------ | --------------------------------- |
| `msw-storybook-addon` loader                      | `libs/table/.storybook/preview.ts:4,13`                      | Replace with fake functions       |
| MSW handlers                                      | `stories/{row-edit,filtering,grouping}/fixtures/handlers.ts` | Same                              |
| Worker file                                       | `libs/table/public/mockServiceWorker.js`                     | Not needed                        |
| `provideHttpClient`, zoneless decorator           | `preview.ts:14-16`                                           | Zoneless already set; drop HTTP   |
| Dark background and docs theme                    | `preview.ts:17-28`, `manager.ts:4`                           | Restyle                           |
| `addon-docs` MDX `Canvas`/`Source`, CSS code tabs | 6 `.mdx`, `styles/code-tabs.css`                             | Replaced by Markdown and `::demo` |
| `profile` tag                                     | `.storybook/main.ts:9`                                       | Not needed                        |

- No `play` functions and no per-story decorators were found in any `*.stories.ts`.
- No UI-kit import (CDK, Material, Aria, ng-primitives) was found anywhere under `stories/`. All controls are native HTML.
- Every story sets `layout: 'padded'`.

## Findings: story inventory

Paths are under `libs/table/src/stories/`. Unless noted, the host is `<folder>/<folder name>-story-host.component.{ts,html}`, and many have a `<name>-toolbar.component.{ts,html}` beside it.

Effort: **S** = small in-memory host. **M** = in-memory with controls, a toolbar or helper files. **L** = fake network, many helpers, or both.

Controls: **FL** = `forceFailure` (boolean) and `latencyMs` (number).

### Data and helpers per domain

| Domain      | Mock rows               | Schema and helpers                                                                                    | Styles                |
| ----------- | ----------------------- | ----------------------------------------------------------------------------------------------------- | --------------------- |
| composition | `COMPOSITION_ROWS_MOCK` | `composition/fixtures/schema.ts`                                                                      | `story-host.css`      |
| filtering   | `INVOICE_ROWS_MOCK`     | `filtering/fixtures/{schema,types,utils,http,handlers}.ts`, `filtering-story.pipes.ts`                | `filtering-story.css` |
| grouping    | `GROUPING_ROWS_MOCK`    | `grouping/fixtures/{schema,types,utils,http,handlers}.ts`, `grouping-story.pipes.ts`                  | `grouping-story.css`  |
| row-edit    | `EDIT_ROWS_MOCK`        | `row-edit/fixtures/{schema,types,utils,http,handlers}.ts`, `row-edit/ui/*`, `row-edit-story.pipes.ts` | `story-host.css`      |
| selection   | `SELECTION_ROWS_MOCK`   | `selection/fixtures/{schema,types}.ts`                                                                | `selection-story.css` |
| tree        | `TREE_ROWS_MOCK`        | `tree/fixtures/{schema,types}.ts`                                                                     | `tree-recipe.css`     |

### Row editing (page `/features/row-editing`, exists)

| Story (export)                                                      | Shows; controls                                                                   | Extra dependencies                                                                       | Target section                            | Effort and reason                                        | Verdict |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------- | ------- |
| `row-edit/live-table` (`LiveBase:35`)                               | Always-editable rows, sort, insert, discard, undo, Retry; FL                      | HTTP + MSW, `field-commit-watcher.ts`, `ui/*`, toolbar, own CSS                          | Live table (exists); Delete with rollback | M: base already ported, only discard/undo/failure remain | merge   |
| `row-edit/live-optimistic` (`LiveOptimistic:36`)                    | Focus to blur edit, rollback, announcer, leave-page guard, delete Undo window; FL | HTTP + MSW, `undo-window.ts`, `pending-announcer.ts`, toolbar                            | Live with rollback                        | L: 269 lines, network, 2 helpers                         | move    |
| `row-edit/gated-single-pessimistic` (`GatedSinglePessimistic:36`)   | One open row; stays open until save; Escape/Enter/Tab; FL                         | HTTP + MSW, `forms` directive, `ui/*`                                                    | Gated table; Save, pessimistic            | L: 334 lines, network                                    | move    |
| `row-edit/gated-single-optimistic` (`GatedSingleOptimistic:36`)     | Row closes at once, reverts on failure; FL                                        | Same as above                                                                            | Save, optimistic                          | L: 358 lines; cheaper after the pessimistic port         | move    |
| `row-edit/gated-multiple-optimistic` (`GatedMultipleOptimistic:36`) | Several open rows, Save All, per-row Retry/Dismiss; FL                            | HTTP + MSW, unique-name schema, toolbar                                                  | New: Multiple open rows                   | L: 383 lines, network                                    | move    |
| `row-edit/gated-bulk-optimistic` (`GatedBulk:36`)                   | "Add N rows", one batch request, all-or-nothing revert; FL                        | HTTP + MSW, `gated-bulk-optimistic.state.ts`                                             | Add a blank row                           | M: 212 lines, one fake call                              | move    |
| `row-edit/form-write-mutations` (`FormDrivenMutations:21`)          | Adding/deleting by writing data directly loses rollback                           | `forms` directive, `saveRowPessimistic`, toolbar                                         | Limitations (prose only)                  | S: one paragraph                                         | drop    |
| `row-edit/external-write` (`ExternalWrite:20`)                      | Server push during an edit: Keep mine, Take theirs, merge by field                | `external-write.{state,utils,types}.ts`, own CSS, toolbar; no network                    | Server push                               | M: in-memory but 4 helper files                          | move    |
| `row-edit/sorting-editing` (`SortingAndEditing:21`)                 | Sorted column edited: row jumps; blank dates sort last                            | Own schema/mock/utils/types, nullable directive, `row-hold-probe.ts`, flip CSS, row move | New: Editing with sorting                 | L: many files and animation                              | move    |
| `row-edit/grouping-editing` (`GroupingAndEditing:22`)               | Pick a category: row glides under that header                                     | Own mock/schema/types, nullable select directive, flip CSS, `animate.enter/leave`        | Grouping page: Editing                    | M: 148 lines, in-memory, animation CSS                   | move    |

### Filtering (proposed page `/state-layer/filtering`)

| Story (export)                                           | Shows; controls                                                                                   | Extra dependencies                                                           | Target section                 | Effort and reason          | Verdict |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------ | -------------------------- | ------- |
| `filtering/client-filtering` (`Client:23`)               | Text, amount, date and tag filters; Reset to defaults vs Clear all                                | `client-filtering.filters.ts`, types, `filter-report-log.ts`, pipes, toolbar | Usage; client recipe           | M: 313 lines, no network   | move    |
| `filtering/server-filtering` (`Server:32`)               | Criteria drive the request; one request per typing pause; server default loses to typed value; FL | `fixtures/http.ts` + MSW, `server-filtering.filters.ts`, toolbar             | Server-side filtering          | L: fake server must filter | move    |
| `filtering/server-filtering` (`ServerRequestFailure:40`) | Same host with `forceFailure: true`; old rows stay, Retry                                         | Same                                                                         | Same demo, as a failure toggle | S: one switch              | merge   |

### Selection (proposed page `/state-layer/selection`)

| Story (export)                                               | Shows; controls                                              | Extra dependencies                                            | Target section   | Effort and reason      | Verdict |
| ------------------------------------------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------- | ---------------- | ---------------------- | ------- |
| `selection/multi-selection` (`Multi:23`)                     | Checkboxes, header select-all, locked rows, change log       | `selection-event-log.ts`, toolbar                             | Usage; multi     | M: 240 lines plus log  | move    |
| `selection/single-selection` (`Single:22`)                   | Radio selection, Clear, rejected 2-id restore                | Toolbar                                                       | Single selection | S: 115 lines           | move    |
| `selection/filtering-selection` (`FilteringAndSelection:24`) | Selected rows stay selected while filtered out; sort; delete | Filtering fixtures, `filtering-selection.filters.ts`, toolbar | With filtering   | M: crosses two domains | move    |

### Grouping (proposed page `/state-layer/grouping`)

All share the grouping fixtures and pipes. All except Collapsible and Async rule are in-memory.

| Story (export)                                      | Shows; controls                                                    | Extra dependencies                                      | Target section        | Effort and reason                            | Verdict |
| --------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------- | --------------------- | -------------------------------------------- | ------- |
| `grouping/grouping-basic` (`Basic:36`)              | Toggle and reorder group levels; `showCount`, `stickyHeaders`      | none                                                    | Usage                 | M: 205 lines; first port of the shared files | move    |
| `grouping/grouping-when` (`When:40`)                | Which clusters survive; 3 predicate controls, `showCount`          | Toolbar                                                 | Conditional groups    | M: 3 controls to rebuild                     | move    |
| `grouping/grouping-keys` (`Keys:36`)                | Month buckets, custom labels; `bucketClosedAtByMonth`, `showCount` | none                                                    | Keys and labels       | S: 137 lines                                 | move    |
| `grouping/grouping-aggregates` (`Aggregates:35`)    | Totals at every depth; poisoned row shows error fallback           | Toolbar                                                 | Aggregates            | M: toolbar and error case                    | move    |
| `grouping/grouping-columns` (`Columns:37`)          | Keep, hide or move-to-front a grouped column (radio)               | none                                                    | Grouped columns       | M: needs a mode control                      | move    |
| `grouping/grouping-order` (`Order:49`)              | Header order comparators (select), with sorting                    | `fixtures/utils.ts`                                     | Order                 | M: 254 lines, select control                 | move    |
| `grouping/grouping-async-rule` (`AsyncRule:36`)     | Level decided by server, pending state; FL, `showCount`            | `httpResource`-style fixture + MSW                      | Server-decided levels | M: one fake call with delay                  | move    |
| `grouping/grouping-collapsible` (`Collapsible:31`)  | Three-level outline, Expand all, Refetch, Regroup; FL              | HTTP + MSW, tree directives, `tree-recipe.css`, toolbar | Collapsible groups    | L: network plus tree                         | move    |
| `grouping/grouping-selection` (`GroupSelection:36`) | Group checkboxes, cascade radio, rep filter                        | Toolbar, filters                                        | Group selection       | M: three features                            | move    |

### Tree, composition, animation

| Story (export)                                               | Shows; controls                                                | Extra dependencies                               | Target page                         | Effort and reason  | Verdict |
| ------------------------------------------------------------ | -------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------- | ------------------ | ------- |
| `tree/tree-basic` (`Basic:27`)                               | Outline to depth 3, Expand/Collapse all, state readout         | `tree-recipe.css`, toolbar                       | proposed `/state-layer/tree`        | S: 113 lines       | move    |
| `tree/tree-filtering` (`Filtered:27`)                        | Matches with dimmed ancestors                                  | `tree-filtering.filters.ts`, toolbar, recipe CSS | tree: Filtering                     | S: 99 lines        | move    |
| `tree/tree-row-click` (`RowClick:24`)                        | Whole-row click with toggle guard                              | `tree-row-click.css`, recipe CSS                 | tree: Row click                     | S: 116 lines       | move    |
| `composition/derived-state` (`DerivedState:23`)              | `withComputed()` nested and trailing; select and filter banner | Toolbar                                          | proposed `/state-layer/composition` | S: 116 lines       | move    |
| `row-animation/row-animation-profile` (`Profile1000Rows:22`) | Reverses 1000 rows to record a profile                         | `libs/table/src/table.mock.ts` (not public)      | none                                | S: nothing to port | drop    |

### MDX prose worth publishing

| Source                                           | Publish                                                                                      | Leave out                                               |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `row-edit/row-edit.mdx:63-68`                    | Gated/live and optimistic/pessimistic grid, as the page intro                                | Source tabs                                             |
| `row-edit.mdx:129-133, 296-299`                  | Why live needs no edit session; why multi-row is optimistic only                             |                                                         |
| `row-edit.mdx:353-356, 563-573`                  | Bulk vs Save All; grouping with editing and stable header order                              |                                                         |
| `filtering/filtering.mdx:36-45, 95-107, 111-114` | Client vs server model, no construction cycle, failure behavior                              | "moved to Selection" note                               |
| `selection/selection.mdx:93-95, 145-153`         | Why single mode uses radios; selection survives filtering; the missing hidden-selected count |                                                         |
| `grouping/grouping.mdx:70-79` to `521-537`       | One section per lesson; the best-written prose of the six                                    | Story conventions (`49-59`), decision ids such as D16   |
| `tree/tree.mdx:40-42, 92, 149-151`               | Keyboard, deep restore, reveal rules, row-click guard                                        | TR ids, link to a story that does not exist yet (`:32`) |
| `composition/composition.mdx:15-23`              | Argument order rule                                                                          |                                                         |

Prose needs an edit pass: it says "story", "canvas", "Controls" and "host" throughout.

**Stale prose:** `grouping.mdx` (Columns) says the dispositions are consumer code over `toggleColumnVisibility` and `reorderColumns` (`:380-382`). No story source calls either; the host hint says it uses a `computed()` (`grouping-columns-story-host.component.html:4-5`).

## Gaps in coverage and duplicates

### Features with no story

Checked against `libs/table/src/index.ts`.

| Feature                                                                | Evidence                                                                      | Note                                             |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------ |
| `withSorting()` on its own                                             | Used only inside other stories                                                | Site already has 5 sorting demos                 |
| `sortingSchema`, `sortFn`, `sortable`                                  | No story source uses `sortFn`/`sortable`; only `sortNulls` in sorting-editing | Site demos cover comparator and empty values     |
| `withExpansion()` detail panel, `ngpTablePanel`, `ngpTablePanelToggle` | No current story uses them                                                    | Only `row-schema-demo` (#297)                    |
| `columnSchema`, `visible`, `visibleAsync`, column metadata             | Not found in story sources                                                    |                                                  |
| `setColumns`, `reorderColumns`, `toggleColumnVisibility`               | Not found in story sources                                                    |                                                  |
| `composeFeatures`                                                      | Not found                                                                     |                                                  |
| Custom feature authoring (`createTableFeature`, `stageSchema`)         | `createTableFeature` appears only in server filtering; no lesson story        |                                                  |
| `ngpTableHeaderCell`                                                   | Not found                                                                     |                                                  |
| `ngpTableCell`                                                         | Only on `origin/main` grouping templates                                      | Group-header keyboard stops have no lesson story |
| Row move animation                                                     | Only the profile story and two editing hosts                                  | No teaching demo                                 |
| Keyboard navigation and ARIA                                           | No dedicated story                                                            |                                                  |

Specs with `code: none` (pinning, sizing, drag-drop, pagination, virtual scroll, infinite scroll) need no story yet (`libs/table/docs/status.md:24-40`).

### Duplicates and overlap

| Stories                                                                   | Overlap                                                          | Call                                                                     |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `Server` and `ServerRequestFailure`                                       | Same host, one arg differs (`server-filtering.stories.ts:40-42`) | Merge                                                                    |
| Gated single pessimistic and optimistic                                   | Same layout, different save timing                               | Keep both; the page already has both headings (`row-editing.md:122,140`) |
| Gated multiple (Save All) and gated bulk                                  | Both save many rows                                              | Keep both; N requests vs 1                                               |
| Live table and live optimistic                                            | Both always editable with save and rollback                      | Split by lesson: live table stays minimal                                |
| Client filtering, filtering-selection, grouping-selection, tree-filtering | Each filters                                                     | Keep; the lesson is the second feature                                   |
| Site `row-editing/live-table` and story `LiveBase`                        | Already two copies                                               | Site copy is the reduced one                                             |

### Stories not in this checkout

| Story                                                                                                    | Where                                                            | State                                                                                   |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `row-schema/row-schema-demo` (`RowSchema`): `hidden`, `selectable`, `expandable`, custom metadata, panel | `.claude/worktrees/feat-297-row-schema` and `feat-agent-support` | Branch only (#297), not in `427f775c`. Target: new Row schema page; M; move after merge |
| `row-schema/hidden-rows` (`HiddenRows`) and `row-schema.mdx`                                             | Seen only in `.claude/worktrees/feat-297-row-schema`             | Committed or not is unknown. Target: same page; effort not assessed; likely merge       |
| Changed, not new: grouping and grouping-editing templates add `[ngpTableCell]="0"`                       | Proxy for `origin/main` (10 templates)                           | Port these from `origin/main`, not from this checkout                                   |

## Synthesis: where they disagree

- **Storybook vs site on what a demo is.** Stories teach one lesson with controls and failure switches. Site demos are minimal copyable code with no network (`demos/docs/decisions.md:6-9`). The 16 network or control-driven stories must either lose their failure path or grow on-screen switches. Decide this once, before porting.
- **Plan vs practice.** The plan says existing hosts are ported with fake services (`plan.md:20`). The one port dropped the save and failure paths, so it demonstrates less than its story.
- **The decision says one file per concern; large hosts need more.** Row-edit hosts use 4 to 10 files. The Source tab joins them into one string (`demos/docs/decisions.md:17-18`), which gets long for L demos.
- **Page structure.** `row-editing.md:66-167` already has recipe headings for most row-edit stories. Filtering, selection, grouping, tree and composition have no page at all (`nav.yml:6-15`).
- **Porting order.** Port per domain: the first demo carries the shared types and mock rows, and each later folder copies them again.

## Not researched

- Community pain and peer libraries (out of scope).
- Branches without a local worktree, including `feat/ng-signal-table-rename` and `feat/272-docs-zone-content`.
- Whether stories run correctly. Nothing was built or served.

## Unverified

- The `origin/main` story list rests on the proxy worktree. `git ls-tree -r origin/main` would confirm it.
- Other content differences between this checkout and `origin/main` hosts. Only `ngpTableCell` was found by pattern search; `git diff HEAD origin/main -- libs/table/src/stories` would confirm.
- Effort sizes come from line counts, imports and dependencies, not from a trial port.
- "What it shows" comes from hint text, MDX and story comments, not from running the stories. For toolbars, templates were not all read in full.
- "Not found" in the coverage table comes from text search of story sources.

## Sources

| Claim                       | Source                                                                   |
| --------------------------- | ------------------------------------------------------------------------ |
| Story exports and args      | `libs/table/src/stories/**/*.stories.ts`                                 |
| Host hints, inputs, imports | `libs/table/src/stories/**/*-story-host.component.{ts,html}`             |
| MDX prose                   | `libs/table/src/stories/**/*.mdx`                                        |
| Storybook setup             | `libs/table/.storybook/{main,preview,manager}.ts`                        |
| Public API                  | `libs/table/src/index.ts`, `libs/table/src/forms/index.ts`               |
| Demo registry               | `apps/site/src/app/demos/demo.registry.ts`                               |
| Demo rules                  | `apps/site/src/app/demos/docs/decisions.md`                              |
| Demo block                  | `apps/site/src/app/content/markdown-body/demo-block/demo-block.ts`       |
| Source generator            | `apps/site/tools/generate-content.mts`                                   |
| Git state                   | `.git/refs/remotes/origin/main`, `.git/logs/refs/heads/chore/rebase-302` |

## Gaps

- Fake-network pattern for demos is undefined; only `server-side-sorting.mock.ts` exists as precedent. Blocks all L ports.
- Failure and latency switches have no site equivalent (`demo-block.html:6` passes no inputs). Blocks 16 ports' parity.
- Source tab reads only `.ts` in one folder (`generate-content.mts:287-289`). Blocks sharing fixtures and showing separate CSS.
- Demo styles are hard-coded dark and repeated per demo (`live-table.demo.ts:47-78`). Blocks theming; needs one demo table style decision.
- No site page for filtering, selection, grouping, tree or composition (`nav.yml:6-15`). Blocks 18 ports.
- No story for detail panel, column schema or column mutations (`index.ts`). Blocks complete docs; needs new demos.
- `grouping.mdx:380-382` is stale. Blocks publishing that paragraph as written.
- This checkout is behind `origin/main` (grouping templates differ). Porting from it would lose keyboard support.
- #297 row schema is unmerged. Blocks its page.
