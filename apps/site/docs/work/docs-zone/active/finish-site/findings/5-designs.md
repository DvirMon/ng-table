# 5. Designs

Paths are relative to `apps/site/` unless noted. `H` = `docs/design-handoff`.
"v3" = `H/frames/Sorting v3.dc.html`.

## 1. Summary

- Frames: Home, Doc Article, Section Landing, API Reference, Examples Gallery, Not Found, v3.
- v3 is the only frame in the new style (magenta, floating panels). The other six are
  orange (hue 52) with flush columns.
- No frame for: search dialog, getting started, guide page, single example.
- Mobile: docs frames carry a scripted drawer. No screenshot or static mobile frame exists.
- Dark only by design (`H/README.md` § Design tokens, `src/styles/docs/Color.md:11`).
  "Dark mode" is present everywhere. Light is absent on purpose.
- Loading state: none in any frame. Error state: only Home's copy failure.
- No frame declares a `style-focus` rule. Focus look lives only in specs
  (v3 and others rely on the browser default).
- Screenshots cover the six old frames, not v3. They render at about 910px, so docs
  shots show the narrow layout (hamburger, no columns), not desktop as `H/README.md` says.

## 2. Page types

"Std states" for docs frames: hover yes; pressed only in v3; focus not drawn;
loading, empty, error not drawn. Skip link drawn.

| Page type               | Frame                                                                                | Regions and blocks                                                                                                                                                                                          | States                                                                                                                   | Breakpoints                                                             | Dark | Spec enough to build?                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                    | `Home Page` (old colour)                                                             | skip link, band navbar (search, Documentation, GitHub), hero (pill, H1, lede, 2 buttons), feature grid (6), install row, footer                                                                             | hover; scrolled navbar (>24px); copied, failed                                                                           | none; `auto-fit` only; no mobile navbar drawn                           | only | Yes, and built (`src/app/pages/home/`)                                                                                                             |
| Section landing         | `Section Landing` (`/docs` root, old)                                                | navbar, sidebar, content (H1, lede, H2, link list), pagination next-only, footer; no eyebrow, no TOC                                                                                                        | std; one-sided pagination                                                                                                | 1023px drawer                                                           | only | Yes. Link list text is stale (Architecture, PRD)                                                                                                   |
| Doc article             | `Doc Article` (old); v3 supersedes                                                   | eyebrow, H1, lede, H2/H3, note and warning callouts, code block, pagination, TOC                                                                                                                            | std; active nav and TOC item                                                                                             | 1023px                                                                  | only | Partly. v3 shell values are not in any spec                                                                                                        |
| Feature page            | **v3** (a Doc Article)                                                               | glass navbar with ⋯ page-actions menu; 3 floating panels; eyebrow, H1, lede; static demo table; Import, Usage, Recipes, API Reference, Accessibility, Limitations; tables; warning; pagination; TOC; footer | hover, pressed, menu open/closed, disabled menu item, drawer open, reduced motion and transparency, no-backdrop fallback | 1099px                                                                  | only | **No.** No spec for the new shell. Demo tabs, copy, loading, error not drawn                                                                       |
| API reference           | `API Reference` (old)                                                                | eyebrow, H1, lede, 3 × (H2 + table), deprecation warning, pagination, TOC                                                                                                                                   | std                                                                                                                      | 1023px; tables scroll                                                   | only | No. Composes `table-row`, which was dropped (`H/specs/pages/API Reference.md:19`, `CONTEXT.md:61`)                                                 |
| Examples gallery        | `Examples Gallery` (old)                                                             | eyebrow, H1, lede, 2 × (H2, paragraph, preview window), pagination, TOC                                                                                                                                     | std; tabs drawn; canvases are empty boxes                                                                                | 1023px                                                                  | only | Partly. No canvas loading, error or Source tab view                                                                                                |
| Single example          | **missing**                                                                          | -                                                                                                                                                                                                           | -                                                                                                                        | -                                                                       | -    | No spec                                                                                                                                            |
| Not found               | `Not Found` (old)                                                                    | navbar, sidebar (none active), centred 404, H1, paragraph, button, footer                                                                                                                                   | std                                                                                                                      | 1023px                                                                  | only | Yes. The built page has no shell (`src/app/pages/not-found/not-found.html`), unlike the spec                                                       |
| Getting started / guide | **missing** (Doc Article applies)                                                    | -                                                                                                                                                                                                           | -                                                                                                                        | -                                                                       | -    | Archetype yes; no install tabs or steps block                                                                                                      |
| Search dialog           | **missing** (`H/specs/index.md:73` names `components/Search.dc.html`, not in bundle) | field, overlay, result list, footer legend                                                                                                                                                                  | 10 states listed in spec                                                                                                 | icon-only below 1024px (`src/app/design-system/search/docs/spec.md:95`) | only | Mostly. Index is now fetched on open (`H/specs/Search Index.md:118`) but loading and failure are not designed (spec.md:229)                        |
| Mobile navigation       | only inside docs frames                                                              | hamburger, scrim, sidebar as drawer                                                                                                                                                                         | open/closed                                                                                                              | 1023px (v3: 1099px)                                                     | only | Specced (`H/specs/layout/Sidebar Navigation.md` § Mobile variant). Not built: the hamburger has no handler (`src/app/layout/navbar/navbar.html:4`) |

