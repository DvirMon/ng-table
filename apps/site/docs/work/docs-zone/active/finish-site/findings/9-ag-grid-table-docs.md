# 9. AG Grid study: how a table library documents a table

Step 7c. Rendered AG Grid Angular docs, version 37.0.0, read on 2027-01-02.
30 pages at 1440 wide, 5 of them again at 390.

- `shot:x` means `findings/ag-grid-shots/x.png` (git-ignored).
- `ag:x` means `https://www.ag-grid.com/angular-data-grid/x/`.
- `lib:x` means `libs/table/x` on `origin/main`.
- Page structure claims also rest on the extracted headings of each page (scratchpad JSON).

## Summary

The table-specific lessons, strongest first:

1. **Row identity needs a visible place.** AG Grid states in one table what breaks without row
   ids (`ag:data-update-row-data`). We require `trackBy` and should say what is keyed by it.
2. **Combining features needs one page.** AG Grid spreads it over each feature page. We already
   have the facts (`lib:guide/mistakes.md`, "Feature compatibility") and should publish them.
3. **Server data needs one page.** Loading, empty, error and retry are table questions. With a
   headless library they are the reader's markup, so silence costs more.
4. **One small effect per demo, with one shared dataset.** Say under the heading what to try.
5. **Accessibility splits into "the grid does" and "you do"** (`ag:accessibility`,
   shot:accessibility-1440-configure). Our split is larger, so make it a fixed table.

No settled decision looks wrong. Decision 4 needs two more entries under Guides.

## Where the rendered pages differ from earlier discovery

Earlier file: `apps/site/docs/discovery/ag-grid-docs-structure.md` (36.3.0, source read).

| Earlier claim                                                         | Rendered 37.0.0                                                                                                                                                                                      |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accessibility page: high contrast, ARIA attributes, known limitations | Rewritten: conformance target (WCAG 2.2 AA), a published conformance report, what the grid does by default, how it is tested, options to turn on, and "Your Application's Part" (`ag:accessibility`) |
| "AG Grid's template has no slot for what the consumer must do"        | No longer true on the accessibility page, which has that slot. Feature pages still have none                                                                                                         |
| Row Sorting has 7 examples                                            | 9 live demos (`ag:row-sorting`)                                                                                                                                                                      |
| Keys are prose and key caps, no key table                             | Confirmed (shot:keyboard-navigation-1440-top-body)                                                                                                                                                   |
| Demo code view has a file sidebar and a Code/Preview switch           | Confirmed (shot:row-sorting-1440-code-view)                                                                                                                                                          |

The TanStack file was not re-checked on rendered pages.

## 1. Concept order before features

- Quick Start teaches install, module registration, import, then rows and columns together,
  then the component, then one live example (`ag:getting-started`).
- "Key Features" then tours showing data, working with data and styling, with a demo after
  each group (`ag:key-features`, shot:key-features-1440-full).
- The menu puts Columns before Rows before Cells, then Filtering, Selection, Editing,
  Updating Data, Overlays and Loading (shot:data-update-row-data-1440-top).
- Columns: definition, shared defaults, data types, reusable column types, changing columns
  (`ag:column-definitions`).
- Rows and identity: provide data, update it, give each row an id, then the row object
  (`ag:row-ids`).
- Data flow (replacing data, transactions, high frequency) comes **after** editing
  (`ag:data-update-row-data`).
- Saved state and performance sit far down, under Advanced Features (`ag:grid-state`).
- Client or server row model is a late choice in the menu, under Server-Side Data
  (`ag:row-models`, `ag:server-side-model`).

For us: our "Core" order (Table, Columns, Rows and rendering, Writing rows) covers rows,
columns, identity and data flow **before** features. That is earlier than AG Grid, and right
for a headless library: nothing draws until the reader writes the loop. Keep it. "Table" should
teach: the data signal, `trackBy`, columns, the store of signals, features as arguments.

## 2. Feature pages in depth

