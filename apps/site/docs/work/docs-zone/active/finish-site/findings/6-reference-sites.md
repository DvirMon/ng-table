# What page, navigation and design rules should the docs site follow, based on ng-primitives and other component-library docs?

**Date:** 2027-01-02 · **Depth:** standard

## Answer

Keep the ng-primitives skeleton: one page per feature, demo first, API on the same
page, Accessibility last [D1]. Change five things for a table library: collapsed
multi-file demo code [S12][S16], a keyboard table [S22], a "Requires" line and a
"what you render" section [D2][D3], a feature group with sub-pages when variants
pile up [D2], and a live table on the landing page [S25].

## Method

- Versions: `@angular/material@22.3.6` [S1], `@base-ui/react@1.10.0` [S2],
  `radix-ui@1.10.1` [S3] from the npm registry. `ng-primitives@0.132.0` from [D1].
- Read at a pin: Base UI tag `v1.10.0`. Angular Material branch `22.3.x` (a branch,
  not a tag). Radix website and shadcn/ui at `main` (unpinned). Live sites read
  2027-01-02.
- Pages were read through WebFetch, which returns a small model's extract. Heading
  lists are extracts, not line-checked copies. GitHub folder listings were truncated.
- `material.angular.dev` returns only the site title to the fetch tool, so all
  Material claims come from the docs source.

## Earlier findings (summarised, not repeated)

- **ng-primitives** [D1]: Markdown pages; nav groups from folders. Page order is
  demo, Import, Usage, Reusable Component, Schematics, Examples, API Reference,
  Styling, Global Configuration, Accessibility. Inputs and outputs are generated;
  data attributes are typed by hand. Demo has a Preview/Source toggle and StackBlitz.
  TOC "On this page" (h2, h3); Previous/Next at the bottom. It has no table page.
- **AG Grid** [D2]: feature = nav group with an Overview page plus one page per
  concern. Each section is prose, one live demo, and a slice of a single-source API
  table that also has a central page with back-links. No per-feature a11y section.
- **TanStack Table** [D3]: one guide per feature, with a Setup block first. v8 kept
  API pages apart; v9 folded them into guides. Examples are a separate section.
  No accessibility or keyboard documentation.

## Evidence

### Angular Material and CDK

- A component page has route tabs: Overview, API, Styling (only if it has tokens),
  Examples (only if it has examples) [S4].
- TOC is on Overview and API, hidden at 1200px and below [S4].
- Material and CDK are two separate sections; `table` exists in both [S5][S6].
- Table Overview order: Getting Started (3 numbered steps), Advanced data sources,
  Styling Columns, Row Templates, Features (8 H4 subsections), Accessibility, two
  layout notes [S7].
- The table page embeds 16 live examples, one per variant, inside that prose [S7].
- Table docs have no keyboard section; they say grid roles add no key handling [S7].
- Checkbox docs: overview example first, Accessibility last [S8].
- The Examples tab renders every example of the component in demo view [S9].
- Demo viewer: title bar with copy link, "View code", StackBlitz; one code tab per
  file; code sits above the preview [S10]. Tab order is HTML, TS, CSS [S11].
- API page: one H2, import line, then H3 by kind (Services, Components,
  Directives, ... Constants) [S26]. Properties table: Name, Description [S27].
- Guides are a separate list of 8 pages [S28].
- Landing: title and "Get started", three claims, component carousel, guide
  carousel; screenshots, no live demos [S29].

### Base UI

- Nav sections: Overview, Handbook, Components, Utils [S13]. Items can carry badges
  [S14]. No previous/next appears in the docs layout file [S14].
- Component page: title, subtitle, hero demo, Usage guidelines, Anatomy, optional
  sections, Examples (H3 per variant), API reference (H3 per part) [S15].
- Select has about 11 example H3s on one page, with deeper H4s for filtering [S15].
- An unstable feature is tagged "[Preview]" in its heading [S15].
- Keyboard behaviour is prose inside the example sections [S15]; one central
  Accessibility page covers keyboard, focus, contrast, labels, testing [S17].