Decided 2026-11-27: API and examples stay H2s on the feature page. The API Reference and
Examples Gallery types stay unused (`docs/work/docs-zone/active/site-overview/site-overview.md:70`).

## 3. How v3 differs from the older Doc Article frame and specs

Code status comes from `src/styles/tokens/` and `src/app/layout/docs-shell/docs/decisions.md`.

| Area             | Doc Article frame / specs                                  | v3                                                                                                     | In code now                                                   |
| ---------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Accent           | `oklch(.62 .19 52)` orange                                 | `oklch(.66 .23 328)` magenta (v3:17)                                                                   | magenta `.68 .22 328` (`color.css:40`), close to v3           |
| App / content bg | 0.16 flat                                                  | app 0.11, panels 0.16                                                                                  | panels on app bg                                              |
| Grid             | `270 / 1fr / 220`, max 1440, no gap                        | `264 / 1fr / 232`, max 1560, 12px gap and padding                                                      | `270px 1fr 220px` (`sizing.css:3`), 32px/20px gutters         |
| Panels           | flush, divider lines                                       | bordered, 18px radius                                                                                  | 18px (`shape.css:8`)                                          |
| Breakpoint       | 1023px                                                     | 1099px (v3:264)                                                                                        | 1024px                                                        |
| Navbar           | solid, bottom border                                       | glass blur, no border                                                                                  | unverified                                                    |
| Navbar actions   | search, Sponsor, dot, Discord, GitHub (`Top Navbar.md`)    | search, ⋯ menu, GitHub                                                                                 | Discord link still present                                    |
| Page actions     | declined: edit-this-page (`H/specs/Coverage Review.md:49`) | Copy link, Edit on GitHub, Report issue, Print "soon" (v3:63-66)                                       | not built                                                     |
| Sidebar items    | 2px left border                                            | pills; active = tinted fill                                                                            | pills (`nav-item/docs/decisions.md`)                          |
| Sidebar sections | "1. State Layer"                                           | Getting Started, State Layer, Features                                                                 | `content/nav.yml`                                             |
| TOC active       | left border, accent                                        | accent bold text, no fill                                                                              | accent on `--ngpt-accent-bg`                                  |
| Eyebrow          | accent colour                                              | muted grey uppercase                                                                                   | unverified                                                    |
| Type             | H1 32, H2 19, body 14.5                                    | H1 36, H2 22, H3 17, lede 17, body 16                                                                  | tokens 28/18/14/13 (`layout-compare.md` § Not matched)        |
| Content width    | 760px                                                      | 720px (v3:86)                                                                                          | 760px                                                         |
| Code block       | gutter at 5+ lines (`Doc Article.md:33`)                   | 48px gutter on every block, 1-line too; no copy, no language label; 18px radius                        | spec rule                                                     |
| Demo             | `preview-window` with tabs                                 | plain framed table titled "Demo · sorting/basic-table", no tabs (v3:90; banner calls it a static mock) | live demo in `preview-window` (`demo-block.html`)             |
| Recipes          | -                                                          | prose + code only                                                                                      | `::demo` per recipe (`content/state-layer/sorting.md:86-156`) |
| Callout          | 10px radius                                                | 18px, 20px icon column                                                                                 | unverified                                                    |
| Footer           | full width, top border                                     | centred copyright only                                                                                 | unverified                                                    |
| Motion           | per `Motion.md`                                            | press scale 0.94-0.99; reduced motion keeps 120ms                                                      | unverified                                                    |
| Drawer header    | logo + close button, required                              | none seen in v3 markup                                                                                 | drawer not built                                              |

