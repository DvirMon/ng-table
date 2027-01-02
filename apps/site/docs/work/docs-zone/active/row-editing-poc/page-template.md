# Proposed feature-page template and menu hierarchy

Built from three discovery reports in `apps/site/docs/discovery/`:
`ng-primitives-docs-template.md`, `tanstack-table-docs-structure.md`, `ag-grid-docs-structure.md`.
Status: proposal, not decided.

## What the three references do

|                     | ng-primitives                                                           | TanStack Table                                | AG Grid                                       |
| ------------------- | ----------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------- |
| Pages per feature   | 1                                                                       | 1 guide (+1 API page in v8)                   | Overview + one page per concern (editing: 10) |
| Fixed section order | Yes, same H2s on every page                                             | Yes, "Setup" first                            | Loose: intro, Enabling, concerns, API slices  |
| Recipes             | `## Examples`, one `###` per scenario                                   | Separate Examples section, linked from guides | Inline, prose then one live demo per concern  |
| API                 | `## API Reference`, one `###` per directive, tables generated from code | Split by object: Table, Column, Row           | Slice embedded at the end of each page        |
| Accessibility       | `## Accessibility` last, with `### Keyboard Interactions`               | None                                          | Central pages only                            |

## Constraint from the site design

`Content Model.md`: the nav has two levels (section, entry). The sidebar has no expand/collapse,
so a feature cannot have sub-pages. Consequences:

- One entry per feature. AG Grid's "page per concern" is not available.
- Recipes live on the feature page: `## Recipes`, one `###` per recipe. The TOC shows H2 and
  H3, so each recipe is reachable from the right-hand list (same as ng-primitives `## Examples`).
- A feature that outgrows one page gets a second flat entry, e.g. "Row Editing" and
  "Row Editing Recipes".

## Feature page template

Fixed order. `?` = only when there is content. Same H2 names on every feature page.

```
eyebrow            section label
# <Feature>
lede               one paragraph

## Import          the minimal import: createTable + withX
## Usage           the minimal working setup: data, trackBy, columns, withX()
## Recipes         ### one per task or variant (e.g. Live table, Gated table, With sorting)
                   each recipe is a preview-window: Preview tab, Source tab, copy button
## API Reference
   ### Config      options table
   ### Members     state exposed on the table
   ### Updaters    one table: name, effect, no-op rule
   ### Types
## Styling         data-* attributes and CSS custom properties  (?)
## Accessibility   ### Keyboard, ### ARIA, ### Focus  (?  omitted until written)
## Limitations     last: what the feature does not do
```

Rules:

- The H2 list is identical on every feature page. Feature-specific structure ("Choose your
  shape", variants, combinations with other features) goes inside Recipes as H3s, never as a
  new H2.
- Recipes use the existing `preview-window` component (tab-switcher + code-block + copy button),
  not bare code blocks. A recipe without a live demo shows the Source tab only.
- Tables under API Reference are generated from source, not typed by hand (ng-primitives does
  this). Hand-typed tables drift, as the row-editing review showed.
- Accessibility is a real section, not a placeholder. Omit it until it has content.
- Every feature page has the same Import, Usage, API Reference names so the sidebar, TOC and
  search feel identical across features.

## Menu hierarchy

```
Overview
Getting Started      Introduction, Installation, First Table, Building a Custom Feature
Features             Sorting, Filtering, Grouping, Selection, Expansion, Tree, Row Editing, ...
Columns              Column Metadata, Data-Derived, Ownership Model, ...
Guides               Accessibility, Styling & Tokens, Virtual Scroll
```

This replaces the layer-based seed tree ("State Layer" / "UI Layer"), which gave two
"Sorting" pages. Consumers think in features, not layers; a feature page covers state and UI
together.

## Decisions needed

1. Group by feature (above) instead of by layer (current Content Model seed)? Recommended: yes.
2. Keep API Reference as an H2 on each page, or a separate API Reference page per feature?
   Recommended: H2 on the page until a page is too long.
3. Generate API tables from source in stage 1, or hand-write them first and generate later?