- Demo: variant switch, file tabs, expand code, copy, sandbox button, "View source
  on GitHub" [S12].
- API tables: Prop, Type, Default, Description; data attributes: Attribute, Type,
  Description. Each part also lists its Props and State types [S18].
- API data sits in `types.ts` / `types.md` beside each page [S19].
- Quick start: Install, Set up, Assemble a component (with demo), Pre-styled
  components, Working with LLMs, Next steps [S20].
- Styling guide: one H2 per styling approach, no callouts [S30].
- TOC component is labelled "On this page" for screen readers [S31].
- Landing: hero with one button, intro, logos, team, FAQ; no live demo [S32].

### Radix Primitives

- Nav: Overview (4), Guides (4), Components (30), Utilities (6) [S21].
- Component page: description, hero demo with code, feature highlights, Anatomy,
  API Reference (H3 per part), Examples, Accessibility > Keyboard Interactions
  [S22][S23]. Tabs and Checkbox have no Installation section [S22][S23].
- Tabs has 1 example, Checkbox 2 [S22][S23].
- Accessibility section: one sentence linking the APG pattern, then a table
  [S22]. Keyboard columns: Key, Description [S33].
- Props columns: Prop, Type, Default. Description and full type open in popovers;
  `*` marks required [S34]. Data attributes: Data attribute, Values [S35].
- Demo code: file tabs, styling switch (remembered), collapsed with fade and
  Expand button, copy, StackBlitz [S16].
- Pagination, then an "Edit this page" link, under the content [S36].
- Getting started builds one component: install, import, style, demo, summary [S37].
- Landing: hero, many live demos, case studies, accessibility, developer
  experience, community [S25].

### shadcn/ui

- Component page: demo first, Installation (Command / Manual tabs), Usage,
  Composition, one H2 per variant (5 for Tabs), API Reference [S24].
- API detail is left to the underlying library's docs [S38].
- Data Table is a long tutorial: Prerequisites, setup, Basic Table, then one H2 per
  feature (formatting, row actions, pagination, sorting, filtering, visibility,
  selection), Reusable Components [S39]. It uses Steps and Callout blocks [S39].
- Preview and code are stacked; code is cut off with "View Code"; copy appears
  after expanding [S40].
- Right TOC only on extra-large screens; previous/next as icons at the top and
  named buttons at the bottom; "Copy page" button; no breadcrumbs [S41].
- Sidebar: flat groups with one level of links [S42].
- Landing: hero with two actions, dashboard image, live component showcase [S43].
- Blocks gallery: each block has live preview, code, install command, files [S44].

### React Aria (extra comparator, it has a strong table page)

- Table page order: starter demo (Vanilla CSS, then Tailwind), Content, Selection
  and actions, Sorting, Column resizing, Keyboard navigation, Drag and drop,
  Examples, API [S45].
- Variants are sections of one long page (about 144k characters of text) [S45].
- API starts with a sketch of the component tree, then one table per part:
  Name, Type, Default, Description [S45].

## Comparison

### How the feature page reaches its API

| Site             | Where API tables live                      | How it is filled                        |
| ---------------- | ------------------------------------------ | --------------------------------------- |
| ng-primitives    | same page [D1]                             | generated JSON; attributes by hand [D1] |
| Angular Material | separate API tab, own route [S4]           | generated from source [S26]             |
| Base UI          | same page, last H2 [S15]                   | types files beside the page [S19]       |
| Radix            | same page, before Examples [S22]           | table components in the MDX [S22]       |
| shadcn/ui        | not in the page; links out [S38]           | underlying library [S38]                |
| AG Grid          | slice on page + central reference [D2]     | one JSON source [D2]                    |
| TanStack v9      | short list in guide + generated stubs [D3] | TypeDoc-style [D3]                      |
| React Aria       | same page, at the end [S45]                | props tables [S45]                      |

### Demo and code

