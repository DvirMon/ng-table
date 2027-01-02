# Step 4: site code and design system

Audit of the working tree on `feat/row-editing-poc`. **[U]** = uncommitted (modified or untracked).
Paths are under `apps/site/` unless they start with `.claude/`, `.github/` or `libs/`.
Static reading only: no build, test, check script or browser run.

## Summary

- The pieces for a text page with demos exist. Navigation on mobile, search result navigation, and the
  Section Landing, API Reference and Examples Gallery page types do not.
- The newest work favours hand-written page components. All of it is **[U]**.
- The design system is not definitive enough to build a new page without asking.

## 1. Design-system components

Readiness is against each `docs/spec.md`. Paths are `src/app/design-system/<id>/`.
No component has a unit test; the only spec file is `src/app/app.spec.ts:5`.
Dark mode: dark only by rule (`docs/CONVENTIONS.md` Ground rules), so there is no light-mode gap.
Hover and focus were checked in CSS only (global `:focus-visible` in `src/styles/global.css`).

| Component      | Status                 | Used by                                                 | Gaps                                                                                                                                                                                                         |
| -------------- | ---------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| callout        | ready                  | row-editing page, markdown-body                         | none found                                                                                                                                                                                                   |
| category-badge | ready                  | Home, all docs pages                                    | none found                                                                                                                                                                                                   |
| code-block     | partial                | docs pages, preview-window, markdown-body               | line highlight not wired (`code-block.css:56-58`); spec's "gutter at 5+ lines" is not applied (default `showGutter = true`); spec says no copy button here, code has one                                     |
| code-chip      | ready                  | docs pages                                              | none found                                                                                                                                                                                                   |
| copy-confirm   | ready                  | code-block, preview-window, install-row                 | clipboard fallback not built (recorded in its spec)                                                                                                                                                          |
| dropdown-menu  | ready, unused on pages | only dropdown-pill and select-trigger                   | none found                                                                                                                                                                                                   |
| dropdown-pill  | ready, unused          | nothing                                                 | no consumer                                                                                                                                                                                                  |
| icon-button    | ready                  | code-block, preview-window, search, navbar, install-row | none found                                                                                                                                                                                                   |
| inline-link    | ready, unused          | nothing                                                 | docs pages contain no inline links                                                                                                                                                                           |
| kbd            | ready, undocumented    | search                                                  | no `docs/` folder at all                                                                                                                                                                                     |
| nav-item       | ready                  | sidebar                                                 | none found                                                                                                                                                                                                   |
| pagination     | ready                  | docs-shell                                              | none found                                                                                                                                                                                                   |
| pill-button    | ready                  | Home hero, search                                       | none found                                                                                                                                                                                                   |
| preview-window | partial                | demo-block                                              | no Run button, no "Example CSS" menu, no `tabpanel` roles (no match for `tabpanel` in `src/app`), no opacity crossfade, no per-file tabs; canvas padding now 24/20px **[U]**, spec says 40/32px              |
| prose          | partial                | all docs pages, Home                                    | spec's heading anchor links are generated nowhere; table styles **[U]** have no overflow wrapper; H1 is 28px token vs 32px spec (deliberate, `docs/work/docs-zone/active/build-docs-zone/layout-compare.md`) |
| search         | partial                | app root, navbar                                        | choosing a result only closes the overlay (`search-overlay.ts:169`); "Recent" shows fixture data (`search-overlay.ts:81`); save action is a no-op (`:185`)                                                   |
| select-trigger | ready, unused          | nothing                                                 | uses a menu, not a listbox (deliberate)                                                                                                                                                                      |
| tab-switcher   | partial                | preview-window                                          | element selector with array input (`tab-switcher.ts:13`); tabs have no panels                                                                                                                                |

Layout regions (`src/app/layout/`):

| Region             | Status                    | Gaps                                                                                                                          |
| ------------------ | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| navbar             | partial                   | hamburger has no handler (`navbar.html:4`); title is not a link home (`:14`); Discord and GitHub are `href="#"` (`:22-23,33`) |
| sidebar-navigation | partial                   | specified drawer not built; hidden below 1024px (`docs-shell.css:49-58`)                                                      |
| toc-column         | ready in code, docs stale | scroll-spy exists **[U]**; `docs/spec.md:13,68-70` and `docs/decisions.md` say it does not                                    |
| docs-shell         | partial                   | no `spec.md`; no footer, skip link or focus move to H1                                                                        |
| content column     | no component              | CSS inside `docs-shell.css`                                                                                                   |
| page-footer        | ready                     | Home only                                                                                                                     |

Skip link is specified (`src/styles/docs/Focus and Keyboard.md:55`) and absent.
`src/app/design-system/docs/review-issues.md` shows the 2026-08-23 a11y, code
and style issues all ticked.

## 2. Components a docs site needs

