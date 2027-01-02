# Finish the docs site: one gap list

Step 8 of `research-plan.md`, written 2027-01-02. Merges the seven files in `findings/`.

How to read the evidence:

- `1-branches` to `7-platform` name files in `findings/`.
- `main:` means the file on `origin/main` (427f775c). Other paths are this checkout.
- The finding files call the site work uncommitted. It was committed during this step.
- Paths with no folder prefix are under `apps/site/`.
- **Checked** means this step opened the source again. The rest rests on the finding file.
- Nothing was built, served or tested. Anything about runtime behaviour is read from code.

## 1. Summary

1. The base works on paper: shell, content generator, search index, 6 demos and 4 docs pages exist.
2. The newest site work was committed today but is not pushed. The library rename comes next.
3. The site branch is 42 commits behind `main` and lacks the library guide and the API catalog.
4. Two ways to make a page exist side by side. Pick one before writing about 20 more pages.
5. The library now ships its own short guide. The site has to say how it relates to that guide.
6. Of 30 stories, 26 still need a demo. Eight of those need a fake server with a failure switch.
7. Filtering, selection, grouping, tree and most other features have no page at all.
8. API tables are typed by hand today. `api.json` can fill them, but 40 of 182 entries lack a summary.
9. On a phone there is no docs menu, and choosing a search result only closes the search box.
10. Launch also needs static HTML, page descriptions, a host, a real 404 and a published package.

## 2. Gaps by area

Severity: **blocks everything** (no other stream can start safely), **blocks launch**, **later**.
Size: S is under a day, M is a few days, L is a week or more. Sizes are estimates.
"Depends on" uses gap names. "Decision" points to section 3.

### Landing existing work

| Gap                                        | Evidence                                                                                                                                                                                                                                      | Severity          | Proposed fix                                                                                                                                                                                                   | Size | Depends on                        |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | --------------------------------- |
| Site work is only on this machine          | **Checked:** commit 84620628 (2027-01-02 12:07) saved the pages, demos and skill and repaired the broken byte in `content.routes.ts`. No remote branch holds it. The `site:pages:check` script is still an uncommitted line in `package.json` | blocks launch     | Commit that one line. Land the branch through one new "land the docs site work" issue and one PR, because it covers #283 and #276 and the repo rule is one issue per PR                                        | S    | none                              |
| Site branch is behind main                 | **Checked:** `git rev-list` gives 42; `main:libs/table/guide/` and `main:libs/table/package.json` are absent here; Angular is 22.2.2 here and 22.3.4 on main (`package.json`)                                                                 | blocks everything | Rebase onto `origin/main`. Keep main's `package.json` plus the page check script, regenerate content, delete `pages/doc-placeholder/`, copy the row-field sentence into the introduction page. Typecheck twice | M    | Old package name in site work     |
| Old package name in site work              | PR #305 is open and clean. New demos, snippets and the skill still say `@ngp/table` (`1-branches`, Rename). **Checked:** the script rewrites tracked files only (`tools/rename-to-ng-signal-table.mjs:3` on that branch)                      | blocks everything | Merge #305, then run its script on the committed site branch. Decision 1                                                                                                                                       | S    | none                              |
| Library notes mixed into the same checkout | `1-branches`, "Uncommitted changes by kind"                                                                                                                                                                                                   | later             | Separate docs PR for the new discovery files. Drop logs and the edits main already has                                                                                                                         | S    | Site work is only on this machine |
| Finished branches still around             | `feat/272-docs-zone-content` is merged; `feat/283-docs-zone-doc-article` only adds the placeholder deletion (`1-branches`)                                                                                                                    | later             | Remove both branches and the worktree after the site lands                                                                                                                                                     | S    | Site branch is behind main        |
| Row schema is not merged                   | **Checked:** PR #302 has conflicts. It renames the column rule `visible` to `hidden`                                                                                                                                                          | later             | Write the columns page last. Add a row schema page and its demo after the merge                                                                                                                                | M    | Site branch is behind main        |

### Content pipeline