| Site          | First demo                     | Code display                           | Variants                       |
| ------------- | ------------------------------ | -------------------------------------- | ------------------------------ |
| ng-primitives | above Import [D1]              | Preview/Source toggle, one file [D1]   | H3 under Examples [D1]         |
| Material      | after intro/steps heading [S7] | toggle, file tabs, above preview [S10] | inline + Examples tab [S7][S9] |
| Base UI       | under subtitle [S15]           | file tabs, expand [S12]                | H3 under Examples [S15]        |
| Radix         | under description [S22]        | file tabs, collapsed [S16]             | H3 under Examples [S23]        |
| shadcn/ui     | top [S24]                      | stacked, cut off, "View Code" [S40]    | one H2 each [S24]              |
| React Aria    | top [S45]                      | full files listed [S45]                | H2 per capability [S45]        |

### Page chrome

| Site          | TOC                                    | Previous/next        | Sidebar                     |
| ------------- | -------------------------------------- | -------------------- | --------------------------- |
| ng-primitives | right, h2+h3, hidden below `xl` [D1]   | bottom [D1]          | 4 groups [D1]               |
| Material      | right, hidden at 1200px and below [S4] | none found [S6]      | Material and CDK apart [S6] |
| Base UI       | "On this page" [S31]                   | none in layout [S14] | 4 sections [S13]            |
| Radix         | "Quick nav" [S46]                      | bottom [S36]         | 4 sections [S21]            |
| shadcn/ui     | right, `xl` only [S41]                 | top and bottom [S41] | groups, one level [S42]     |

## Synthesis

- **API placement:** all but Material and shadcn keep it on the feature page. The
  split tab suits huge class lists; shadcn's link-out works only because another
  library owns the API. Neither applies here.
- **Variants:** three models exist: H3 under Examples (ng-primitives, Base UI,
  Radix), H2 per capability on one long page (React Aria, shadcn), and many pages
  per feature (AG Grid). Small primitives use the first. Table libraries use the
  other two, because each variant needs prose. Here grouping has 9 stories and
  row editing 10 [R1], so those two need sub-pages.
- **Demo code:** every reference with a multi-file example shows file tabs. The
  single-file ng-primitives viewer does not fit a table demo (component,
  template, columns, data).
- **Keyboard:** Radix's table is more regular than ng-primitives' mixed list [D1].
  Base UI's prose-in-examples is the hardest to scan.
- **Landing:** sites split between claims with no demo (ng-primitives, Base UI,
  Material) and live demos (Radix, shadcn). A table sells by behaviour, so the
  live side fits (judgement).

## Deliberate differences from ng-primitives

| #   | Difference                                                    | Reason                                                                            |
| --- | ------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1   | Demo code: file tabs, collapsed with Expand, preview above    | Table demos span several files; full code pushes prose off screen [S12][S16][S40] |
| 2   | Keyboard as a Key / Action table                              | Their list separator is inconsistent [D1]; Radix shows the table form [S33]       |
| 3   | "Requires" line and Setup block on feature pages              | Features depend on each other and must be registered [D3]                         |
| 4   | "What the library sets / what you render" under Accessibility | A headless table splits ARIA with the consumer [D2][S7]                           |
| 5   | Feature group with sub-pages past about 6 examples            | 9 and 10 stories do not fit one page [R1][D2]                                     |
| 6   | Generate data attributes and CSS variables too                | Their hand-typed rows can drift [D1]                                              |
| 7   | "Required" shown on screen; inputs and outputs split          | Theirs hides both facts [D1]; Radix marks required [S34]                          |
| 8   | Live table in the landing hero                                | Their landing has no demo [S47]; Radix does [S25]                                 |
| 9   | Nav order written in one file                                 | Already so in `nav.yml` [R2]; theirs is derived from files [D1]                   |
| 10  | Own look: no announcement bar, logo wall or testimonials      | Avoid a lookalike; those blocks [S47] need real users to show (judgement)         |

## Recommended rules per page type

Mark: **same** = as ng-primitives, **diff** = deliberately different.
Numbers such as "about 6" are judgement, not sourced.

