# How does TanStack Table document its table features (v8 and the Angular adapter)?

**Date:** 2026-11-27 · **Depth:** standard

## Answer

The brief asks about v8, but registry latest is v9 (`@tanstack/angular-table@9.3.2`) [S1].
v9 changes the docs layout in the direction a `withX()` plugin library needs, so this file
covers both versions.

- **v8:** one framework-neutral guide per feature, with React-only snippets. Each guide has a
  separate hand-written API page per feature, split by object: State, Column Def Options,
  Column API, Table Options, Table API, Row API [S3][S4][S7].
- **v9:** one guide per feature _per framework_, with Angular snippets. Each guide opens with
  a "<Feature> Setup" block that registers the plugin. The hand-written per-feature API pages
  were dropped; their content moved into a "<Feature> APIs" section inside the guide, plus
  short TypeDoc pages [S10][S11][S13][S14].
- **Examples:** a separate nav section, grouped by framework, one runnable app per feature.
  Guides link to them; nothing is embedded [S2][S5][S17].
- **Accessibility, keyboard and styling:** no section in either version covers them [S5][S12].

## Method

- Versions pinned:
  - `@tanstack/angular-table@9.3.2`, from `registry.npmjs.org/@tanstack/angular-table/latest`
    [S1].
  - v8 docs read at git tag `v8.21.3`.
  - v9 docs read at git tag `@tanstack/angular-table@9.3.2`, written URL-encoded as
    `%40tanstack/angular-table%409.3.2`. A plain `v9.3.2` tag returns 404.
- Read method: raw `docs/**/*.md` and `docs/config.json` from GitHub at those tags, on
  2026-11-27. The live tanstack.com guide pages were fetched for page features only (version
  selector, page embeds).
- Reliability: `docs/config.json` on `main` already matches the v9 tag. Do not read `main` as
  v8.

## Evidence

### 1. Nav hierarchy

- **v8 top-level nav:** Getting Started → Core Guides → Feature Guides → Core APIs → Feature
  APIs → Enterprise (AG Grid) → Examples (per framework) [S2].
- **v8 Getting Started** holds: Introduction, Overview, Installation, Migrating, FAQ, one
  "<Framework> Table Adapter" page per framework, and Vanilla [S2].
- **v8 Core Guides** (9 pages): Data, Column Defs, Table Instance, Row Models, Rows, Cells,
  Header Groups, Headers, Columns. Plus one "Table State" guide per framework [S2].
- **v8 Feature Guides** (17 pages, framework-neutral `guide/<slug>`): column ordering,
  pinning, sizing, visibility, filtering; global filtering; fuzzy filtering; column and global
  faceting; grouping; expanding; pagination; row pinning; row selection; sorting;
  virtualization; custom features [S2].
- **v8 API reference** has two groups [S2]:
  - Core APIs (7 pages, one per object): Column Def, Table, Column, Header Group, Header, Row,
    Cell.
  - Feature APIs (14 pages, one per feature). Virtualization and Custom Features have no API
    page.
- **v8 Examples** are grouped by framework. Angular has 14 examples; React has about 35 [S2].
- **v9 top-level nav:** Getting Started → Core Guides → Feature Guides → API Reference, split
  into Table, Column, Row, Cell, Header, Features, Static Functions and Legacy → Basic Examples
  → Feature Examples → Specialized Examples → Component Library Examples. The Enterprise
  section was removed [S10].
- **v9 Core Guides** gained "Features" (feature registration) and "Client-Side vs
  Server-Side" pages [S9]. Each framework adds its own core guides; for Angular: Table State,
  Composable Tables, FlexRender, Custom Plugins [S9].
- **v9 Feature Guides** for Angular (19 pages under `framework/angular/guide/<slug>`): adds
  cell selection, cell spanning, column resizing and aggregation; drops global faceting [S10].

### 2. Per-feature guide template