| Feature   | Pages                                  | Demos                                | Block order                                                                                                                                                     |
| --------- | -------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sorting   | 1                                      | 9                                    | enable and per-column off, custom compare, multi, animation, order cycle, absolute, missing values, API, locale, post-sort                                      |
| Filtering | overview + one page per filter type    | overview 0 (pictures); text filter 5 | overview: the filter kinds. Text: enable, parameters, formatter, matcher, model, options, values, applying, data updates                                        |
| Selection | overview, single, multi, API reference | overview 1; multi 8                  | multi: enable, then one H2 per option (checkboxes, row numbers, selectable rows, select all, checkbox column, click selection, forced checkboxes, no Ctrl), API |
| Grouping  | overview + concern pages               | overview 1 ("Kitchen Sink")          | all-in demo, enable, full API                                                                                                                                   |
| Editing   | overview + concern pages               | overview 2                           | enable, conditional, events, with grouping                                                                                                                      |

Sources: `ag:row-sorting`, `ag:filtering-overview`, `ag:filter-text`, `ag:row-selection`,
`ag:row-selection-multi-row`, `ag:grouping`, `ag:cell-editing`.

How an option gets its own demo (shot:row-sorting-1440-api-table,
shot:row-sorting-1440-demo):

- H2 named after the behaviour, not the property.
- A short sentence, a minimal config snippet, the option's API row.
- A bullet list of what to look at in the demo.
- A demo that already starts in the interesting state (sorted on load, groups open).

Splitting: a feature splits by mode (single or multi row) or by concern (save, validate,
undo). Small features stay one page even when long: Sorting is about 15,500 px at 1440 and
21,700 px at 390, with no on-page contents list seen at 1440. That is too long to copy.

## 3. Demos of data

| Topic            | What was seen                                                                                                                                                                                                                         |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dataset          | One realistic set (Olympic results: athlete, age, country, year, date, sport, medals) reused across sorting and selection, with gaps in values. Three cars with make, model and price for basics (shot:data-update-row-data-1440-top) |
| Size             | Enough rows to scroll inside the box. Row counts were not measured                                                                                                                                                                    |
| Columns          | 6 to 8 visible, more by sideways scroll                                                                                                                                                                                               |
| Height           | Fixed per demo, mostly 500 px (260 to 630). Same height at 390, width 342                                                                                                                                                             |
| Scrolling        | The grid scrolls inside its box. The page itself did not scroll sideways at 390                                                                                                                                                       |
| Controls         | Plain buttons, a checkbox or a select above the grid; a console panel below for events (shot:server-side-model-retry-1440-demo)                                                                                                       |
| Loading          | Skeleton rows or an overlay (`ag:loading-rows`, shot:loading-rows-1440-demo)                                                                                                                                                          |
| Empty            | Separate built-in messages for "no rows" and "nothing matches the filter" (`ag:overlays-overview`)                                                                                                                                    |
| Server delay     | A fake server inside the example, which logs its queries to the console                                                                                                                                                               |
| Errors           | A "Make Loads Fail" checkbox and a "Retry Failed Loads" button (`ag:server-side-model-retry`)                                                                                                                                         |
| Code             | Code replaces the preview in the same box; files listed at the left; inner scroll (shot:row-sorting-1440-code-view)                                                                                                                   |
| Framework switch | One per page, at the top, not per demo                                                                                                                                                                                                |
| Open elsewhere   | Link to the example, new tab, CodeSandbox, Plunker, plus a "Uses:" line of packages and modules                                                                                                                                       |
| Showcase         | A separate demo page with four business themes, a data size picker (1,000 rows by default) and a theme picker (`https://www.ag-grid.com/example/`, shot:example-1440-top)                                                             |

## 4. Table-only topics

"Need" is about our site. Nothing here proposes a page for a missing feature.

