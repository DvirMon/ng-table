# How does AG Grid document its table features — nav, page template, recipes, API reference, a11y?

**Date:** 2026-11-27 · **Depth:** standard

## Answer

AG Grid docs are **one page per concern, with live demos placed inline**. There is no separate
recipes section. A feature is a nav group: an "Overview" page, then sibling pages, one per
concern or variant [S3]. Each page follows the same rhythm: a heading, a few sentences of prose,
one live example, then a slice of the API table for just those options [S5][S13][S19].
The API reference is **written once in JSON** and shown in two places. Each feature page embeds
the rows it needs, and the central reference links back to the feature page [S29][S30][S31].
Keyboard behaviour is documented twice: the keys sit inline on the feature page, and a central
keyboard page repeats them per feature [S6][S9][S21]. Accessibility has one central page, and
feature pages have no accessibility section [S22]. For a headless library with Storybook demos,
the nav shape, the section rhythm and the single-source API carry over. The example widget,
the framework switches and the accessibility model do not.

## Method

- Version pinned: AG Grid docs **36.3.0** — from the live page frontmatter [S1]. Every page source
  was read at git tag `b36.3.0` (`.mdoc` source) instead of the rendered site. The rendered site
  gives WebFetch only the article body. It leaves out the nav, the table of contents and the
  example toolbar [S32].
- The page structure (headings, `gridExampleRunner` and `apiDocumentation` tags) comes from the
  `.mdoc` source. The UI of the example widget and the API tables comes from the docs-site
  component source at the same tag [S25]–[S30].
- Reliability: `.mdoc` headings are what the author wrote. The site may add a "Next/Previous"
  footer, a table of contents and badges, and none of that was seen (see Unverified).

## Evidence

### 1. Nav hierarchy

- Top level has six groups: Getting Started, AI Features, Layout & Styling, Charting, **Core
  Features**, **Advanced Features** [S3].
- Core Features holds Columns, Rows, Cells, Filtering, Selection, Editing, Updating Data, Overlays &
  Loading, Interactivity [S3].
- Advanced Features holds Row Grouping, Aggregation, Formulas, Pivoting, Tree Data, Master Detail,
  Accessories, Server-Side Data, Import & Export, State & Lifecycle, Performance [S3].
- A big feature is a group whose first child is titled "Overview" (Editing, Filtering, Row Grouping,
  Tree Data) [S3].
- A small feature is a single page inside a broader group: Row Sorting and Row Pagination sit under
  Rows; Column Sizing and Column Pinning sit under Columns [S3].
- Nesting goes up to 4 levels: Editing > Provided Cell Editors > Rich Select Editor > Customisation
  [S3].
- Selection uses a "variant pages + API Reference page" shape: Row Selection > Single Row / Multi-Row
  / **API Reference** [S3].
- A feature that crosses another gets a page in **both** groups: "Editing Groups" (`grouping-edit`)
  and "Hierarchy Selection" sit under Row Grouping, and "Tree Selection" sits under Tree Data [S3].
- Nav items carry `isEnterprise` and `frameworks` flags. `frameworks` filters an item per framework,
  for example NgZone appears for `angular` only [S3].
- The central reference has its own nav (`api-nav`), arranged by **object**, not feature:
  Grid (Options / Events / API), Column (Options / Column / Column Group / Events), Row (Row /
  Events), Typescript (Generics) [S4].

### 3. Editing pages (the example studied in depth)

- Editing has **10 pages** at the first level, plus 7 provided-editor pages and 2 Rich Select
  pages [S3]:
  Overview · Start / Stop Editing · Parsing Values · Saving Values · Edit Components · Provided Cell
  Editors · Undo / Redo Edits · Full Row · Validation · Batch Editing [S2][S3].
- The Overview page is short: Enable Editing, Conditional Editing, Editing Events, Row Grouping and
  Cell Editing. It has 2 examples, and an events table that lists all 7 editing events [S5].
- **Full-row editing has its own page, but it is small**: one example and two `###` headings
  ("Full Row Edit and Popup Editors", "Example: Full Row Edit") [S10].
