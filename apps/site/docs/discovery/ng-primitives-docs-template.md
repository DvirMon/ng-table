# How does the ng-primitives docs site structure its pages?

**Date:** 2026-11-27 · **Depth:** standard

## Answer

`ng-primitives.com` does not resolve. The site lives at
`angularprimitives.com` [S1]. Each page is a Markdown file
(Analog). Nav groups come from folders, and items within a
group are ordered by a frontmatter `order` field [S5][S6].
Every primitive page follows the same skeleton: an H1 with a
GitHub source icon, then a live example, then
`Import → Usage → Reusable Component → Schematics → Examples →
API Reference → (Styling/Animations) → Global Configuration →
Accessibility` [S7][S8][S9][S10][S11][S12][S13].
API tables are not written by hand. Small custom tags render
them from a generated JSON file of the API. Only data
attributes and CSS variables are typed into the Markdown
[S15][S16][S17][S18]. Their Table page is a "why we don't ship
one" note that points to TanStack Table, so there is no table
docs page to copy [S14].

## Method

- Version pinned: `ng-primitives@0.132.0`, `gitHead`
  `c6a35b3cae45e36146ee021a6851c0da94410858`, from
  `registry.npmjs.org/ng-primitives/latest` [S2]. All source
  reads use that commit. Frontmatter `sourceUrl` values point at
  the `next` branch, so the "view source" links on the live site
  are unpinned [S7].
- Docs source: `apps/documentation/src/app/` (Analog,
  `@analogjs/platform:vite`) [S3][S4]. Directory listings came
  from `api.github.com/.../contents`. File bodies came from
  `raw.githubusercontent.com` at the pinned commit. All read on
  2026-11-27.
- Live site: fetched `/getting-started/introduction` and
  `/primitives/tabs`. The custom tags are rendered in the
  browser. The fetched HTML shows headings and prose, but no
  example widget, no API tables and an empty "On this page" list
  [S1][S19]. **So the API-table and example claims rest on
  component source, not on the rendered page.**
- Reliability: the WebFetch summary of `accordion.md` first put
  `<docs-snippet>` after the API Reference section. A targeted
  re-read showed it sits under `## Reusable Component`, like on
  every other page [S10]. The other heading orders come from the
  structure-only extracts and were not re-checked line by line.

## Evidence

### 1. Left nav

- Four groups, fixed order:
  `['Getting Started', 'Primitives', 'Interactions', 'Utilities']`
  (hardcoded array) [S5].
- Group = first folder under `pages/(documentation)/`,
  converted to title case. Items are discovered from the files,
  not from a hand-written list [S5][S6].
- Items sort by frontmatter `order` ascending. A page with no
  `order` gets `Infinity` [S5].
- Getting Started pages carry `order` + `icon`
  (`introduction` 1, `get-started` 2, `styling` 3, `usage` 4)
  [S20][S21][S22][S23].
- Primitive pages have no `order`, so the list is effectively
  alphabetical by filename [S7][S5].
- Entry = plain text `name` from frontmatter. No badges and no
  New/Beta/Deprecated field exists. Only `name`, `order` and
  `icon` are read [S5].
- Live group contents: Getting Started (6: Introduction,
  Get Started, Styling, Usage, llms.txt, MCP), Primitives (45),
  Interactions (5: Focus Visible, Focus, Hover, Move, Press),
  Utilities (4: Autofill, Date Adapter, Focus Trap,
  Visually Hidden) [S1].
- Primitive layout shows a small uppercase "Primitives" label
  above the H1 [S24][S19].

### 2. Per-primitive page template

- Frontmatter is always
  `title: '<Name> | Angular Primitives'`, `name`, `sourceUrl`
  [S7][S8][S9][S10][S11][S12].
- `# <Name>`, then the description paragraph, then
  `<docs-example name="<slug>">` before the first H2. The live
  example comes first, above Import [S7][S8][S12].
- H1 gets a code icon on the right edge, linking to `sourceUrl`
  (`aria-label="View source code on GitHub"`) [S25].
- Every heading with an `id` (H1 to H6) gets a chain-link
  anchor [S26].
- `## Import` = one sentence + one TS import line [S9].
- `## Usage` = "Assemble the … directives in your template." +
  one template snippet [S9][S27].
- `## Reusable Component` = one sentence +
  `<docs-snippet name="<slug>">` [S27][S10].
- `## Schematics` > `### Options` = a bullet list
  (`path`, `prefix`, `component-suffix`, `file-suffix`,
  `styles`, deprecated `example-styles`) for
  `ng g ng-primitives:primitive <name>`. A list, not a table
  [S12][S19].