- **v8 section order** [S3][S5][S6]:
  1. `## Examples` (bullet links)
  2. `## API` (one link)
  3. `## <Feature> Guide`
  4. Body subsections
  5. A closing `### <Feature> APIs` subsection
- **v8 sorting guide body:** State (accessing, controlled, initial) → client-side vs
  server-side → manual server-side → client-side → sorting functions (custom) → customize
  (disable, direction, invert, undefined values, removal, multi-sort with 4 sub-options) →
  Sorting APIs [S3].
- **v8 row selection guide body:** access state → manage state → row ids → enable
  conditionally → single selection → sub-row selection → render the UI (checkbox inputs,
  other UI) [S6]. "Render the UI" is the only place a guide shows markup.
- **v8 guide snippets are React-only** (`useReactTable`, JSX), even when the Examples list
  links to a Vue example [S6].
- **v8 API page layout:** one page per feature, organized by the object the API sits on [S4].
  Sorting uses `## State`, `## Column Def Options`, `## Column API`, `## Table Options`,
  `## Table API`. Row selection uses `## State`, `## Table Options` (4), `## Table API` (14),
  `## Row API` (8) [S7].
- **v8 API entry format:** `### <name>` heading → `tsx` signature block → short prose. A name
  appears twice when it is both a column option and a table option (for example
  `enableSorting`) [S4].
- **v8 API pages have no link back** to the guide or to examples. Linking runs one way only:
  guide to API [S4].
- **v9 section order** [S11][S14]:
  1. `## Examples`
  2. `### <Feature> Setup` (code that registers the feature)
  3. `## <Feature> (Angular) Guide`
  4. The same body as v8
  5. `### <Feature> APIs` (prose list, no link)
- **v9 setup block:** `tableFeatures({ rowSortingFeature })` + `createSortedRowModel` + the
  sort functions used, passed to `injectTable`. It warns against spreading the whole function
  registry into the bundle [S11]. Column pinning uses the same shape:
  `tableFeatures({ columnPinningFeature })` [S14].
- **v9 adds** a `### Reset Sorting When Data Changes` section to the sorting guide [S11].
- **v9 "<Feature> APIs" section** groups methods by purpose: set/reset, column state for the
  UI, click handlers, next or first direction, multi-sort [S11].
- **v9 dropped** the hand-written `docs/api/features/sorting.md` (404 at the v9 tag) [S12].
- **v9 feature reference** is one generated page per feature object. `rowSortingFeature` gets
  a signature, a "Defined in" source link and one line of description [S13].
- **v9 Features guide** states the plugin contract: "Each feature contributes its own state,
  options, defaults, lifecycle hooks, and APIs". It also says a feature does no client-side
  processing by itself; that work belongs to row models [S9].
- **v9 `tableFeatures()` checks feature dependencies at the type level**: a
  `sortedRowModel` without `rowSortingFeature` is a type error [S9].

### 3. Recipes and examples

- **Examples live in their own nav section**, grouped by framework. Guides link out to them
  [S2][S10].
- **Each example is a full runnable Angular app** in the repo, at
  `examples/angular/<slug>/` (`angular.json`, `package.json`, `src`, `tests`) [S17].
- **Mostly one example per feature**, with variants where a feature has several modes:
  `filters` / `filters-faceted` / `filters-fuzzy`, and `column-pinning` / `-split` /
  `-sticky` [S10].
- **v9 adds combined examples:** `kitchen-sink`, `grouped-aggregation` [S10].
- **v9 adds integration examples** under "Specialized": `virtualized-rows`,
  `with-tanstack-query`, `editable`, `row-dnd`, `signal-input`, `custom-plugin` [S10].
- **Editing has no feature guide in either version**; it exists only as the `editable`
  example [S2][S10].
- **v8 guides link to React examples** (for example
  `../framework/react/examples/sorting`) [S3]. The row selection and column pinning guides
  also link Vue and Svelte examples [S5][S6].