| Gap                                         | Evidence                                                                                                                                                                                                                                                                      | Severity          | Proposed fix                                                                                                          | Size | Depends on                 |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------- | ---- | -------------------------- |
| Two ways to make a page                     | **Checked:** `content/content.routes.ts:10-34` picks a hand-written component, else the Markdown renderer. The `docs-page` skill forbids the renderer's `bypassSecurityTrustHtml`. The page check compares headings and markup, not prose (`tools/check-page-components.mts`) | blocks everything | Pick one, record it in a site ADR, remove the other. Decision 2                                                       | M    | Site branch is behind main |
| Site pages and library guide are not linked | **Checked:** 15 guide pages on main, each naming its `symbols` and `example`. No site tool reads them (`tools/generate-content.mts`)                                                                                                                                          | blocks everything | Agree what each one owns, then add a check that reports guide symbols missing from the matching site page. Decision 3 | S    | Site branch is behind main |
| Content checks do not run in CI             | **Checked:** `main:.github/workflows/ci.yml` has neither `site:content:check` nor `site:pages:check`. A `::demo` id missing from `demos/demo.registry.ts` fails only in the browser (`7-platform` §11)                                                                        | blocks launch     | Add the checks to the CI matrix, plus one that compares `::demo` ids with the registry                                | S    | Two ways to make a page    |

Added by the main session after this step:

- **The commit hook breaks generated content.** **Checked:** after commit 84620628,
  `site:content:check` reports four stale files in `public/content/`. The pre-commit hook
  formats them, so they no longer match the generator. Blocks launch, size S. Fix: add
  `/apps/site/public/content/` to `.prettierignore`, then regenerate. Do this before
  "Content checks do not run in CI", or that CI check fails on every such commit.

### Navigation and routes

| Gap                                       | Evidence                                                                                                                                                | Severity      | Proposed fix                                                                                                                        | Size | Depends on                  |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---- | --------------------------- |
| Menu does not follow the decided grouping | **Checked:** `content/nav.yml` still has "State Layer" and puts `/features/row-editing` under it. Feature sections were decided (`site-overview.md:85`) | blocks launch | Write the full menu, move sorting to `/features/sorting`, drop "State Layer" from the overview text. Decision 4 settles one section | S    | Site branch is behind main  |
| No docs menu on small screens             | **Checked:** menu button has no handler (`layout/navbar/navbar.html:4`); sidebar is hidden at 1023px and below (`layout/docs-shell/docs-shell.css`)     | blocks launch | Build the drawer described in `Sidebar Navigation.md`, Mobile variant                                                               | M    | Frames needed before launch |
| Search results do not open a page         | **Checked:** `design-system/search/search-overlay.ts:166-170` only closes the box                                                                       | blocks launch | Navigate to the result's page and heading                                                                                           | S    | Site branch is behind main  |
| Recent searches are invented              | **Checked:** `search.mock.ts` seeds three entries and `search-overlay.ts:81` shows them                                                                 | blocks launch | Store real queries in the browser, as `Search Index.md` says. Remove the save button that does nothing                              | S    | Site branch is behind main  |
| Placeholder links                         | **Checked:** GitHub and Discord are `href="#"` in `navbar.html` and `pages/home/home.content.ts:66-68`                                                  | blocks launch | Point GitHub at the repo. Remove Discord and Sponsor unless real addresses exist                                                    | S    | none                        |

### Page templates and authoring rules

| Gap                                             | Evidence                                                                                                                                                                                         | Severity      | Proposed fix                                                                                                               | Size | Depends on                               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- | -------------------------------------------------------------------------------------------------------------------------- | ---- | ---------------------------------------- |
| Three versions of the feature page order        | `page-order.md` (skill), `row-editing-poc/page-template.md`, handoff `Doc Article.md` (`4-site-and-ds` §7)                                                                                       | blocks launch | Keep `page-order.md`, the newest, and add an optional Styling section before Accessibility. Mark the other two as replaced | S    | Two ways to make a page                  |
| No page order for other page types              | `4-site-and-ds` §7: nothing for getting started, guide or overview pages                                                                                                                         | blocks launch | Add one short order per type, from `6-reference-sites`, "Recommended rules per page type"                                  | S    | Three versions of the feature page order |
| Author rules missing                            | `4-site-and-ds` §7: links, voice, callout choice, frontmatter keys, descriptions, API table columns                                                                                              | blocks launch | One reference file in the `docs-page` skill                                                                                | S    | Two ways to make a page                  |
| Demo rule teaches an outdated way to read a row | **Checked:** `references/demos.md:25` says render rows do not carry the fields. `main:libs/table/src/api/types.ts` has `data` and `cells` on `RenderRow`, and the guide examples read `row.data` | blocks launch | Correct the rule, then the sorting demos that use `data()[row.sourceIndex]`. Row forms still need `sourceIndex`            | S    | Site branch is behind main               |
| Site docs are out of date                       | `CONTEXT.md` says no docs pages, no Shiki, 16 components; `Routing and Page State.md` still requires `/docs` slugs (**checked**); contents-column docs deny scroll tracking (`4-site-and-ds`)    | later         | One pass over the named files after the site lands                                                                         | S    | Site branch is behind main               |