| Topic                                    | AG Grid                                                                                   | Our library                                                                                                                                                                          | Need                                                                                                            |
| ---------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Combining features, order of work        | A closing section per feature ("with grouping", "with pagination")                        | Pipeline: filter, group, sort. Render: group, tree (`lib:guide/custom-feature.md`, Stages). Conflicts table (`lib:guide/mistakes.md`)                                                | **Page**, "Combining features" under Guides, plus a short section on feature pages                              |
| Client or server data                    | "Row models", a section of the menu, mostly paid                                          | `withSorting({ manual })`, `withFiltering({ manual })`, `sortChanged`, `filters().criteria()`, lazy tree children (`lib:guide/sorting.md`, `filtering.md`, `tree.md`). No pagination | **Page**, "Server data" under Guides                                                                            |
| Row identity                             | Own section plus a with/without table                                                     | `trackBy` required; selection, open rows and drafts use row ids (`lib:guide/getting-started.md`, `selection.md`)                                                                     | **Section** on the Table page, with that table                                                                  |
| Save and restore a view                  | One serialisable object, `getState`/`setState`, versioning (`ag:grid-state`)              | No single state object. Parts exist: `setSorting`, `initialSelection`, `tree` and `grouping` `initial`, column writes, filter values                                                 | **Section**, not a page, named "Start from saved values". List what each feature accepts. Do not imply one call |
| Performance, large data                  | Virtualisation, massive row count pages (`ag:dom-virtualisation`, `ag:massive-row-count`) | No virtualisation or pagination (`lib:guide/index.md`)                                                                                                                               | **Line** in Table limitations. The paging example stays with Custom features and is labelled basic              |
| Column typing                            | Inferred and named data types (`ag:column-definitions`)                                   | `createColumns` types each column's value, with `accessor` (`lib:src/api/create-columns.ts`)                                                                                         | **Section** on Columns                                                                                          |
| Events                                   | Events reference by object, plus tables in pages                                          | Observables such as `sortChanged`, `selectionChanged`, `.changed`; directives have no outputs (`lib:guide/mistakes.md`)                                                              | **H3 "Events"** inside each API section                                                                         |
| Edge cases                               | Own sections (missing values in sorting)                                                  | Empty placement via `sortNulls`; filtering keeps hidden rows selected; removed rows drop; group rows not selectable                                                                  | **Limitations** and recipes, as now                                                                             |
| Empty, loading, error                    | Own menu group                                                                            | Nothing shipped; reader's markup                                                                                                                                                     | **Section** in "Server data", plus empty and no-match in "Rows and rendering"                                   |
| Pinning, resizing, export, pivot, charts | Many pages                                                                                | Not provided                                                                                                                                                                         | None. Keep the one "Not provided" line                                                                          |

## 5. How the API is documented

- Both places. Feature pages embed the rows for their own options; reference pages list all.
- The reference entry is by **object**: Grid, Columns, Rows, TypeScript, each with options,
  events and methods (`ag:reference`).
- The full options page is one list in about 40 groups, about 55,500 px at 1440 and 92,800 px
  at 390 (`ag:grid-options`, shot:grid-options-390-top). Column options: 24 groups
  (`ag:column-properties`).
- A row shows name with a link anchor, type, default, description, and a button to expand the
  type (shot:row-sorting-1440-api-table).
- Finding by name: site search (Ctrl K) or the browser's find on the long page. No filter box
  on the reference page was seen.

For us: keep API in the feature page. Our surface is 182 entries, so a full reference page is
not needed at launch. What is needed: an anchor per symbol and search that finds symbol names.
Whether our search index covers table rows was not checked.

## 6. Accessibility and keyboard

- One keyboard page for the whole grid, sections by context (navigation, groups, editing,
  selection, header), with key caps in prose (shot:keyboard-navigation-1440-top-body).
- Feature pages name their keys inline (`ag:row-sorting` for Shift and Ctrl;
  shot:row-selection-multi-row-1440-demo for Space).
- The accessibility page states a target, what is on by default, what to turn on and why (each
  with its success criterion), and what the application must do
  (shot:accessibility-1440-configure). It ends with a demo of an accessible grid.

For us (`lib:src/directives`):

| The library sets                                                                                                                                                            | You set                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `grid` or `treegrid` role, row and column counts and indexes, cell roles, one Tab stop, arrow, Home, End and page keys, `aria-level` and `aria-expanded` for tree and panel | Accessible name, `aria-sort`, `aria-selected` and `aria-multiselectable`, header buttons, checkbox labels, sort glyphs hidden from readers, loading and empty announcements |