- Full-row behaviour is **also covered on each page for another concern**: "Full Row Editing
  Validation" (with an `### Accessibility` subsection) on the Validation page [S11], and "Full
  Row Batch Editing" on the Batch page [S12].
- **Custom editors** live on "Edit Components": Custom Components, Selecting Components, Dynamic
  Selection, Custom/Dynamic Props, Popup Editor, Keyboard Navigation, Accessing Instances, API
  Reference. It has 5 examples [S8].
- The Edit Components API Reference changes with the framework: Angular shows
  `ICellEditorAngularComp` + `ICellEditorParams`, and React shows `CustomCellEditorProps` [S8].
- **Undo/redo has its own page**: Enabling, Shortcuts, API, Events, Example, Complex Objects. It has
  2 examples [S9].
- **Saving to an outside store is a section, not a page**: "Read Only Edit" on Saving Values
  (`readOnlyEdit` + `cellEditRequest`). It has 3 examples: Not Implemented / Row Data /
  Transactions [S7].
- No Editing page is named after server saving. The outside-store example the page names is a
  Redux store [S7].
- Batch editing (pending values, commit and cancel through the API) is an Enterprise page with 4
  examples and an `## API` section at the end [S12].

### 2. Per-feature page template

- Headings are `##` concern sections. In almost every one, the prose is followed by one
  `gridExampleRunner` [S6][S13][S15][S19].
- The first section is "Enabling X" or "Enable X" [S5][S9][S12][S14][S15][S17][S18].
- Options, API and events are **not** each a fixed section. They show up as embedded tables in one
  of two places:
  - next to the section that introduces them [S6][S13];
  - or as closing sections: "Pagination Properties / API / Callbacks / Events" [S19],
    "Undo / Redo API / Events" [S9], "API" [S12], "API Reference" [S8][S15][S17][S18].
- Sections on how the feature combines with other features come near the end: "Row Grouping and
  Cell Editing" [S5], "Pagination & Child Rows" [S19], "Row Selection with Enterprise Features"
  [S14].
- Pages named "Example: …" are headings too, for showcase demos with no prose of their own [S9][S19].
- **The Overview page of a big Enterprise feature has 3 parts**: "Enabling X" + a "Kitchen Sink"
  example + "API Reference" (the full options section embedded) [S17][S18].
- Row Selection's overview is thinner still: it has one example, and its links send readers to the
  variant pages [S14].
- No feature page studied has a top-level Accessibility section [S5][S6][S8][S9][S13][S19][S20].

### 4. API reference

- `{% apiDocumentation source="<object>/<file>.json" section="<feature>" names=[…] /%}` embeds a
  **filtered slice** of the central JSON into a feature page [S5][S6][S12][S13].
- `{% interfaceDocumentation interfaceName="…" names=[…] /%}` embeds a TS interface table
  [S11][S15][S16].
- A central page is one tag with no headings. For example, `grid-api` is
  `{% apiDocumentation source="grid-api/api.json" /%}` [S23]. Grid Options is the same: it shows
  the full `grid-options/properties.json` table [S24].
- Each JSON section carries `meta.page` (for example `{ name: "Cell Editing", url:
"./cell-editing/" }`) [S31]. On the central page this renders as "See <page> for more
  information." [S30].
- A property can carry `more: { name, url }`. For example, `cellEditor` links to `./cell-editors/`
  [S31]. It renders as a link next to that row [S29].
- Each property row shows: name + a permalink icon, type, default, description, the "Initial" badge
  (options set only at creation), options, and the required modules [S29].
- A row links its type to the interface when there is a `typeUrl`. Object types expand in place
  ("See more details about …") [S29].
- Selection has a dedicated **API Reference page** (`row-selection-api-reference`) with these
  sections: Configuration API (per mode) / Selection Events / Node Selection API / Grid Selection
  API [S16].

### 5. Accessibility and keyboard