### Global: navigation and chrome

- Groups: Getting Started, Guides, Features, Examples, Reference. diff [S13][S21]
- Depth: group, page. A third level only for a split feature. diff [D2][S42]
- Order by hand in `nav.yml`, not alphabetical. diff [R2]
- TOC "On this page", h2 and h3, hidden on narrow screens. same [D1]
- Previous/Next with page names at the bottom. same [D1]
- Heading anchors on all headings; source link beside H1. same [D1]
- Plain headings, sentence case, no numbers; tag unstable API "Preview". diff [S15]
- Callouts: two kinds only, Note and Warning; steps as a numbered block. diff [S39]
- "Copy page as Markdown" near the title. diff [S41]

### Landing

1. One-line claim, two buttons (Get started, GitHub). same [S47]
2. Live table with 2 or 3 features switched on. diff [S25]
3. Install command with copy. same [S47]
4. Feature cards, each linking to its page. same [S47]
5. Footer. same [S47]

### Getting started

1. `# Introduction`: what it is, what it is not, versions, compatibility. same [D1]
2. `# Installation`: package manager tabs, peer dependencies. same [D1]
3. "Your first table": numbered steps (columns, table, template), live demo after
   the last step, full code open. diff [S7][S37]
4. "Next steps": 3 or 4 links. diff [S20]

### Concept / guide

1. Intro paragraph, no heading.
2. One H2 per idea, prose then code; a live demo only when behaviour is the point.
3. "Related": links to features and reference.

- No Import/Usage/API skeleton. same as their free-form guides [D1]
- One guide each for styling, accessibility, client vs server. diff [S17][S30]

### Feature page with live demo

1. `# <Feature>`, one-sentence description, `Requires:` line. diff [D3]
2. Hero demo, before any H2. same [D1]
3. `## Setup`: import and the `with<Feature>()` call. diff (replaces Import) [D3]
4. `## Usage`: anatomy in the template, shortest snippet. same [D1]
5. `## Examples`: one `###` per story: 2 sentences, demo, collapsed code.
   same shape [D1]
6. `## With other features`. diff [D2]
7. `## API reference`: H3 per function or directive. same [D1]
8. `## Styling`: attributes and CSS variables, only when present. same [D1]
9. `## Accessibility`, always last. same [D1]

- Skip `Schematics` and `Reusable Component` until the library ships them. diff [D1]
- Omit empty sections; never print "none". same [D1]

### Variants and split features

- Merge stories that differ by one option into one example with a control. diff
  (judgement)
- Up to about 6 examples: one page. More: a nav group with Overview (hero,
  Setup, links) and one page per concern. diff [D2]
- Cross-feature stories (grouping + editing, sorting + editing): one home page,
  linked from the other feature's section 6. diff [D2]
- Candidates to split now: grouping (9 stories) and row editing (10). Filtering
  (2), selection (3), tree (3) stay single pages. diff [R1]

### Demo block (all page types)

- Preview on top, code below, cut off with "View code". diff [S40]
- File tabs: template, component, columns, data, CSS. diff [S10][S11]
- Buttons: copy, open in StackBlitz, source on GitHub. same, plus source [S12]
- One styling variant; no style picker until a second exists. diff [D1]

### API reference

- On the feature page, generated from the public types and JSDoc. same [D1][S19]
- Plus one Reference index listing every export, each linking to its feature
  section; entries with no feature page (core types) live there. diff [D2]
- Inputs/options: Name, Type, Default, Description; visible "required". diff
  [S18][S34]
- Outputs: separate table: Name, Payload, When it fires. diff (judgement)
- Methods and signals: Name, Signature, Description. diff (judgement)
- Data attributes: Attribute, Values, When present. Near same [D1]
- CSS variables: Variable, Description. same [D1]
- Long types behind an expand row or popover. same [D1][S34]

### Examples gallery

- One page of composed tables (several features together), each a card with a
  preview, feature tags and a link to demo and code. diff [S44][S45]