- **v9 guides link to their own framework's examples** with relative paths, for example
  `../examples/sorting` [S11].
- **Guide pages embed no live example**; they hold code snippets and links only [S8][S15].

### 4. Accessibility, keyboard, styling

- **No nav entry in v9** mentions accessibility, a11y, ARIA, keyboard, styling, CSS or
  theming. "React Aria" appears only as a component-library example name [S12].
- **Sorting guide:** "aria" appears once, in passing: "asc/desc/clear in a tooltip/menu
  item/aria-label or something". Keyboard appears only as the Shift/Ctrl multi-sort modifiers
  [S3][S11].
- **Row selection guide:** no accessibility or keyboard text. It shows only the checkbox
  `indeterminate={table.getIsSomeRowsSelected()}` and a `selected` class [S6].
- **Styling appears only where the API returns layout values**, never as a topic of its own
  [S5][S14]:
  - pinning: "use sticky CSS", `left`/`right` offsets, box-shadow on the last pinned column;
    no z-index.
  - virtualization: v8 says the packages "do not come with any virtualization APIs" and links
    to TanStack Virtual [S16].

### 5. Angular adapter docs vs core docs

- **v8 Angular has three items:**
  - an adapter page (`createAngularTable`, `FlexRender`, rendering a component or a
    `TemplateRef`) [S18]
  - a Table State guide written with Angular signals [S19]
  - 14 examples [S2]

  Every feature guide is the shared, React-snippet version.

- **v9 gives Angular a full parallel tree** [S9][S10][S11]:
  - quick start and migration guide
  - 4 Angular-only core guides
  - all 19 feature guides, titled "(Angular) Guide" and using `injectTable`
  - an Angular reference section: `injectTable`, `createTableHook`, `FlexRender`,
    `injectTableContext`, and others
- **No v9 core copy of the feature guides** exists: `docs/guide/sorting.md` returns 404 at the
  v9 tag [S20]. Even the core Features guide links to the React copies [S9].
- **Angular-only material is about rendering and reactivity**: FlexRender, signals, table
  context injection, composable tables [S9][S18]. The feature semantics are the same across
  frameworks.

## Synthesis

- **v8 and v9 disagree on where API reference lives, and v9 is the closer model for
  `withX()`.**
  - v8 splits concept (guide) from reference (per-feature page by object). The cost is a
    one-way link and React-only guides.
  - v9 merges the API back into the guide as a purpose-grouped list, and leaves only TypeDoc
    stubs for the full surface.
  - Fit for ng-table: v8's by-object grouping (Table, Column, Row options and APIs) is the
    reference shape worth keeping. v9's "Setup" block maps one-to-one to a `withSorting()`
    call.