- Central "Keyboard Interaction" page (`keyboard-navigation`), under Interactivity. Its sections
  include Navigation, **Groups, Editing, Selection**, Column Header Navigation, Custom Navigation,
  Tabbing into the Grid, Keyboard Events, Suppress Keyboard Events [S21].
- The keys are bullet lists made with `{% kbd %}` tags. The page has no key table [S21].
- Feature pages repeat their own keys inline: Start/Stop Editing (Enter, F2, Backspace, Esc, Tab)
  [S6]; Undo/Redo Shortcuts (Ctrl+Z, Ctrl+Y, and Cmd+Shift+Z on Mac) [S9].
- Custom editors get a "Keyboard Navigation" section on how to stop the grid from handling keys
  (stop propagation, or `suppressKeyboardEvent`) [S8].
- Central "Accessibility" page (`accessibility`), under Interactivity: conformance guidelines, High
  Contrast Theme, Keyboard, Screen Readers, ARIA Attributes, Customising for Accessibility, Customising
  ARIA Labels, **Known Limitations** [S22].
- The one accessibility subsection on a feature page is `### Accessibility` under Full Row Editing
  Validation [S11].

### Example widget (where the demo code is shown)

- Each `gridExampleRunner` opens on the **preview**. One footer button switches it between
  "Code" and "Preview" [S25].
- The code view lists the files as a **sidebar of buttons, not tabs**, with a "Hide files" / "Show
  files" button on narrow screens [S26].
- The only switch is the language: TypeScript/JavaScript for vanilla, and JavaScript/TypeScript for
  React. The framework comes from the page's own framework, chosen in the URL path [S27][S1].
- External actions: permalink to the example, "open in new tab", CodeSandbox, Plunker [S25][S28].

## Comparison

What carries over to a headless Angular library with Storybook-story demos. The "Transfers?"
judgements are inferences from the evidence; the evidence is tagged.

| AG Grid practice                                                                      | Transfers?     | Why                                                                                                                                                      |
| ------------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Feature = nav group; Overview page first, then one page per concern [S3]              | yes            | It is about structure, not about how the demos run                                                                                                       |
| Small features as single pages inside a broader group (Sorting under Rows) [S3]       | yes            | Keeps the nav flat while a feature is small                                                                                                              |
| A page for a crossed feature in both groups (`grouping-edit`) [S3]                    | yes            | Readers search from either side                                                                                                                          |
| Section = prose + one live example [S6][S13]                                          | yes            | `gridExampleRunner` becomes an embedded Storybook story (Canvas + source)                                                                                |
| Recipes as sections or sub-pages, never a separate "Recipes" area [S3][S7]            | yes            | "Read Only Edit" is the precedent: a store-backed recipe sits as a section of Saving Values                                                              |
| "Full row" covered on each page for another concern (Validation, Batch) [S11][S12]    | yes, with care | Avoids a giant variant page; costs discoverability. AG Grid still keeps a stub Full Row page [S10]                                                       |
| API slice embedded per page, generated from one source [S29][S31]                     | yes            | Generate from the library's TS declarations, not hand-written JSON                                                                                       |
| Central reference grouped by object (Grid/Column/Row) [S4]                            | partly         | A headless lib's objects are its injection points and `with-*()` features, not Grid/Column/Row                                                           |
| Back-links from reference to feature page (`meta.page`, `more`) [S30][S31]            | yes            | Cheap and bidirectional                                                                                                                                  |
| Keys inline on the feature page + central keyboard page per feature [S6][S9][S21]     | yes            | A headless lib owns key handling, so both places stay accurate                                                                                           |
| Central accessibility page; no accessibility section per feature [S22]                | **no**         | AG Grid renders and owns all the ARIA. A headless lib splits it with the consumer, so each feature page needs a "library sets / you must render" section |
| Iframe runner, Code/Preview toggle, file sidebar, CodeSandbox/Plunker [S25][S26][S28] | no             | Storybook supplies its own canvas, source panel and controls                                                                                             |
| Per-framework conditionals and the framework in the URL path [S8][S27]                | no             | Angular only                                                                                                                                             |
| "Provided Cell Editors" catalog (7 pages) [S3]                                        | no             | Headless: no shipped editors. The nearest match is a "build an editor" recipe page                                                                       |
| `isEnterprise` badges, "Kitchen Sink" overviews [S3][S17]                             | no / optional  | No tiers. A kitchen-sink story can still serve as an overview demo                                                                                       |