- Do not list every feature story there; feature pages own them. diff [D3]
- ng-primitives docs have no such page in their four nav groups [D1].

### Accessibility and keyboard section

1. One sentence naming the APG pattern, with link. same [D1]
2. `### Keyboard interactions`: table Key, Action. diff [S33]
3. `### Focus management`, when focus moves. same [D1]
4. `### What you need to render`: labels, roles, ARIA left to the consumer. diff
   [S7]

- Add one central page with the shared keyboard model and labelling rules. diff
  [S17]

## Against

- Sub-pages make a feature harder to search on one screen; React Aria keeps a very
  large table page instead [S45].
- A "View code" cut-off hides the setup code a headless library most needs to
  show. Getting started should therefore show code open.
- Material's separate API tab keeps long reference out of the reading flow [S4].
  Revisit if a feature's tables grow longer than its prose.
- Generating attribute and CSS variable tables needs extraction work that no
  reference above was confirmed to have.

## Not researched

- Search, prerendering, API extraction tooling, StackBlitz wiring (step 7 owns them).
- Colours, type, spacing, dark mode of the reference sites (no visual check).
- Story contents; only the story file names were listed (step 2 owns them).
- MUI X, PrimeNG, React Spectrum, Mantine docs.

## Unverified

- Rendered look of any page: no browser was used.
- `material.angular.dev`: nothing readable. Previous/next absence is inferred from
  the viewer and sidenav source [S4][S6]; the footer component was not read.
- `ui.shadcn.com/examples` returned 404.
- Base UI previous/next: only the layout file was read [S14].
- Where Radix mounts its "Quick nav" was not confirmed [S46].
- The React Aria page's final sections may not all have been returned [S45].
- Callout use on ng-primitives pages was not checked by [D1].
- shadcn and Radix source is `main`; the live sites may differ.

## Sources

Base paths: `NG` = `https://raw.githubusercontent.com/angular/components/22.3.x`,
`BU` = `https://raw.githubusercontent.com/mui/base-ui/v1.10.0/docs/src`,
`RW` = `https://raw.githubusercontent.com/radix-ui/website/main`,
`SH` = `https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4`.