### Design system components

| Gap                                           | Evidence                                                                                                                                                                                                                   | Severity      | Proposed fix                                                                                            | Size | Depends on                                |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------- | ---- | ----------------------------------------- |
| No table block for API and wide tables        | `4-site-and-ds` §2: plain tables with prose styles, no sideways scroll. Its old spec was dropped (`CONTEXT.md`, Descoped)                                                                                                  | blocks launch | One table component: fixed columns, visible "required", focusable scroll area on narrow screens         | M    | The new look has no written spec          |
| Demo window is unfinished                     | **Checked:** no `tabpanel` role in `src/app`. Files are joined into one text (`demos/docs/decisions.md:17`). Load failure is a bare paragraph (`demo-block.html`). Row-editing demos will have 4 to 10 files (`2-stories`) | blocks launch | Add panel roles, designed loading and error states, and the source layout from decision 6               | M    | Frames needed before launch               |
| Overview page type not built                  | **Checked:** `content/overview.md` is a hidden "Section Landing". No such template exists, so the menu has no root item                                                                                                    | blocks launch | Build it as a link list from the menu, then show it in the menu                                         | S    | Menu does not follow the decided grouping |
| Not Found page has no menu or search          | **Checked:** `pages/not-found/not-found.html` is a bare block. `Not Found.md` keeps navbar, sidebar and footer                                                                                                             | blocks launch | Wrap it in the docs shell with nothing active                                                           | S    | Site branch is behind main                |
| Heading links, install tabs and steps missing | `4-site-and-ds` §1 and §2                                                                                                                                                                                                  | later         | Heading links first, they are specified. Install tabs and numbered steps with the getting started pages | M    | Frames for other pages                    |
| Components have no tests                      | `4-site-and-ds`: one spec file in the whole site                                                                                                                                                                           | later         | Cover the drawer, search navigation and demo loading first                                              | M    | Site tests are skipped in CI              |

### Designs

| Gap                              | Evidence                                                                                                                                                                                                                                       | Severity      | Proposed fix                                                                                                                 | Size | Depends on                        |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---- | --------------------------------- |
| The new look has no written spec | The "Sorting v3" frame is the decided direction (`build-docs-zone/plan.md:22`), but `APPLE-2026-REVIEW.md` is not in the repo and the "spec wins over frame" rule still stands (`docs/CONVENTIONS.md:8`). `5-designs` §3 lists the differences | blocks launch | Write one shell spec from the frame: panel sizes, breakpoint, type sizes, code block rule. Record that v3 wins for the shell | M    | Site work is only on this machine |
| Frames needed before launch      | `5-designs` §6: phone menu, demo window states, search loading and failure have no frame                                                                                                                                                       | blocks launch | Three small frames, with the briefs in `5-designs` §6. Decision 7                                                            | M    | The new look has no written spec  |
| Frames for other pages           | `5-designs` §6: getting started, overview, guide, Not Found                                                                                                                                                                                    | later         | Derive from the feature page and existing specs. Draw a frame only if the result looks wrong                                 | M    | The new look has no written spec  |
| No logo or share image           | `Assets and Content Source.md:36-39`. A `public/favicon.ico` exists; whether it is ours was not checked                                                                                                                                        | blocks launch | Decision 10                                                                                                                  | S    | Old package name in site work     |

### Demos