## Synthesis

- **Recipes vs reference**: AG Grid never splits the two. Every concern page is part reference, part
  recipe. The only extracted reference pages are the central object pages and the Selection API
  Reference. So the open question for this site is not "where do recipes go" but "how big may a
  concern page get before it splits" [S3][S16].
- **Variant placement is not consistent**. Selection gives each variant its own page (Single / Multi)
  [S3]. Editing gives full row its own page, then also scatters full-row sections across the other
  pages [S10][S11][S12]. Deciding one rule (variant = page, or variant = section on each concern)
  is a choice AG Grid did not make.
- **The Overview page's job differs between features**: Editing's is a real how-to (enable,
  conditional, events) [S5]. Grouping and Tree Data have only a demo plus the full API dump
  [S17][S18]. Row Selection's sends readers to the variant pages [S14]. Picking one job for every
  Overview is a decision AG Grid leaves open.
- **The API data source is the hinge**. AG Grid hand-maintains JSON with `meta.page` and `more`
  links [S31]. For this library, those links would have to come from doc comments or a sidecar
  map. The repo already treats `index.ts` as the only public surface, which is the natural source
  to generate from.

## Against

- AG Grid's model is tuned for a product that renders everything. A headless lib's main reader
  question is "what do I render, and what does the library give me". That question has no slot in
  AG Grid's template [S22].
- Pages with many sections and many inline iframes (Row Sorting has 7 examples [S13]; Multi-Row
  Selection has 8 [S15]) map to one Storybook embed each. Their load cost on a docs page was not
  measured.

## Not researched

- Filtering, Column Sizing, Cells, Updating Data (transactions) and Server-Side Row Model pages:
  seen through nav only.
- Other vendors' doc structure (MUI X, TanStack, PrimeNG) for a second opinion.
- The rendered page chrome: right-hand table of contents, previous/next links, search.
- This repo's existing `apps/site` docs conventions.

## Unverified

- Whether the rendered site adds a "Next/Previous" footer or a per-page table of contents. WebFetch
  of the live page returned the article body only [S32]. A browser view would confirm it.
- Whether property descriptions missing from the JSON (for example `editable: {}` [S31]) are filled
  from TS doc comments through the `_config_.codeSrc` key. This is an inference from the key name,
  not read from code.
- Whether the Grid Options page's Description column renders empty. A prior discovery run recorded
  that (see `~/.claude/discovery-sources.md`, 2026-09-18). This run did not re-check it at 36.3.0.
- The labels for the CodeSandbox and Plunker buttons: the components are only imported in
  `ExternalLinks.tsx` [S28], and their source was not read.

## Template as observed

Feature group (nav):

1. Overview: "Enabling X" + a main or kitchen-sink example + an events table or an embedded full API
   section
2. One page per concern or variant (start/stop, saving, custom components, undo, validation,
   variant modes …)
3. Optional "API Reference" page (when the API spans the variant pages, as in Selection)
4. Pages for crossed features listed under **both** features' groups

Feature/concern page (sections in order):

1. Short intro (prose, no heading)
2. `## Enabling X`: prose + example + an embedded slice of the options table
3. `## <Concern / variant>` × N: prose + one live example + an inline options/API slice;
   keyboard keys inline where relevant
4. `## Example: <name>`: showcase demos (optional)
5. `## <X> with <other feature>`: how it combines with other features
6. `## X Properties` / `## X API` / `## X Callbacks` / `## X Events`: closing embedded reference
   slices (or one `## API Reference`)
7. No accessibility section. Keyboard goes to the central Keyboard Interaction page (one section
   per feature), and ARIA goes to the central Accessibility page