|     | Source                                                                                    | Verified                                       |
| --- | ----------------------------------------------------------------------------------------- | ---------------------------------------------- |
| D1  | apps/site/docs/discovery/ng-primitives-docs-template.md                                   | read                                           |
| D2  | apps/site/docs/discovery/ag-grid-docs-structure.md                                        | read                                           |
| D3  | apps/site/docs/discovery/tanstack-table-docs-structure.md                                 | read                                           |
| R1  | libs/table/src/stories (`**/*.stories.ts`, 29 files)                                      | file names only                                |
| R2  | apps/site/content/nav.yml:1-15                                                            | read                                           |
| S1  | https://registry.npmjs.org/@angular/material/latest                                       | read                                           |
| S2  | https://registry.npmjs.org/@base-ui/react/latest                                          | read                                           |
| S3  | https://registry.npmjs.org/radix-ui/latest                                                | read                                           |
| S4  | NG/docs/src/app/pages/component-viewer/component-viewer.ts                                | source extract                                 |
| S5  | NG/docs/src/app/shared/documentation-items/documentation-items.ts                         | source extract                                 |
| S6  | NG/docs/src/app/pages/component-sidenav/component-sidenav.ts                              | source extract                                 |
| S7  | NG/src/material/table/table.md                                                            | source extract                                 |
| S8  | NG/src/material/checkbox/checkbox.md                                                      | source extract                                 |
| S9  | NG/docs/src/app/pages/component-viewer/component-examples.html                            | source extract                                 |
| S10 | NG/docs/src/app/shared/example-viewer/example-viewer.html                                 | source extract                                 |
| S11 | NG/docs/src/app/shared/example-viewer/example-viewer.ts                                   | source extract                                 |
| S12 | BU/components/Demo/Demo.tsx                                                               | source extract                                 |
| S13 | BU/app/sitemap/index.ts                                                                   | source extract                                 |
| S14 | BU/app/(docs)/layout.tsx                                                                  | source extract                                 |
| S15 | BU/app/(docs)/react/components/select/page.mdx                                            | source extract                                 |
| S16 | RW/components/hero-code-block.tsx                                                         | source extract                                 |
| S17 | BU/app/(docs)/react/overview/accessibility/page.mdx                                       | source extract                                 |
| S18 | https://base-ui.com/react/components/checkbox.md                                          | live extract                                   |
| S19 | https://github.com/mui/base-ui/tree/v1.10.0/docs/src/app/(docs)/react/components/checkbox | listing                                        |
| S20 | BU/app/(docs)/react/overview/quick-start/page.mdx                                         | source extract                                 |
| S21 | RW/utils/primitivesRoutes.ts                                                              | source extract                                 |
| S22 | RW/data/primitives/docs/components/tabs.mdx                                               | source extract                                 |
| S23 | RW/data/primitives/docs/components/checkbox.mdx                                           | source extract                                 |
| S24 | SH/content/docs/components/base/tabs.mdx                                                  | source extract                                 |
| S25 | https://www.radix-ui.com/primitives                                                       | live extract                                   |
| S26 | NG/tools/dgeni/templates/entry-point.template.html                                        | source extract                                 |
| S27 | NG/tools/dgeni/templates/property-list.template.html                                      | source extract                                 |
| S28 | NG/docs/src/app/shared/guide-items/guide-items.ts                                         | source extract                                 |
| S29 | NG/docs/src/app/pages/homepage/homepage.html                                              | source extract                                 |
| S30 | BU/app/(docs)/react/handbook/styling/page.mdx                                             | source extract                                 |
| S31 | BU/components/QuickNav/QuickNav.tsx                                                       | source extract                                 |
| S32 | https://base-ui.com/                                                                      | live extract                                   |
| S33 | RW/components/keyboard-table.tsx                                                          | source extract                                 |
| S34 | RW/components/props-table.tsx                                                             | source extract                                 |
| S35 | RW/components/data-attributes-table.tsx                                                   | source extract                                 |
| S36 | RW/components/primitives-docs-page.tsx                                                    | source extract                                 |
| S37 | RW/data/primitives/docs/overview/getting-started.mdx                                      | source extract                                 |
| S38 | https://ui.shadcn.com/docs/components/base/tabs                                           | live extract                                   |
| S39 | SH/content/docs/components/base/data-table.mdx                                            | source extract                                 |
| S40 | SH/components/component-preview-tabs.tsx                                                  | source extract                                 |
| S41 | SH/app/(app)/docs/[[...slug]]/page.tsx                                                    | source extract                                 |
| S42 | SH/components/docs-sidebar.tsx                                                            | source extract                                 |
| S43 | https://ui.shadcn.com/                                                                    | live extract                                   |
| S44 | https://ui.shadcn.com/blocks                                                              | live extract                                   |
| S45 | https://react-aria.adobe.com/Table                                                        | live extract, two reads                        |
| S46 | RW/components/quick-nav.tsx                                                               | source extract                                 |
| S47 | https://angularprimitives.com/                                                            | live extract; adds the landing page D1 skipped |

## Gaps

- No written page template per page type in the site; evidence: rules above are new; blocks step 10.
- `nav.yml` has only Overview, Getting Started, State Layer [R2]; blocks the page list.
- No grouped (three-level) nav confirmed in the content generator [R2]; blocks splitting grouping and row editing.
- Demo block with file tabs and collapsed code not confirmed to exist (step 4); blocks every feature page.
- No confirmed generator for API, data-attribute and CSS-variable tables (step 7); blocks API sections.
- Keyboard and ARIA facts per feature not inventoried (step 3); blocks Accessibility sections.
- No sorting or column stories among the 29 files [R1]; blocks their feature demos.
- No composed multi-feature demo confirmed; `derived-state` is the only composition story [R1]; blocks the gallery and landing hero.
- Reference anchors not added to `~/.claude/discovery-sources.md` (write limited to this file); blocks nothing.