| Gap                              | Evidence                                                                                                                                              | Severity      | Proposed fix                                                                                                                                                      | Size | Depends on                                                                                                                             |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Most stories have no demo        | 30 stories: 26 to move, 2 to merge, 2 to drop (`2-stories`). Registry has 6 demos and only `row-editing/live-table` comes from a story (**checked**)  | blocks launch | Port per feature from `origin/main`, whose grouping templates have keyboard support this checkout lacks. Order: selection, tree, filtering, grouping, row editing | L    | No shared fake server for demos; Demo styles are copied and fixed; Three versions of the feature page order; Demo window is unfinished |
| No shared fake server for demos  | **Checked:** `forceFailure` is used in 9 story files. Demos get no inputs (`demo-block.html`) and may not use a network (`demos/docs/decisions.md:9`) | blocks launch | One small helper that returns rows after a delay and can fail. The switch comes from decision 5                                                                   | M    | Site branch is behind main                                                                                                             |
| Demo styles are copied and fixed | 22 lines with literal colours across the demo files (**checked** by search), same table CSS in each (`4-site-and-ds` §6)                              | blocks launch | One shared demo table stylesheet built on site tokens                                                                                                             | S    | Site branch is behind main                                                                                                             |
| Features with no story to port   | `2-stories`, "Features with no story": detail panel, column schema and column changes, custom feature, row move animation                             | blocks launch | Start from the compiled examples in `main:libs/table/guide/examples/`; detail panel, column schema and custom feature have one                                    | M    | Demo styles are copied and fixed; Three versions of the feature page order                                                             |
| No demo that combines features   | `6-reference-sites`: needed for a live table on the home page                                                                                         | later         | One table with sorting, filtering and selection                                                                                                                   | M    | Most stories have no demo                                                                                                              |
| Story and demo copies can drift  | `2-stories`, "Share or copy": the one port already does less than its story                                                                           | later         | Name the source story in each demo and list unported behaviour there                                                                                              | S    | Most stories have no demo                                                                                                              |
| No "open in StackBlitz"          | `7-platform` §6                                                                                                                                       | later         | Add it once demos can install the package                                                                                                                         | M    | Package is not confirmed on npm                                                                                                        |

### Written docs

| Gap                                    | Evidence                                                                                                                                                                                                        | Severity      | Proposed fix                                                                                                                                          | Size | Depends on                                                                                                                            |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Most feature pages are missing         | **Checked:** `content/` has 4 pages. `3-docs-and-api` §4 lists filtering, selection, grouping, tree, detail panel, optimistic updates, computed values, row animation, and the core table, column and row pages | blocks launch | Write from the guide facts, story prose and internal specs. Remove "story", "canvas" and decision ids. Skip the stale paragraph at `grouping.mdx:380` | L    | Site pages and library guide are not linked; Two ways to make a page; Menu does not follow the decided grouping; Author rules missing |
| Getting started is one page            | Only the introduction exists. Installation and first table are missing                                                                                                                                          | blocks launch | Two pages from `main:libs/table/guide/getting-started.md` and the package README                                                                      | S    | No page order for other page types; Package is not confirmed on npm                                                                   |
| No styling page                        | `3-docs-and-api` §3: `data-*` attributes are set by directives but absent from the guide                                                                                                                        | blocks launch | One page listing attributes, CSS variables and the animation stylesheet                                                                               | M    | No page order for other page types                                                                                                    |
| No accessibility and keyboard page     | `3-docs-and-api` §3: arrow, Home, End and page keys ship in `directives/keyboard-nav.ts` with no key table                                                                                                      | blocks launch | One page: key table, what the library sets, what you set                                                                                              | M    | Two answers on who sets aria-sort; No page order for other page types                                                                 |
| Row editing page breaks the page order | **Checked:** no Accessibility section and its demo sits inside Recipes (`row-editing.page.html:73`)                                                                                                             | blocks launch | Add the section, move the demo up, and say that no Escape or Enter handling ships                                                                     | S    | Three versions of the feature page order                                                                                              |
| Home page makes wrong claims           | **Checked:** "Built for Angular 19+" (`home.content.ts:10`), but the package needs Angular 22.3 (`main:libs/table/package.json`)                                                                                | blocks launch | Correct the version and check every other claim against main                                                                                          | S    | Site branch is behind main                                                                                                            |
| Extra guides missing                   | `3-docs-and-api` §3: server data, pagination recipe, common mistakes, coming from TanStack, AI agents, changelog, glossary                                                                                      | later         | Mistakes and AI agents first: the guide text is ready                                                                                                 | M    | Most feature pages are missing                                                                                                        |

### API reference