## Sources

|     | Source                                                                                                                                               | Version | Verified                                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------- |
| S1  | https://www.ag-grid.com/angular-data-grid/cell-editing/                                                                                              | 36.3.0  | yes — live page; gave the version pin                                               |
| S2  | https://www.ag-grid.com/llms.txt                                                                                                                     | 36.3.0  | yes — fetched; `angular-data-grid/llms.txt` is 404                                  |
| S3  | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs-nav/nav.json                                   | b36.3.0 | yes — read; confirmed `isEnterprise`/`frameworks` flags                             |
| S4  | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/api-nav/nav.json                                    | b36.3.0 | yes — read                                                                          |
| S5  | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/cell-editing/index.mdoc                        | b36.3.0 | yes — source read                                                                   |
| S6  | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/cell-editing-start-stop/index.mdoc             | b36.3.0 | yes — source read                                                                   |
| S7  | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/value-setters/index.mdoc                       | b36.3.0 | yes — source read; showed that saving to an outside store is a section, not a page  |
| S8  | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/cell-editors/index.mdoc                        | b36.3.0 | yes — source read                                                                   |
| S9  | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/undo-redo-edits/index.mdoc                     | b36.3.0 | yes — source read                                                                   |
| S10 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/cell-editing-full-row/index.mdoc               | b36.3.0 | yes — source read; showed the Full Row page is a stub with 1 example                |
| S11 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/cell-editing-validation/index.mdoc             | b36.3.0 | yes — source read                                                                   |
| S12 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/cell-editing-batch/index.mdoc                  | b36.3.0 | yes — source read                                                                   |
| S13 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/row-sorting/index.mdoc                         | b36.3.0 | yes — source read                                                                   |
| S14 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/row-selection/index.mdoc                       | b36.3.0 | yes — source read                                                                   |
| S15 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/row-selection-multi-row/index.mdoc             | b36.3.0 | yes — source read                                                                   |
| S16 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/row-selection-api-reference/index.mdoc         | b36.3.0 | yes — source read                                                                   |
| S17 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/grouping/index.mdoc                            | b36.3.0 | yes — source read                                                                   |
| S18 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/tree-data/index.mdoc                           | b36.3.0 | yes — source read                                                                   |
| S19 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/row-pagination/index.mdoc                      | b36.3.0 | yes — source read                                                                   |
| S20 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/column-pinning/index.mdoc                      | b36.3.0 | yes — source read                                                                   |
| S21 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/keyboard-navigation/index.mdoc                 | b36.3.0 | yes — source read; page title is "Keyboard Interaction", not the nav label          |
| S22 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/accessibility/index.mdoc                       | b36.3.0 | yes — source read                                                                   |
| S23 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/grid-api/index.mdoc                            | b36.3.0 | yes — source read                                                                   |
| S24 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/grid-options/index.mdoc                        | b36.3.0 | yes — source read                                                                   |
| S25 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/components/example-runner/components/ExampleRunner.tsx      | b36.3.0 | yes — source read                                                                   |
| S26 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/components/example-runner/components/CodeViewer.tsx         | b36.3.0 | yes — source read; corrected the guess of "file tabs": the files are a sidebar list |
| S27 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/components/example-runner/components/CodeOptions.tsx        | b36.3.0 | yes — source read; the only switch is the language, there is no framework switch    |
| S28 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/components/example-runner/components/ExternalLinks.tsx      | b36.3.0 | yes — source read; no StackBlitz                                                    |
| S29 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/components/reference-documentation/components/Property.tsx  | b36.3.0 | yes — source read                                                                   |
| S30 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/components/reference-documentation/components/Section.tsx   | b36.3.0 | yes — source read                                                                   |
| S31 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/api-documentation/column-properties/properties.json | b36.3.0 | yes — read the `editing` section                                                    |
| S32 | https://www.ag-grid.com/angular-data-grid/cell-editing-full-row/                                                                                     | 36.3.0  | yes — live page; the fetch gives no nav, table of contents or widget chrome         |