| Need                                                                      | State                                                                                                                              |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Callout, code block with copy, search dialog, previous/next, tabs (2-way) | exist (see above)                                                                                                                  |
| API table                                                                 | missing; plain `<table>` with prose CSS **[U]**. The API Reference spec wants a focusable horizontal scroll container below 1024px |
| Mobile navigation drawer                                                  | missing; specified in `docs/design-handoff/specs/layout/Sidebar Navigation.md` (Mobile variant)                                    |
| Skip link, heading anchor link                                            | missing; both specified                                                                                                            |
| Code tabs (per file, per package manager)                                 | missing; demo files are joined into one string (`src/app/demos/docs/decisions.md`)                                                 |
| Steps, breadcrumbs, card grid, "edit this page"                           | missing; no spec found. Section Landing spec forbids a card grid                                                                   |
| Install command row                                                       | exists only page-local (`src/app/pages/home/install-row/`)                                                                         |

## 3. Layout, responsive, pages

- Docs shell: navbar + sidebar 270 / content / TOC 220. TOC only with 2+ H2s
  (`layout/docs-shell/docs-shell.ts`).
- Breakpoints: 1023px (one column, sidebar and TOC gone, search becomes an icon) and 639px
  (navbar title hidden, search panel narrows). **Below 1024px there is no docs navigation** except
  prev/next and search, and search results do not navigate.
- Demo tables and prose tables have no overflow container.

| Page                                                                             | State                                                                                                                     |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `/` Home                                                                         | built                                                                                                                     |
| `/overview`                                                                      | component **[U]**; `archetype: Section Landing` but no Section Landing template; `hidden: true` (`content/overview.md:5`) |
| `/getting-started/introduction`, `/state-layer/sorting`, `/features/row-editing` | components **[U]**                                                                                                        |
| Not Found                                                                        | built, but bare: no navbar or sidebar, though its spec keeps the chrome                                                   |
| Section Landing, API Reference, Examples Gallery                                 | specified in `docs/design-handoff/specs/pages/`, not built                                                                |
| `pages/doc-placeholder/`                                                         | left over; no route imports it                                                                                            |

## 4. Routing and navigation

Chain: `content/**.md` frontmatter + `content/nav.yml` -> `tools/generate-content.mts` ->
`content.manifest.ts` -> routes (`content/content.routes.ts`), sidebar (`content/nav-tree.ts`),
TOC and prev/next (`content/page-state.ts`). The generator fails on a slug/page mismatch.
A component route also needs a line in `PAGE_COMPONENTS` (`content.routes.ts:10`) **[U]**; without it
the page silently renders through `DocArticle` (`:34`).

Contradictions and gaps:

- Hidden `/overview` drops the sidebar root (`nav-tree.ts:16-24`) and it has no previous link from
  Introduction. Not Found still sends users to it; the band navbar's "Documentation" goes to
  Introduction instead.
- `nav.yml` **[U]** puts Row Editing under "State Layer" while its slug is `/features/row-editing`.
  Plans decided feature-based sections (`docs/work/docs-zone/active/site-overview/site-overview.md:86`).
- `content.routes.ts` **[U]** is not valid UTF-8: a comment dash was saved as a single legacy byte.
- `site-overview.md:95` and other "not built" rows there are stale.
- Route change resets scroll (`scroll-to-top.ts` **[U]**) but does not move focus.

## 5. Content pipeline: two approaches

**A. Markdown rendered at runtime (committed).** Generator writes `public/content/<slug>.md`;
`pages/doc-article` fetches it; `content/markdown-body` renders HTML, callouts, code blocks and
`::demo`. Matches `build-docs-zone/plan.md:4,18` (D3, which planned build-time HTML).

**B. Hand-written component per page (newest, all [U]).** `pages/docs/<name>/` (`.page.html`,
`.page.ts`, `.snippets.ts`), `PAGE_COMPONENTS`, `.claude/skills/docs-page/` and
`tools/check-page-components.mts`. Markdown stays the source for routes, TOC and search
(`.claude/skills/docs-page/SKILL.md:8-9`).

The working tree favours B: all four pages have components.
Left over from A: `DocArticle`, `markdown-body/` (renderer and types), `public/content/<slug>.md`,
`page-body-url` body half. `demo-block` and `heading-anchor` are shared and stay.
Also **[U]**: `markdown-body.ts` adds `bypassSecurityTrustHtml` to A, the thing B forbids.

|                      | A: render Markdown           | B: hand-written pages                                                                                |
| -------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| New page             | one `.md` + nav line         | `.md`, 2-3 component files, route line, check                                                        |
| Drift                | none                         | two copies; check covers only H2/H3, `<code>` chips, `innerHTML` (`check-page-components.mts:18,62`) |
| Runtime              | fetch + parse + trusted HTML | plain templates, no fetch                                                                            |
| Rich layout          | limited to renderer blocks   | any component                                                                                        |
| Effort for ~25 pages | low                          | high                                                                                                 |

Counts of code blocks, demos and callouts match between Markdown and component on all four pages
today. Prose and table cells were not compared.
Neither check (`site:content:check`, `site:pages:check`) is referenced in `.github/` or `.githooks/`.
`.github/workflows/ci.yml:34-42` runs lint, typecheck and build; tests exclude the site (`:40`).

## 6. Demo system