| Gap                                                 | Evidence                                                                                                                  | Severity      | Proposed fix                                                                                                                                           | Size | Depends on                                                              |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | ----------------------------------------------------------------------- |
| API tables are typed by hand                        | `row-editing-poc/build-plan.md:20,62`. **Checked:** `api.json` on main has signature, members, inputs and selectors       | blocks launch | The content generator turns a marker such as `::api withSorting` into tables from `api.json`. Replace the hand-typed tables on sorting and row editing | M    | Two ways to make a page; No table block for API and wide tables         |
| API text is thin                                    | **Checked:** 40 of 182 entries have no summary, and 110 of 219 members have no description                                | blocks launch | Write the missing comments in the library source, starting with `TableStore`, `RenderRow`, `ColumnDef` and the config types. Regenerate the catalog    | M    | Site branch is behind main                                              |
| Half the exports name no page                       | **Checked:** guide pages list 88 of 182 symbols. `3-docs-and-api` §1 proposes a page for all 182                          | blocks launch | Use that list as the map. Add a check that every export appears on one page                                                                            | S    | Menu does not follow the decided grouping; API tables are typed by hand |
| Attributes and CSS variables are not in the catalog | **Checked:** no such field in `api.json`                                                                                  | later         | Hand-write them on the styling page now, extend the catalog later                                                                                      | M    | No styling page                                                         |
| One wrong comment on an exported type               | **Checked:** `engine/render-stages.ts` says `RenderNode` is never exported; `main:libs/table/src/index.ts:144` exports it | later         | Fix the comment before the custom features page is written                                                                                             | S    | none                                                                    |

### Accessibility

| Gap                                              | Evidence                                                                                                                                          | Severity      | Proposed fix                                                                                              | Size | Depends on                                                                                                                            |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------- |
| No skip link, and focus stays put on page change | **Checked:** no skip link and no heading focus in `src/app`. Both are specified (`Focus and Keyboard.md:55,95`)                                   | blocks launch | Add both in the docs shell                                                                                | S    | Site branch is behind main                                                                                                            |
| Two answers on who sets aria-sort                | **Checked:** ADR-0029 says directives own it; `api.json`, `guide/sorting.md` and the package README say you set it. Issues #104 and #199 are open | blocks launch | Document what ships: you set it. The same holds for `aria-selected`. Link the ADR as the future direction | S    | Site branch is behind main                                                                                                            |
| Nobody has checked the site for accessibility    | `7-platform` §10                                                                                                                                  | blocks launch | One manual keyboard and screen reader pass before launch. Automatic checks on built pages afterwards      | M    | No docs menu on small screens; Demo window is unfinished; No skip link, and focus stays put on page change; Most stories have no demo |

### Platform and launch

| Gap                                         | Evidence                                                                                                                                                                                                                          | Severity      | Proposed fix                                                                                              | Size | Depends on                                                              |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------- | ---- | ----------------------------------------------------------------------- |
| Pages are empty until scripts run           | **Checked:** no `outputMode` in `project.json` and no `@angular/ssr`. `scroll-to-top.ts` uses `window`; `doc-article.ts` and the demo source loader fetch at runtime, which will likely fail in a static render (`7-platform` §1) | blocks launch | Static rendering at build time. Guard `window`, and ship demo source as modules, not fetched files        | M    | Two ways to make a page                                                 |
| No page descriptions, share tags or sitemap | **Checked:** `src/index.html` has one title and nothing else                                                                                                                                                                      | blocks launch | Add a `description` key to each page. Write tags from page state. Generate `sitemap.xml` and `robots.txt` | M    | Pages are empty until scripts run; No host; No logo or share image      |
| No host                                     | `7-platform` §9: no deploy workflow or host config                                                                                                                                                                                | blocks launch | Decision 9, then a deploy with a preview per PR                                                           | S    | Pages are empty until scripts run                                       |
| No real 404 response                        | `Not Found.md:33` requires one. Today it is a client route (`7-platform` §14)                                                                                                                                                     | blocks launch | Render the page to `404.html` after the build                                                             | S    | Pages are empty until scripts run; Not Found page has no menu or search |
| Package is not confirmed on npm             | **Checked:** `main:.github/workflows/release.yml:11` says the owner publishes the first version by hand. Whether that happened is unknown                                                                                         | blocks launch | You publish under the new name. Decision 8                                                                | S    | Old package name in site work                                           |
| Site tests are skipped in CI                | **Checked:** `main:.github/workflows/ci.yml:40` excludes `ng-table` for a known failing test                                                                                                                                      | later         | Find the failure, fix the code, remove the exclusion                                                      | M    | Site branch is behind main                                              |
| No link check                               | `7-platform` §11                                                                                                                                                                                                                  | later         | Crawl the built pages on each PR                                                                          | S    | Pages are empty until scripts run                                       |
| No `llms.txt` for the site                  | `7-platform` §8                                                                                                                                                                                                                   | later         | Generate it with clean Markdown copies of each page                                                       | S    | Most feature pages are missing                                          |
| Small extras                                | `7-platform` §5, §7, §12, §13: build-time highlighting, version label, speed checks, visitor counts                                                                                                                               | later         | Version label first. The rest only when needed                                                            | M    | No host                                                                 |