- `## Examples` > one `### <Variant>` per scenario. Leaf
  primitives have 1 (Switch, Checkbox: form-field example);
  composites have many (Menu 12, Select 9) [S7][S9][S8][S11].
- `## API Reference` > one `### Ngp<Directive>` per directive,
  in assembly order (root first) [S8][S7][S10][S11].
- Optional H2s after API Reference: `## Styling` (Menu:
  `position: fixed` note) and `## Animations` (CSS vars +
  `data-enter`/`data-exit`) [S8][S28][S10].
- `## Global Configuration` > `### Ngp<Name>Config` >
  `<api-reference-config>`. Present on Switch, Tabs, Menu,
  Select and Accordion; absent on Checkbox and Button
  [S7][S27][S8][S11][S10][S9][S12].
- `## Accessibility` is always last [S7][S8][S9][S10][S11][S12].
- Right-hand TOC: heading "On this page". It collects only
  `h2, h3` from `[data-page-content]` and indents H3. It
  highlights the current section on scroll (140 px offset; the
  last section is forced active at the bottom of the page). It
  is hidden below the `xl` breakpoint [S29][S30].
- Page footer: Previous / Next links
  (`aria-label="Page navigation"`) [S31].

### 3. API reference format

- Per directive, in order: `<api-docs>`, then
  `<api-reference-props>`, then optional
  `<api-reference-attributes>`, then optional
  `<api-reference-css-vars>` [S8][S27].
- `<api-docs>` renders the description paragraph plus a
  bullet list: `Selector:` and `Exported As:` [S15].
- Props table columns: **Prop | Type | Default** plus an
  unlabelled expand caret. Each row expands to show
  Name/Description/Type/Default [S16].
- Inputs and outputs share one table with no visible divider.
  Outputs show Default "—". "required" and "output" appear only
  in the row `aria-label` [S16].
- Props data =
  `import('../../api/documentation.json')`, keyed by directive
  name. Shape: `inputs[] {name,type,description,isRequired,defaultValue?}`,
  `outputs[] {name,type,description}` [S17].
- The `api-extraction` Nx target builds it. `build`, `serve`
  and `llms` all depend on that target [S4].
- Data-attribute table columns: **Attribute | Description |
  Value**. The Value column appears only when at least one row
  has a `value`. No caption [S18].
- Data attributes are written by hand in Markdown:
  `<api-attribute name="data-orientation" description="…" value="horizontal | vertical" />`
  [S27].
- CSS-variable table columns: **CSS Variable | Description**.
  Written by hand as `<api-css-var name="--ngp-…" />` [S32][S8].
- Config table columns: **Prop | Type | Description**. The
  default is shown inside the Type cell as `= <default>` [S33].
- Interaction and utility pages use a plain Markdown table
  (`| Attribute | Description |`) under `#### Data Attributes`,
  not `<api-reference-attributes>` [S34][S35].

### 4. Examples

- `<docs-example name>` = live preview +
  **Preview | Source** toggle, copy icon, and an
  "Open in StackBlitz" button [S36][S37].
- Preview panel: bordered, at least 280 px tall, content
  centred, rendered through `ngComponentOutlet` [S37].
- Style variants are found by filename: `<name>.example.ts` →
  "Example CSS"; `<name>.<style>.example.ts` → e.g. "Tailwind".
  "Unstyled" is created from the CSS file by stripping its
  `styles` with a regex [S36].
- Variant picker = a `<select>`
  (`aria-label="Select example style"`), shown only when there
  is more than one style and hidden below `sm`. The choice is
  saved in `localStorage` under `ngp-example-style` [S36][S37].
- Source is one file (no .ts/.html/.css tabs). It is formatted
  with Prettier and highlighted with Shiki (`angular-ts`) [S36].
- `<docs-snippet>` = a separate wrapper-component viewer with
  one tab per file, read from
  `apps/components/src/app/pages/reusable-components/<name>/`.
  The tab for `index.page.ts` is renamed `app.ts` [S38][S3].
- Examples appear in three places: the hero example above
  Import, `## Examples` subsections, and inline code fences
  where no live example exists (Menu: Custom Offset/Shift,
  Modal…) [S7][S28].

### 5. Accessibility and keyboard

- `## Accessibility` opens with one sentence linking the APG
  pattern: "Adheres to the [Tabs WAI-ARIA design
  pattern](…apg/patterns/tabs)." [S27][S9].
- `### Keyboard Interactions` = a bullet list,
  `<kbd>Key</kbd>: action`, with orientation noted in brackets
  [S27]. Checkbox and Accordion use `-` instead of `:`, so the
  separator is not consistent [S9][S10].