- Registry: `src/app/demos/demo.registry.ts` (6 demos; 5 sorting ones **[U]**), lazy loaders.
  Adding one = folder + registry line + `::demo` line (+ `<ngpt-demo-block>` in approach B).
- Preview window: `content/markdown-body/demo-block/` -> `preview-window`. Source comes from
  `public/content/demos/<feature>/<recipe>.json`, written only for demos a Markdown page names,
  `.ts` files only, formatted at 72 columns, joined under `// <file>` banners.
- Hard-coded: tabs "Preview"/"Source"; `language="typescript"` in `demo-block.html`; loading error
  text; each demo's colours as hex literals (`live-table.demo.ts:51`), not `--ngpt-*` tokens, and
  the same table CSS repeated per demo.
- Registry keys, folders and `::demo` ids must match; the generator checks the folder, not the
  registry line.
- The site has a Storybook config (`.storybook/main.ts`) and no stories.

## 7. Rules a page author needs

| Rule                                                       | State                                                                               |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Section order of a feature page                            | written: `.claude/skills/docs-page/references/page-order.md` **[U]**                |
| Markdown to component mapping                              | written: `.../references/markdown-to-component.md` **[U]**                          |
| Code sample style                                          | written: `.../references/code-samples.md` **[U]**                                   |
| When and how to add a demo                                 | written: `.../references/demos.md` **[U]**                                          |
| Frontmatter keys, slug format                              | written only in `tools/generate-content.mts` and handoff `Content Model.md`         |
| Heading anchors                                            | written: `page-order.md` Headings                                                   |
| Which section/folder/slug prefix a page gets               | unwritten (and contradicted)                                                        |
| Page order for non-feature pages (intro, guides, overview) | unwritten                                                                           |
| API table columns, what to list, hand vs generated         | unwritten (`row-editing-poc/page-template.md:58` says generate; all are hand-typed) |
| Links between pages                                        | unwritten; no example                                                               |
| Writing voice, page length, when to use each callout kind  | unwritten                                                                           |
| Demo visual style                                          | unwritten                                                                           |
| Accessibility section content                              | only "what the library sets / you must set" (`page-order.md` item 8)                |
| Search and meta descriptions                               | unwritten                                                                           |

**Definitive enough to build a new page without asking? No.** Blockers:

1. Approach A vs B is not recorded in an ADR; `build-docs-zone/plan.md` still says render Markdown.
2. Three page templates disagree: `page-order.md` (Schema, Recipes, API, Accessibility, Limitations),
   `page-template.md:46-62` (adds Styling, forbids other H2s) and handoff `Doc Article.md`.
3. The Row Editing page breaks `page-order.md`: no Accessibility section and no demo right after the
   intro (`pages/docs/row-editing/row-editing.page.html:45-130,326`).
4. Nav grouping and slug scheme are contradicted (section 4).
5. No API table component or rule.
6. Docs stale against code: `CONTEXT.md` says docs pages, Shiki and search index are not built
   (`CONTEXT.md:88`); `CONVENTIONS.md` contract lists no `kbd`, docs-shell, sidebar, TOC or demo
   block; ADR-0003 says no sidebar is built (`docs/adr/0003-token-file-layout.md:24`).

## Unverified

- Nothing was rendered: visual states, contrast, keyboard behaviour, mobile overflow.
- Whether `site:pages:check`, `site:content:check` and typecheck pass on this tree.
- Per-component spec values (sizes, colours) were not compared line by line.
- Design frames and screenshots (step 5 covers them).

## Gaps

- No navigation below 1024px: `navbar.html:4`, `docs-shell.css:49-58`. Blocks mobile use.
- Search results do not navigate: `search-overlay.ts:169`. Blocks search as navigation.
- Fixture "Recent" searches shown to users: `search-overlay.ts:81`. Blocks release.
- Pipeline choice unrecorded and B uncommitted: `content.routes.ts:10`. Blocks authoring more pages.
- Hand pages can drift beyond headings: `check-page-components.mts:18`. Blocks trusting Markdown as source.
- Content checks not run in CI: `.github/workflows/ci.yml:34-42`. Blocks drift protection.
- Conflicting page templates: `page-order.md` vs `page-template.md:53`. Blocks the page template (step 10).
- Nav section vs slug conflict: `content/nav.yml`. Blocks routes and page list.
- Section Landing, API Reference, Examples Gallery not built: handoff `specs/pages/`. Blocks those page types.
- No API table: prose CSS only. Blocks API pages and mobile tables.
- Skip link, focus on route change, heading anchors, tab panels missing. Blocks accessibility sign-off.
- Not Found has no chrome: `pages/not-found/not-found.html`. Blocks spec conformance.
- External links are `#`: `navbar.html:22-33`, `home.content.ts`. Blocks release.
- `content.routes.ts` has a non-UTF-8 byte. Blocks a clean commit.
- No component tests; site excluded from CI tests: `ci.yml:40`. Blocks safe refactoring.
- Stale `CONTEXT.md`, TOC spec, `site-overview.md`, ADR-0003 text. Blocks relying on docs.
- Brand assets (logo, OG image) missing: `CONTEXT.md` deliberate gaps. Blocks release.