## 3. Decisions only you can make

In dependency order. Each blocks the work named under "Unblocks".

### Decision 1. Does the rename to `ng-signal-table` land before the site?

- **Rename first.** PR #305 is clean. Its script then fixes the site branch in one run.
- **Site first.** The site lands sooner, but #305 conflicts and its script has to run again.

**Recommendation:** rename first. Every page, demo and install command carries the name.
**Unblocks:** the rebase onto main, page writing, publishing.

### Decision 2. How does a Markdown page become a web page?

The plan says the site renders Markdown (`build-docs-zone/plan.md:4,18`). The newer `docs-page` skill
says pages are hand-written. No ADR settles it.

- **Render Markdown in the browser** (committed code). One file per page and no drift. Needs trusted raw
  HTML and a fetch, which also gets in the way of static rendering.
- **Hand-write a component per page** (newest code). Free layout and no raw HTML. About 20 more pages
  with two copies of every sentence, and the check does not compare prose.
- **Generate the component from the Markdown at build time.** One file per page, no raw HTML, no fetch.
  Costs a few days to extend the generator, plus escaping of `{` and `@`.

**Recommendation:** generate at build time. The skill's Markdown-to-component table is already a
one-to-one mapping, so a script can apply it. Keep hand-written components for Home and special pages.
**Unblocks:** page writing, the generated API tables, static rendering, CI checks.

### Decision 3. Where does page text live, now that the library ships a guide?

`apps/site/content/` was chosen before `libs/table/guide/` existed (`build-docs-zone/plan.md:16`).

- **The site publishes the guide as is.** One text. The guide is short and written for agents and npm
  readers: its sorting page is 58 lines and has no place for live demos.
- **Two separate texts.** Full freedom. Facts can disagree, with nothing to warn you.
- **Two texts, shared facts.** Site pages stay in `content/`. API tables come from `api.json`, and a
  check compares the symbols each guide page names with the site page.

**Recommendation:** two texts, shared facts. The site sorting page is 280 lines with five demos, so the
two serve different readers. Names, types and defaults are what drifts, and those get one source.
**Unblocks:** all feature pages and the API tables.

### Decision 4. What replaces the "Columns" section in the menu?

Four sections are decided: Getting Started, Features, Columns, Guides. The Columns entries planned then
were seven design notes. The guide now covers columns in one page, and the core table, row rendering
and row writing pages have no section.

- **Keep "Columns" with one page.** No change to the decision. Three core pages need another home.
- **Rename it "Core"** with Table, Columns, Rows and rendering, Writing rows. One word changes.
- **Use the eight groups** in `3-docs-and-api` §4. Everything has a place. Long menu with thin groups.

**Recommendation:** rename it "Core". Put custom features in Guides and resources at the end of Guides.
**Unblocks:** final addresses, the page list, the map from exports to pages.

### Decision 5. How does a demo show a slow or failing save?

Nine story files have a failure switch. Site demos have no controls and no network.

- **Success only; describe failures in text.** Cheapest. Loses the point of the rollback demos.
- **A switch inside each demo's own code.** Simple and visible. Clutters the code a reader copies.
- **A "Fail next request" switch on the demo window**, shown only for demos that use the shared fake
  server. Demo code stays clean. Costs one shared mechanism.

**Recommendation:** the switch on the demo window, with a fixed delay and no latency slider. One
mechanism covers every network demo.
**Unblocks:** row editing, server filtering, server-decided and collapsible grouping demos.

### Decision 6. Does the Source tab show one long text or one tab per file?

Joining files is a recorded choice (`demos/docs/decisions.md:17`), made when demos had three files.

- **Keep the joined text.** No work. Hard to use with the larger demos.
- **One tab per file, main file first.** Matches Material, Base UI and Radix. Changes the demo window.
- **Tabs, with code cut off until "View code".** Keeps prose on screen. Hides setup code by default.

**Recommendation:** one tab per file. Preview and Source already share the space, so the cut-off adds
little.
**Unblocks:** the demo window and its frame.

### Decision 7. Who draws the missing frames?

- **You, in the design project,** with the briefs in `5-designs` §6. Best match. Waits for your time.
- **Agents build straight from "Sorting v3" and the specs, and you review in the browser.** Fastest.
  More rounds on the phone menu.