- Composites add more H3s: Menu `### Focus Management`,
  Accordion `### Hidden Until Found`, Button
  `### Pending State` [S8][S10][S12].
- Menu's Accessibility prose covers accessible naming, modal
  inertness and focus return [S8].
- Prose and lists only; no keyboard table component exists
  among the doc components [S3].

### 6. Cross-cutting pages

- Getting Started pages have frontmatter `order` + `icon`
  (phosphor duotone) and no `sourceUrl`, so their H1 has no
  source icon [S20][S21][S22][S23][S25].
- They have free-form H2s and no API components.
  Get Started: Installation / Peer Dependencies / Usage, with
  `<tab-group>`/`<tab-item label="Angular CLI|Nx|Manual Installation">`
  [S21].
- Styling: Approach / Example. It styles through `data-*`
  attributes and shows a plain-CSS and a Tailwind snippet. There
  is no separate Theming page [S22][S1].
- Usage: directives in templates vs as host directives,
  Limitations & Solutions (config providers, state providers,
  state hoisting) [S23].
- Introduction: Key Features, Versioning (breaking-change
  policy), Compatibility, Community, Acknowledgements, Support
  [S20].
- Interaction and utility pages are a shorter primitive page:
  `Import / Usage / API Reference (### Ngp… > #### Data Attributes) / (Accessibility)`.
  They have no Reusable Component, Schematics or Global
  Configuration sections [S34][S35].

## Synthesis

- **Generated vs hand-written:** inputs and outputs come from
  the generated JSON. Data attributes and CSS variables are
  written by hand in each page. A renamed input updates the docs
  by itself; a renamed `data-*` attribute does not. For a table
  library, generate both if the attribute list can be extracted.
- **Heading = tag pair:** each `### NgpX` is followed by tags
  that carry the same `name`. So the TOC entry, the anchor and
  the API data share one key. This one convention is what keeps
  the template consistent across all 45 pages.
- **The template bends for composites only by adding
  subsections** under `## Examples` and `## Accessibility`.
  The H2 skeleton stays the same. Optional H2s (Styling,
  Animations, Global Configuration) are left out rather than
  left empty.
- **Two different "example" viewers:** a live demo (one file,
  style picker, StackBlitz) and the wrapper-component source
  (many files, no preview). A headless table needs the second
  one: setup code spread across a host component, the column
  definitions and a template.

## Against

- The Schematics section is ng-primitives-specific
  (`ng g ng-primitives:primitive`). Copying it without a
  generator leaves an empty section [S12].
- Inputs and outputs share one table with no visible divider,
  and "required" is not shown on screen. That is weak for a
  table API with many outputs [S16].
- The keyboard list format is not consistent (`:` vs `-`),
  so this is not a strict template to copy literally [S27][S9].

## Not researched

- Landing page (`index.page.ts`), navbar search, theme toggle,
  the `llms.txt`/MCP pages.
- The `api-extraction` executor source (what it parses, JSDoc
  tags).
- Mobile layout of the side nav.

## Unverified

- Exact rendered look (spacing, typography) of the API tables:
  read from template source only, because the live HTML does
  not render them [S19].
- Alphabetical primitive order is an inference. No `order`
  field + `Infinity` + an order-keeping sort matches the live
  list, where `input-otp` comes before `input` (`-` sorts before
  `.`). The `getRouterLinks()` glob order was not read [S5][S1].
- Heading orders for Menu, Select and Accordion come from
  structure-only extracts. Only Accordion's snippet placement
  was re-checked [S10].
- Whether `documentation.json` is the exact output of
  `api-extraction`: the target sets no output path [S4][S17].

## Template as observed

Primitive page (ordered H2s; `?` = present only when it has
content):

0. `# <Name>` + source icon, description paragraph, hero
   `<docs-example>`
1. `## Import`
2. `## Usage`
3. `## Reusable Component`
4. `## Schematics` (`### Options`)
5. `## Examples` ? (`### <Scenario>` each)
6. `## API Reference` (`### Ngp<Directive>` each: api-docs →
   props → attributes? → css-vars?)
7. `## Styling` ?
8. `## Animations` ?
9. `## Global Configuration` ? (`### Ngp<Name>Config`)
10. `## Accessibility` (APG link; `### Keyboard Interactions`;
    `### Focus Management` ? / other ?)

Interaction/utility page: `Import → Usage → API Reference →
Accessibility ?`.

## Sources