- **Feature-per-guide fits; framework-per-guide does not.** ng-table is Angular-only, so v9's
  duplicated per-framework tree is pure cost. Its benefit (snippets in the reader's framework)
  comes free with a single framework.
- **Examples:** one runnable demo per feature, plus variant demos per mode and one kitchen
  sink, transfers well. Keeping examples in a separate section only to group them by framework
  does not transfer. With one framework, examples can sit inside or next to each guide.
- **Recipes such as editing and drag-and-drop:** TanStack keeps them as examples only, with no
  guide. A first-class `withRowEdit()` plugin needs a real guide, so this TanStack choice does
  not transfer.
- **Accessibility, keyboard and styling:** TanStack leaves them to the consumer and documents
  nothing. A library that ships keyboard behavior (roving focus, header Tab stop) needs a
  section per guide. TanStack offers no model to copy here; the reference has to come from
  other sources (APG, AG Grid).
- **Feature dependencies:** v9 documents them as a type-level check
  (`sortedRowModel` needs `rowSortingFeature`) [S9]. The same idea transfers as a
  "Requires" line per plugin guide.

### Transfer verdict for `withSorting()`, `withGrouping()`, `withRowEdit()`

| Element                                                      | Transfers? | Why                                              |
| ------------------------------------------------------------ | ---------- | ------------------------------------------------ |
| One guide per feature/plugin [S2][S10]                       | yes        | 1:1 with `withX()`                               |
| "Setup" block first [S11][S14]                               | yes        | it is the `withX()` call                         |
| State: accessing / controlled / initial [S3][S11]            | yes        | the same for every plugin                        |
| Client-side vs server-side subsection [S3]                   | yes        | wherever a `manual*` mode exists                 |
| "Customize" subsections, one per option [S3]                 | yes        | maps to the plugin's options object              |
| API grouped by object: State / Table / Column / Row [S4][S7] | yes        | keep v8's grouping                               |
| One-way guide→API linking [S4]                               | no         | add back-links                                   |
| Framework-neutral guide, React snippets [S6]                 | no         | Angular-only library                             |
| One tree per framework [S10]                                 | no         | one framework                                    |
| Generated TypeDoc stubs as the reference [S13]               | no         | too thin on their own                            |
| Examples in a separate section [S2]                          | partial    | demo-per-feature yes; separating by framework no |
| No a11y/keyboard/styling coverage [S12]                      | no         | plugins ship behavior that needs docs            |
| Recipes as examples only (editing) [S10]                     | no         | `withRowEdit()` is a plugin and needs a guide    |

## Against

- v9's choice to drop per-feature API pages may be a cost cut rather than a design choice.
  The guides now carry only a partial, purpose-grouped API list [S11][S13]. Reading it as a
  recommendation over v8's full pages is an inference.
- A separate Examples section has a real use even with one framework: it is a gallery to
  browse, independent of the guides. TanStack keeps it in both versions [S2][S10].

## Not researched

- Other headless libraries' docs layouts (AG Grid, MUI X, Radix, React Aria) as a comparison.
- Search, the llms.txt setup, and how the docs site is built (TanStack's site source).
- Whether the v9 framework guides are generated from one source or written by hand.

## Unverified

- **How example pages render** (code viewer, StackBlitz, file tabs). The live example URLs
  returned 404 to the fetch tool, both `latest/.../examples/sorting` and
  `v8/.../examples/basic`. Opening the page in a browser would confirm.
- **Whether the live site has framework and version selectors.** The fetch extract showed
  none [S8][S15], but the tool can strip page chrome. Inference: v8 links show the site
  routes `framework/<fw>/...` paths.
- The v8 sorting API page may carry a "Sorting Functions" section that the heading list
  missed [S4].
- Whether TypeDoc generates the v9 reference: the page format matches TypeDoc ("Defined in:"
  link), but the generator config was not read [S13].

## Sources

|     | Source                                                                                                                                 | Version         | Verified                                                                |
| --- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------- |
| S1  | https://registry.npmjs.org/@tanstack/angular-table/latest                                                                              | 9.3.2           | yes; moved the brief's "v8" to v8+v9                                    |
| S2  | https://raw.githubusercontent.com/TanStack/table/v8.21.3/docs/config.json                                                              | 8.21.3          | yes; source read                                                        |
| S3  | https://raw.githubusercontent.com/TanStack/table/v8.21.3/docs/guide/sorting.md                                                         | 8.21.3          | yes; source read                                                        |
| S4  | https://raw.githubusercontent.com/TanStack/table/v8.21.3/docs/api/features/sorting.md                                                  | 8.21.3          | yes; source read; found no back-link to the guide                       |
| S5  | https://raw.githubusercontent.com/TanStack/table/v8.21.3/docs/guide/column-pinning.md                                                  | 8.21.3          | yes; source read                                                        |
| S6  | https://raw.githubusercontent.com/TanStack/table/v8.21.3/docs/guide/row-selection.md                                                   | 8.21.3          | yes; source read; snippets React-only despite a Vue example link        |
| S7  | https://raw.githubusercontent.com/TanStack/table/v8.21.3/docs/api/features/row-selection.md                                            | 8.21.3          | yes; source read                                                        |
| S8  | https://tanstack.com/table/v8/docs/guide/sorting                                                                                       | v8              | yes; live page, chrome may be stripped                                  |
| S9  | https://raw.githubusercontent.com/TanStack/table/main/docs/guide/features.md                                                           | main (unpinned) | yes; source read                                                        |
| S10 | https://raw.githubusercontent.com/TanStack/table/%40tanstack/angular-table%409.3.2/docs/config.json                                    | 9.3.2           | yes; source read; confirms `main` = v9 nav                              |
| S11 | https://raw.githubusercontent.com/TanStack/table/%40tanstack/angular-table%409.3.2/docs/framework/angular/guide/sorting.md             | 9.3.2           | yes; source read (content via `main` read; tag read confirmed headings) |
| S12 | https://raw.githubusercontent.com/TanStack/table/%40tanstack/angular-table%409.3.2/docs/api/features/sorting.md                        | 9.3.2           | yes; 404; showed per-feature API pages were removed                     |
| S13 | https://raw.githubusercontent.com/TanStack/table/%40tanstack/angular-table%409.3.2/docs/reference/index/variables/rowSortingFeature.md | 9.3.2           | yes; source read                                                        |
| S14 | https://raw.githubusercontent.com/TanStack/table/%40tanstack/angular-table%409.3.2/docs/framework/angular/guide/column-pinning.md      | 9.3.2           | yes; source read                                                        |
| S15 | https://tanstack.com/table/latest/docs/framework/angular/guide/sorting                                                                 | v9              | yes; live page                                                          |
| S16 | https://raw.githubusercontent.com/TanStack/table/v8.21.3/docs/guide/virtualization.md                                                  | 8.21.3          | yes; source read                                                        |
| S17 | https://api.github.com/repos/TanStack/table/contents/examples/angular/sorting?ref=%40tanstack/angular-table%409.3.2                    | 9.3.2           | yes; directory listing                                                  |
| S18 | https://raw.githubusercontent.com/TanStack/table/v8.21.3/docs/framework/angular/angular-table.md                                       | 8.21.3          | yes; source read                                                        |
| S19 | https://raw.githubusercontent.com/TanStack/table/v8.21.3/docs/framework/angular/guide/table-state.md                                   | 8.21.3          | yes; source read                                                        |
| S20 | https://raw.githubusercontent.com/TanStack/table/%40tanstack/angular-table%409.3.2/docs/guide/sorting.md                               | 9.3.2           | yes; 404; no core copy of the feature guides in v9                      |
| S21 | https://raw.githubusercontent.com/TanStack/table/%40tanstack/angular-table%409.3.2/docs/framework/angular/guide/custom-features.md     | 9.3.2           | yes; source read; plugin authoring guide with a 5-step recipe           |

## Template as observed

The order of sections in a feature guide, v9 Angular. v8 matches, except that it has no
Setup step and has an `## API` link after Examples [S3][S11][S14]:

1. `## Examples`: "Want to skip to the implementation?" followed by links to runnable
   examples.
2. `### <Feature> Setup`: `tableFeatures({ <feature> })` with the matching row model and
   functions, passed to `injectTable`.
3. `## <Feature> (Angular) Guide`
4. `### <Feature> State`: accessing, controlled, initial.
5. `### Client-Side vs Server-Side <Feature>`: manual (server-side), then client-side.
6. `### <Feature> Fns`: built-in functions, custom functions.
7. `### Customize <Feature>`: one `####` per option (disable, direction, removal,
   multi-mode with its sub-options).
8. Feature-specific sections: render UI, sub-rows, reset when data changes.
9. `### <Feature> APIs`: a prose list of table and column methods, grouped by purpose.