- **Split.** You draw the phone menu, demo window states and search states. Agents derive the rest.

**Recommendation:** split. Those three have behaviour that no frame shows. The other pages reuse parts
that exist.
**Unblocks:** the phone menu, the demo window, search loading and failure.

### Decision 8. Does the site wait for the package on npm?

- **Publish first.** The install command works on day one. You publish the first version by hand.
- **Launch with a "not on npm yet" label.** Sooner. The install page and the home command do not work.

**Recommendation:** publish first, under the new name. Check that the name is free before you merge the
rename; this step did not query npm.
**Unblocks:** installation page, home install row, StackBlitz later.

### Decision 9. Which host, and which address?

The address is needed for share tags and the sitemap.

- **Cloudflare Pages.** Preview per PR, custom 404, redirects, free cookie-less visitor counts.
- **Netlify.** Preview per PR. Its 404 handling was not checked.
- **GitHub Pages.** No new account. Custom 404 works. Previews per PR were not checked.

**Recommendation:** Cloudflare Pages on its free address, moving to your own domain when you have one.
Prices and plan limits were not checked. You create the account.
**Unblocks:** deploy, share tags, sitemap, launch.

### Decision 10. Do we launch without drawn artwork?

The logo, its favicon and the share image do not exist, and the asset spec forbids stand-in artwork.

- **Text only.** The product name as text, and a share image made from that text. Ready at once.
- **Wait for a logo from you or a designer.** Better first impression. Adds an outside dependency.

**Recommendation:** text only. The spec already defines the product name as text, and a logo can replace
the reserved box later without layout changes.
**Unblocks:** share tags and the navbar.

### Already decided

Do not ask these again. Paths are under `docs/` unless noted.

| Topic                                       | What was decided                                                                         | Where                                                               |
| ------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Commit the unsaved site work                | Done on `feat/row-editing-poc` while this step ran                                       | commit 84620628                                                     |
| API tables in the page or on own pages      | In each feature page. A separate API page type stays unused for now                      | `work/docs-zone/active/site-overview/site-overview.md:70`           |
| Examples gallery at launch                  | Not in scope. Examples stay on feature pages, which still covers "every story is a demo" | same line                                                           |
| API tables typed or generated               | Typed for the first page only, generated afterwards                                      | `work/docs-zone/active/row-editing-poc/build-plan.md:20,62`         |
| Shared or copied demo code                  | Copied. Each demo is owned by the site, with data in memory                              | `build-docs-zone/plan.md:20`; `src/app/demos/docs/decisions.md:3-9` |
| Menu grouped by feature or by layer         | By feature                                                                               | `site-overview.md:85`                                               |
| Addresses                                   | No `/docs` prefix. Features live at `/features/<name>`                                   | `design-handoff/specs/Content Model.md:56`; `build-plan.md:25`      |
| Menu depth                                  | Two levels. A long feature gets a second flat entry                                      | `Content Model.md:41`; `page-template.md:18`                        |
| Where menu order lives                      | `content/nav.yml`, with entry fields in each page's frontmatter                          | `Content Model.md:178`                                              |
| Look of the docs shell                      | The v3 design: floating panels and pill menu items                                       | `build-docs-zone/plan.md:22`                                        |
| Search                                      | No library, one generator, hidden pages not indexed                                      | `build-docs-zone/search-decisions.md:12-25`                         |
| Light theme                                 | None, dark only                                                                          | `design-handoff/specs/Coverage Review.md:82`                        |
| Version picker, breadcrumbs, edit-page link | Out                                                                                      | `Coverage Review.md:49`                                             |
| Unsettled row-editing API                   | Shown and marked "may change"                                                            | `build-plan.md:26`                                                  |
| Fonts                                       | Google Fonts                                                                             | `design-handoff/specs/Assets and Content Source.md:62`              |

Consequence of the first two rows: all API is covered only if every export has a page. The gap "Half the
exports name no page" guards that. A lookup index of all exports can be added later.

## 4. Contradictions and how they were resolved