Form: the central Accessibility guide holds this table and a key table grouped by context. A
feature page repeats only its own rows. Do not claim a conformance level: we have no report.

## 7. What to avoid

- One page per option value or filter type. Our features are smaller.
- Full option dumps tens of thousands of pixels long.
- Pages with 8 or 9 full-height demos. Cap a page at about 5; put the rest as code recipes.
- A console panel as the way to show an event. Show the value on screen beside the table.
- Four-level menus.
- Bullet list of keys scattered with no table.
- A "Kitchen Sink" demo as the first thing on a page: it teaches nothing about the switch.
- Paid-only (marked "e" in the menu): the whole server-side row model including retry, row
  grouping, pivoting, cell selection, master detail and tool panels
  (shot:server-side-model-retry-1440-demo, shot:grouping-1440-top). Client-side loading rows,
  sorting and text filtering run on community modules.

## 8. The headless difference

Patterns that fail for us:

- **Config-only snippets.** Their few lines give a working feature. Ours change nothing on
  screen until the template changes. Every Usage block needs the TypeScript **and** the markup.
- **"Enabled by default".** Nothing is on until a `with*()` is passed and a control is drawn.
- **Built-in overlays, menus, editors, themes.** Their pages for these have no equivalent.
  Ours: "what the library gives you, what you render" and `data-*` attributes.
- **Accessibility as a product property.** Ours is shared with the reader.

Where TanStack's approach fits better
(`apps/site/docs/discovery/tanstack-table-docs-structure.md`):

- A "Setup" block that is just the feature registration, which maps to `with*()`.
- One guide per feature, with a client or server subsection where a manual mode exists.
- Its gap: no accessibility, keyboard or styling text. Take AG Grid's split there.

## Result

### Feature page forms

"ng-primitives form" is `8-ng-primitives-visual.md` section 4.4. Order follows `page-order.md`.

| Block                        | ng-primitives form                              | AG Grid pattern                               | What we do, and why                                                                                                  |
| ---------------------------- | ----------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Header                       | eyebrow, H1, one-line lede, optional "Requires" | title and lede                                | Keep. "Requires" comes from the compatibility table                                                                  |
| Hero demo                    | above the fold, Preview/Source                  | none, or a late one                           | Keep. Rows must be visible before code                                                                               |
| Import / Setup               | import block                                    | "Enable X" first                              | Keep. Show `createTable(..., withX())`                                                                               |
| Usage                        | template snippet                                | config snippet                                | Change rule: TypeScript and markup together (headless)                                                               |
| Schema                       | optional                                        | per-column options                            | Keep, optional                                                                                                       |
| Client or server             | none                                            | separate row-model section                    | Add optional H2 "Server side" where `manual` exists (sorting, filtering; tree lazy children), linking the guide page |
| Recipes / Examples           | H3: sentence, demo                              | H2 per behaviour, bullets on what to look for | Add to `demos.md`: one sentence saying what to try; demo starts in the interesting state                             |
| With other features          | optional                                        | closing section                               | Add optional H2 before API, only for real interactions                                                               |
| API                          | H3 per symbol, tables                           | rows inline, beside the text                  | Keep one API section. Add "Events" H3 and anchors. Recipes link to rows instead of repeating                         |
| Styling                      | optional                                        | separate pages                                | Keep optional: `data-*` attributes                                                                                   |
| Accessibility                | Key / Action table                              | central page, keys inline                     | Keep, as two short tables: "The library sets / You set" and keys                                                     |
| Limitations                  | optional                                        | notes and info boxes                          | Keep                                                                                                                 |
| Contents list, previous/next | yes                                             | contents list not seen at 1440                | Keep. It is what makes a long page usable                                                                            |
| Source view                  | tabs, capped height                             | file list, capped, in place of preview        | Keep decision 6                                                                                                      |

### Menu (decision 4)