v3 also has no Schema section, while the live Markdown has `## Schema` (`sorting.md:57`).

## 4. Contradictions, with the newest side

| #   | Conflict                                                                                                                                                    | Newest / winner                                                           |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 1   | README: spec wins over frame (`H/README.md:35`). v3 is newer than the specs and plan D7 adopts v3 (`docs/work/docs-zone/active/build-docs-zone/plan.md:22`) | v3 for shell. The spec-wins rule needs a stated exception                 |
| 2   | v3 and D7 cite `APPLE-2026-REVIEW.md`; the file is not in the repo                                                                                          | unresolved; it lives in the design project                                |
| 3   | Accent: handoff specs and six frames orange; distributed domain specs and tokens magenta                                                                    | magenta                                                                   |
| 4   | Slugs: `Routing and Page State.md:54` requires `/docs`; `Content Model.md:56` dropped it                                                                    | Content Model (2026-08-25); `CONTEXT.md` § Zones still says `/docs/*`     |
| 5   | `Assets and Content Source.md` maps `/docs/state-layer/architecture`; content now lives in `content/` with no `/docs`                                       | code                                                                      |
| 6   | Nav: seed tree is layer-based; site-overview decided feature-based (`site-overview.md:85`); `nav.yml` and v3 mix both (State Layer + Features)              | 2026-11-27 decision, not yet applied                                      |
| 7   | API Reference spec composes `table-row`; component dropped                                                                                                  | `CONTEXT.md`                                                              |
| 8   | TOC: API Reference and Gallery "always renders" vs Doc Article "2+ H2"                                                                                      | archetype files state the override; resolved                              |
| 9   | Code line numbers: 5+ lines vs v3 always                                                                                                                    | v3 newer; decide                                                          |
| 10  | Edit-this-page declined vs v3 "Edit on GitHub"                                                                                                              | v3 newer; decide                                                          |
| 11  | Home spec says no media queries yet lists breakpoint behaviour (audit invention 14)                                                                         | spec now says `auto-fit` (`src/app/pages/home/docs/spec.md:80`); resolved |
| 12  | AUDIT says four archetypes have no frame and Home is unannotated                                                                                            | stale; all six exist, Home is annotated                                   |
| 13  | README: "46 files" in `specs/`, 17 components; the handoff now holds only the undistributed ones                                                            | `CONTEXT.md` § Where specs live                                           |
| 14  | Section Landing frame links Architecture and PRD, both removed from the tree                                                                                | Content Model                                                             |
| 15  | Search spec: "Loading: no spinner, local and synchronous"; index is fetched on first open                                                                   | Search Index (2026-11-27)                                                 |

## 5. Blocks without a spec, specs without a frame

Frame blocks with no component spec:

- v3: inset shell, sidebar panel, content panel, TOC panel (their `data-spec` points to the
  missing review file); glass navbar; ⋯ page-actions button and menu content.
- v3: data table (API members, declarators). Nearest is the dropped `table-row`.
- v3: demo header bar "Demo · <id>".
- v3: centred copyright footer (differs from `Page Footer`).
- Home: hero band, feature grid, install row. Page-local, covered by the Home spec only.

Specs with no frame in the bundle:

- `components/*.dc.html` are all absent: Navbar, Sidebar, TOC, Footer, Callout, Dropdown
  Menu, Search, Content Prose and the other component frames (`H/specs/index.md:48-74`).
- Search overlay, Select Trigger, Dropdown Pill: no page frame shows them, except "Example
  CSS" pills in Examples Gallery.
- `copy-confirm`, `kbd`: code-side pieces; `kbd` has no spec folder.
- Dropdown Pill "Example CSS" and Run button: drawn and specced, not built
  (`src/app/design-system/preview-window/docs/decisions.md:5-9`).

Needed by the site but neither framed nor specced: demo block loading and error (the app
already renders unstyled messages, `demo-block.html`), page-body load error
(`pages/doc-article/doc-article.html`), install tabs, numbered steps.

## 6. Frames still to design, in priority order

Paste this first with every brief:

> NGP Table docs, headless Angular table library. Dark only, no light theme. Match
> "Sorting v3": app bg oklch(.11 .004 260), panels oklch(.16 .005 260) with 1px
> oklch(.26) border and 18px radius, accent magenta hue 328, Inter + JetBrains Mono,
> 56px glass navbar, pill nav items, 10px control radius. Draw hover, pressed,
> focus-visible and active states. Keep data-role / data-spec / data-content annotations.
> Mark invented copy MOCK. Text meets WCAG AA.

### F1. Feature page (final v3), P0

Purpose: template for every feature page.
Content: Sorting, from the real Markdown, including Schema.
Regions: navbar; sidebar, content, TOC panels; pagination; footer.
Reuse: category-badge, prose, preview-window (tab-switcher, code-block, copy), callout,
pagination, nav-item, dropdown-menu.
Order: eyebrow, H1, lede, hero demo, Import, Usage, Schema, Recipes (H3 each with a demo),
API Reference (Config, Members, Types, Errors), Styling (optional), Accessibility, Limitations.
States: demo Preview and Source tabs, Source with several files, copied and copy failed,
demo loading, demo error, page-body error, page actions menu open, long TOC scrolling,
focus on headings.
Also decide visually: line-number rule, copy button on bare code blocks, table style.
Breakpoints: 1560+, 1280, 1100, 1099 and below, 390.

### F2. Mobile navigation and narrow layout, P0

Purpose: docs on phone and tablet. Hamburger is dead today.
Content: drawer with the full tree (about 25 entries, 4 sections), feature page behind it.
Regions: navbar (hamburger, logo, search icon, ⋯, GitHub icon); drawer (logo + close,
nav list); scrim. Show where "On this page" goes when the TOC is hidden, if anywhere.
Reuse: nav-item, icon-button, scrim.
States: closed, open, scrolled list, active item, focus on first item, Esc/scrim close.
Show wide table and code block scrolling sideways.
Breakpoints: 1099, 768, 390.

### F3. Search dialog, P0

Purpose: ⌘K overlay (built; needs a v3-style reference).
Content: input with clear and esc chips, results grouped by nav section (5 max), each with
title, highlighted match and breadcrumb; footer key legend.
Reuse: search spec, kbd chip, pill-button for suggestions, magenta solid active row.
States: empty with recents, empty without recents, typing, results, hover, keyboard
selected, no results with suggestions, index loading, index failed with retry.
Breakpoints: desktop modal, 390 full screen.

### F4. Getting started: Installation and First Table, P1