| Contradiction                                                                                                                  | Resolution                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `7-platform` body says the package, guide and API extractor do not exist. Its Corrections and `3-docs-and-api` say they do     | They exist on main (**checked**). Ignore sections 0 and 4 of that report                              |
| `1-branches` matches 9 commits of the 272 branch to main, two of them by patch id. The main session matched all 10 by patch id | The main session's check wins. Nothing to land either way                                             |
| `3-docs-and-api` says generate the site from the guide. The plan, the skill and the long sorting page keep site text separate  | Share facts, not text. Put to you as decision 3                                                       |
| `4-site-and-ds` reads the new code as favouring hand-written pages. The plan says render Markdown                              | Both are true of their date. Not settled, so decision 2                                               |
| `6-reference-sites` wants sub-pages for grouping and row editing. The Content Model allows two menu levels                     | The recorded rule wins. Use a second flat entry such as "Row Editing Recipes" if a page gets too long |
| `6-reference-sites` names sections Setup and Examples. The skill uses Import, Usage and Recipes                                | The skill wins: two pages already follow it. Its "Requires" line is worth adding to the intro         |
| `6-reference-sites` and `3-docs-and-api` propose different menu groups from the decided four                                   | The decided four stand. Only the Columns section is reopened, in decision 4                           |
| `6-reference-sites` and the goal mention a gallery and an API index. The 2026-11-27 decision leaves both unused                | The decision stands. Both are later ideas                                                             |
| `2-stories` counts 16 stories with network or controls. This step found 9 files with a failure switch                          | Both hold. The 9 need the shared fake server; the rest need ordinary on-screen controls               |
| `2-stories` could not check the story list on main                                                                             | The main session confirmed it is identical. Some file contents differ, so port from main              |
| `row-editing-poc/build-plan.md` marks search recents as done. `4-site-and-ds` says they are fake                               | The code shows fixtures (**checked**). Not done                                                       |
| `5-designs` and the asset spec say there is no favicon. `index.html` links one                                                 | The file exists (**checked**). Whether it is our mark is unknown                                      |
| The handoff says specs win over frames. Plan item D7 adopts the v3 frame                                                       | v3 wins for the shell. Specs still win elsewhere. Write that exception down                           |
| `5-designs` notes v3 has "Edit on GitHub". The coverage review ruled it out                                                    | The recorded decision wins until you say otherwise                                                    |
| The breakpoint is 1099px in v3, and 1023px in specs and code                                                                   | Keep 1023px until the v3 shell spec is written, and settle it there                                   |
| The routing spec says hidden pages are searchable. Search decisions and the Content Model say not                              | The newer decision wins: not searchable                                                               |
| ADR-0029 says directives set `aria-sort`. The guide and the catalog say you do                                                 | Document what ships: you set it                                                                       |

## 5. Order of the areas

```mermaid
graph TD
  L[Landing existing work] --> P[Content pipeline]
  L --> N[Navigation and routes]
  L --> D[Designs]
  L --> DH[Demo helper and styles]
  L --> AT[API text in library source]
  P --> T[Templates and author rules]
  D --> C[Design system components]
  D --> PM[Phone menu]
  N --> PM
  P --> R[Generated API tables]
  C --> R
  T --> W[Written docs]
  N --> W
  T --> M[Demo ports]
  C --> M
  DH --> M
  P --> S[Static rendering]
  S --> H[Host, 404, share tags]
  W --> A[Accessibility pass]
  M --> A
  R --> A
  PM --> A
  A --> G[Launch]
  H --> G
  K[Package on npm] --> G
  AT --> R
```

- **First, alone:** landing existing work. Its order is save the last script line, rename, rebase.
- **Then at the same time:** content pipeline; designs; navigation and search fixes; demo helper and
  styles; API text in the library source; publishing the package.
- **After the pipeline:** templates and author rules; static rendering. These two can overlap.
- **After templates and components:** written docs and demo ports, one worker per feature. A feature's
  page and its demos belong to the same worker, because both edit the same Markdown file.
- **Shared files to guard:** `content/nav.yml`, `demo.registry.ts` and the generated manifest. Write all
  menu entries up front, and let one worker regenerate.
- **Last:** the accessibility pass, then launch.

Dependency: landing → pipeline → templates → docs and demos → accessibility pass → launch.
Parallel-safe after landing: [pipeline, designs, navigation, demo helper, API text, package].

## Not verified

- The ng-primitives visual study (step 7b in the plan) was added while this step ran and is not included.
  Read it before decision 7, and before you fix the page order.
- Whether the site compiles on Angular 22.3, and how it looks or behaves in a browser.
- Whether either package name is published or free on npm.
- Static rendering behaviour. The `window` and fetch risks are read from code.
- Host prices and limits, and whether the favicon is our own.
- Prose accuracy of the guide, the stories and the four existing pages.
- Line references without **Checked** come from the finding files.