- Add under Guides: **Combining features** and **Server data**. Order: Styling, Accessibility,
  Combining features, Server data, Custom features, resources.
- "Server data" moves from `gaps.md` "Extra guides missing, later" to launch.
- No new Core or Features entries. Row identity and saved values are sections.
- Remove nothing.

### Demo rules for table data

1. One shared dataset and row type across feature demos; a small variant only for tree.
2. Realistic and fixed: no random values. Include an empty value, a tie, a long string, a date
   and a number column.
3. 8 to 12 rows and at most 6 columns, enough for sort and filter to be seen.
4. The table scrolls sideways in its own box at 390. Give the canvas a stable minimum height so
   filtering does not move the page.
5. One behaviour per demo, started in a state that shows it.
6. Show state on screen (selected count, current sort, filter criteria), not in the console.
7. Every filtering demo shows a "no matches" row. Every server demo shows loading, failed and
   retry, driven by the decision 5 switch.
8. Each demo names its accessible name and sets the ARIA in the "You set" column.

Rule 1 differs from the current `demos.md`, which gives each recipe its own mock file. A shared
mock needs one sentence there, and the shared file has to appear in the Source tabs.

## Decisions affected

| Decision                                                         | Result                                                                                                                          |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 1. Rename first                                                  | Unchanged                                                                                                                       |
| 2. Generate pages from Markdown                                  | Unchanged. Key tables and "You set" tables are plain Markdown tables                                                            |
| 3. One source for site and guide                                 | Unchanged. The compatibility table already lives in the guide, so "Combining features" has a source                             |
| 4. "Core" section                                                | **Small addition:** two Guides entries (above). The four sections and Core order stand                                          |
| 5. "Fail next request" switch                                    | Unchanged. AG Grid's retry demo uses the same idea. Add: the demo shows a retry action                                          |
| 6. One tab per file                                              | Unchanged. AG Grid also caps the code area and lists files                                                                      |
| 7. Who draws frames (open)                                       | Unchanged recommendation (split). The demo window frame should include the fail switch and a table that scrolls sideways at 390 |
| 8. Wait for npm (open)                                           | Unchanged                                                                                                                       |
| 9. Host and address (open)                                       | Unchanged                                                                                                                       |
| 10. No drawn artwork (open)                                      | Unchanged                                                                                                                       |
| API tables in the feature page                                   | Unchanged                                                                                                                       |
| No examples gallery                                              | Unchanged. The home page live table covers the showcase role                                                                    |
| Menu depth two levels                                            | Unchanged                                                                                                                       |
| `page-order.md` (gap "Three versions of the feature page order") | Add optional "Server side" and "With other features" to the proposed fix, beside Styling                                        |

## Unverified

- Right-hand contents list, previous/next links and search results on AG Grid: not seen at
  1440 in the shots; wider screens and the search box were not tried.
- Row counts of AG Grid demos. Demo interactions were not driven except opening one code view.
- Rows that hit the 30,000 px scroll limit of the capture script may have unloaded demos.
- Several pages answered with HTTP status 202 and still rendered in full.
- `ag:row-models` has only a top screenshot.
- Whether `aria-rowindex` and `aria-rowcount` are right for a header row and for a
  consumer-paged table (`lib:src/directives/ngp-table-row.directive.ts` binds index + 1).
- Whether "Start from saved values" works as listed in one table; no example composes it.
- Which of the "You set" items the guide already states beyond `aria-sort` and selection.

## Gaps

- No page explains feature order and conflicts on the site; facts are in
  `lib:guide/mistakes.md` and `custom-feature.md`. Blocks the "Combining features" page: none.
- No page covers server data, loading, empty or errors; `lib:guide/index.md` lists none.
  Blocks server filtering and grouping demos having a home.
- No shared demo dataset rule (`.claude/skills/docs-page/references/demos.md`). Blocks porting
  demos consistently.
- `demos.md` still says render rows carry no fields (already in `gaps.md`). Blocks new demos.
- Row identity is one table cell in `lib:guide/getting-started.md`. Blocks the Table page.
- Search by symbol name was not checked against API table rows. Blocks finding an option.