Purpose: path from zero to a working table.
Content: requirements, install command, numbered steps, code per step, final live demo,
"next" links.
Regions: Doc Article shell.
Reuse: code-block, tab-switcher (npm / pnpm / yarn), preview-window, callout, pagination.
New: numbered steps block; command block with copy.
States: copied, copy failed, active tab.
Breakpoints: 1280, 390.

### F5. Overview (section landing), P1

Purpose: `/overview`, orient and route.
Content: H1, lede, short "what it is", link list per section.
Reuse: prose, inline-link, pagination (next only). No card grid (spec rule; say so if
the design wants to break it).
States: link hover and focus, one-sided pagination.
Breakpoints: 1280, 390.

### F6. Guide / concept page, P1

Purpose: Columns and Guides entries (ownership model, styling and tokens, accessibility).
Content: long prose, comparison table, token table, diagram slot, callouts, code, a11y
keyboard table.
Reuse: prose, callout, code-block, data table, pagination, TOC with H2 and H3.
States: table overflow, long TOC, active heading.
Breakpoints: 1280, 390.

### F7. Not found, P2

Purpose: restyle to v3. Content: 404, "Page not found", one line, button to `/overview`.
Regions: navbar, sidebar with nothing active, centred panel, footer; no TOC or pagination.
Reuse: category-badge, pill-button. States: hover, focus. Breakpoints: 1280, 390.

### F8. Examples gallery and single example, P2 (only if reopened)

Purpose: the goal says every story is a live demo; recipes on feature pages may cover it.
Confirm before designing, since gallery pages are currently unused.
Content: gallery = index of demos by feature; single = one full-width demo, source files,
link back to the feature page.
Reuse: preview-window, dropdown-pill, tab-switcher.
States: loading, error, empty filter, file switching, copied.
Breakpoints: 1440, 1024, 390.

### F9. API reference page, P3 (only if reopened)

Purpose: lookup page if feature pages grow too long.
Content: one H2 per surface, same-column tables, type chips, deprecation warning.
Reuse: code-chip, callout, data table, TOC.
States: row hover, horizontal scroll, focused scroll container, deprecated row.
Breakpoints: 1280, 390.

Home needs no new frame to build. A magenta refresh of the old frame is optional.

## Unverified

- `APPLE-2026-REVIEW.md` content and `Doc Article v3.dc.html` (outside the repo). Whether
  "Sorting v3" has the same shell values as `Doc Article v3.dc.html`.
- "Sorting v3 is the likely direction" is the brief's assumption, not a recorded decision.
- Rendered look of v3 and of mobile drawers: no browser used, read from markup only.
- The overlapping H1 in `H/screenshots/06-not-found.png` is probably a capture artefact.
- "In code now" cells marked unverified were not checked against CSS.
- `Site Readiness Review.md` and `Coverage Review.md` were only searched, not read in full.

## Gaps

- No spec for the v3 shell; `APPLE-2026-REVIEW.md` missing (plan.md:22). Blocks exact shell and nav build.
- v3 not recorded as superseding the specs (README.md:35). Blocks conflict rulings 1, 3, 9, 10.
- Demo loading and error undesigned (demo-block.html). Blocks a finished demo block.
- Mobile drawer unbuilt, no static frame (navbar.html:4). Blocks mobile docs navigation.
- Search loading and failure undesigned (search spec.md:229 vs Search Index.md:118). Blocks search polish.
- No data-table spec after `table-row` was dropped (CONTEXT.md:61). Blocks API tables.
- Nav grouping decision not applied (site-overview.md:85, nav.yml). Blocks sidebar and eyebrow design content.
- Type scale differs between v3 and tokens (layout-compare.md § Not matched). Blocks visual match.
- Install tabs and steps blocks unspecced. Blocks Getting Started.
- Not Found built without the docs shell (not-found.html vs Not Found spec). Blocks that page's sign-off.
- Logo, favicon, OG image absent (Assets and Content Source.md § Brand assets). Blocks launch.