|     | Source                                                                                                                                                                                              | Version         | Verified                                                                                  |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ----------------------------------------------------------------------------------------- |
| S1  | https://angularprimitives.com/getting-started/introduction                                                                                                                                          | live 2026-11-27 | yes — page fetch; full nav list. ng-primitives.com gives ENOTFOUND                        |
| S2  | https://registry.npmjs.org/ng-primitives/latest                                                                                                                                                     | 0.132.0         | yes — version + gitHead                                                                   |
| S3  | https://api.github.com/repos/ng-primitives/ng-primitives/contents/apps/documentation/src/app                                                                                                        | c6a35b3         | yes — listing (components, directives, examples, pages)                                   |
| S4  | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/project.json                                                              | c6a35b3         | yes — targets api-extraction, llms, build, serve                                          |
| S5  | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/side-navigation/side-navigation.ts                     | c6a35b3         | yes — source read; showed the nav is generated from files, not a hand-written list        |
| S6  | https://api.github.com/repos/ng-primitives/ng-primitives/contents/apps/documentation/src/app/pages/(documentation)                                                                                  | c6a35b3         | yes — listing                                                                             |
| S7  | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives/switch.md                        | c6a35b3         | yes — structure extract                                                                   |
| S8  | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives/menu.md                          | c6a35b3         | yes — structure extract                                                                   |
| S9  | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives/checkbox.md                      | c6a35b3         | yes — structure + Import/Usage/Accessibility text                                         |
| S10 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives/accordion.md                     | c6a35b3         | yes — re-read corrected the snippet placement                                             |
| S11 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives/select.md                        | c6a35b3         | yes — structure extract                                                                   |
| S12 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives/button.md                        | c6a35b3         | yes — structure + Options bullets                                                         |
| S13 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives/tabs.md                          | c6a35b3         | yes — structure extract                                                                   |
| S14 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives/table.md                         | c6a35b3         | yes — only `## Why we don't provide a table primitive`                                    |
| S15 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/api-docs/api-docs.html                                 | c6a35b3         | yes — template read                                                                       |
| S16 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/api-reference-props/api-reference-props.html           | c6a35b3         | yes — template read; showed "required" is only in the aria-label                          |
| S17 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/api-reference-props/api-reference-props.ts             | c6a35b3         | yes — data import + shape                                                                 |
| S18 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/api-reference-attributes/api-reference-attributes.html | c6a35b3         | yes — template read                                                                       |
| S19 | https://angularprimitives.com/primitives/tabs                                                                                                                                                       | live 2026-11-27 | yes — page fetch; showed the custom tags are not in the fetched HTML                      |
| S20 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/getting-started/introduction.md             | c6a35b3         | yes — frontmatter + headings                                                              |
| S21 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/getting-started/get-started.md              | c6a35b3         | yes — frontmatter + headings                                                              |
| S22 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/getting-started/styling.md                  | c6a35b3         | yes — frontmatter + headings                                                              |
| S23 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/getting-started/usage.md                    | c6a35b3         | yes — frontmatter + headings                                                              |
| S24 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives.page.ts                          | c6a35b3         | yes — layout read                                                                         |
| S25 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/directives/source-link.ts                                         | c6a35b3         | yes — source read                                                                         |
| S26 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/directives/heading-anchor.ts                                      | c6a35b3         | yes — source read; the doc comment's "copies URL" is not implemented                      |
| S27 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives/tabs.md                          | c6a35b3         | yes — keyboard/Usage text quoted                                                          |
| S28 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/primitives/menu.md                          | c6a35b3         | yes — Styling/Animations/Examples bodies                                                  |
| S29 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/quick-links/quick-links.ts                             | c6a35b3         | yes — source read                                                                         |
| S30 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/quick-links/quick-links.html                           | c6a35b3         | yes — template read                                                                       |
| S31 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/page-navigation/page-navigation.ts                     | c6a35b3         | yes — source read; this is the Previous/Next footer, not the TOC                          |
| S32 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/api-reference-css-vars/api-reference-css-vars.html     | c6a35b3         | yes — template read                                                                       |
| S33 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/api-reference-config/api-reference-config.html         | c6a35b3         | yes — template read                                                                       |
| S34 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/interactions/press.md                       | c6a35b3         | yes — structure + Data Attributes table                                                   |
| S35 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/pages/(documentation)/utilities/focus-trap.md                     | c6a35b3         | yes — structure extract                                                                   |
| S36 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/example/example.ts                                     | c6a35b3         | yes — source read; showed "Unstyled" is derived from the CSS file, not written separately |
| S37 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/example/example.html                                   | c6a35b3         | yes — template read                                                                       |
| S38 | https://raw.githubusercontent.com/ng-primitives/ng-primitives/c6a35b3cae45e36146ee021a6851c0da94410858/apps/documentation/src/app/components/snippet/snippet.ts                                     | c6a35b3         | yes — source read                                                                         |
