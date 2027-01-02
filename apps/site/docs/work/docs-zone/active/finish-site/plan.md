# Finish the docs site: build plan

Step 10 of `research-plan.md`, written 2027-01-02. Other sessions execute it.

**Read first, in this order:** `decisions.md` (wins over every other file), this plan,
then the finding files a step names. `gaps.md` holds the evidence for each gap.

How to read it:

- **W** is this folder: `apps/site/docs/work/docs-zone/active/finish-site/`.
- A path with no other root starts at the repo root.
- **Checked** means the plan author opened the source on 2027-01-02.
  **Unverified** means nobody confirmed it. Facts with no mark come from `findings/`.
- "main" means `origin/main` at commit 427f775c.
- Library names use the new spelling (`ng-signal-table`, `ngTable*`), because the
  rename lands first. Before step 2 the code still says `@ngp/table` and `ngpTable*`.
- "Guide" means the short Markdown guide that ships inside the npm package
  (`libs/table/guide/`). "Site page" means a page on the docs site.
- "Generator" means the script that turns Markdown into site pages and guide pages.
- "Frame" means a screen the user draws in Claude Design (decision 7).
- Nothing was built, served or tested for this plan.

Rules for every session:

- Builds, tests, servers, installs and browser checks run only after the user says yes.
  Each step marks them **Ask first**.
- Typecheck with `npx nx run ng-table:typecheck`. The target exists on main (**checked**,
  `apps/site/project.json`). If it reports a `.ts` error, fix it and run it again: templates
  are only checked on a clean second run.
- Existing tests are read-only. If one fails, fix the code. If the fix conflicts with a
  decision, stop and ask.
- Do not run prettier by hand. The commit hook formats.
- No direct push to `main`. Rebase-merge only.

## 1. Target

### What "finished" means at launch

1. The site is public on Cloudflare Pages, as static HTML, with a real 404 response.
2. It has 26 pages: Home, 24 docs pages and Not Found (section 2).
3. Every story that teaches something is a live demo: 28 of 30. Two are dropped with a
   reason (section 4).
4. Every public export of the library appears on exactly one page, in an API table made
   from `api.json`. Main has 182 exports (**checked**).
5. Each feature text exists once. The same file produces the site page and the guide page.
6. The look follows the "Suggested" values (decision 12) and the approved frames.
7. The docs work on a phone: menu, search, demos and wide tables.
8. One manual keyboard and screen reader pass is done and its blocking findings are fixed.
9. A real logo, tab icon and share image are in place (decision 10).
10. CI fails on stale content, a missing demo, a broken internal link or an export with no page.

The npm release is not required. Home and Installation show a "not on npm yet" label.

### Later, not at launch

| Topic                                                             | Why it waits                                                                            |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| "Open in StackBlitz"                                              | Needs the npm package (decision 8)                                                      |
| Live table on Home                                                | The combined demo ships on a guide page first. Home's frame covers only the setup block |
| Automatic accessibility and speed checks                          | The manual pass comes first                                                             |
| `llms.txt` and Markdown copies for the site                       | The guide and MCP server already serve AI tools                                         |
| Version label, build-time code colouring, visitor counts          | Small extras. Visitor counts are not decided                                            |
| Attributes and CSS variables extracted from source                | Written by hand on the Styling page first                                               |
| Own domain                                                        | Decision 9 starts on the free address                                                   |
| Examples gallery, separate API pages, light theme, version picker | Decided out (`gaps.md`, "Already decided")                                              |

## 2. Page list

"Source" files live in `libs/table/content/`, the proposed home of shared text (step 5
records it). "Step" is the step that writes the final page. "New" means no site page exists
today. "Guide text" names the page on main that seeds it.

| #   | Section and order | Page               | Address                           | Type            | Source file                                        | Demos                                                                                                                          | Status today                                       | Step   |
| --- | ----------------- | ------------------ | --------------------------------- | --------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- | ------ |
| 1   | not in menu       | Home               | `/`                               | Home            | hand-written, `apps/site/src/app/pages/home/`      | none at launch                                                                                                                 | Built. Wrong claims, dead links                    | 21, 22 |
| 2   | Getting Started 1 | Introduction       | `/getting-started/introduction`   | Getting started | `getting-started/introduction.md`                  | none                                                                                                                           | Exists, short                                      | 23     |
| 3   | Getting Started 2 | Installation       | `/getting-started/installation`   | Getting started | `getting-started/installation.md`                  | none                                                                                                                           | New. Guide text: `getting-started`                 | 23     |
| 4   | Getting Started 3 | First table        | `/getting-started/first-table`    | Getting started | `getting-started/first-table.md`                   | `getting-started/first-table`                                                                                                  | New. Guide text: `getting-started`                 | 23     |
| 5   | Getting Started 4 | AI agent setup     | `/getting-started/ai-agent-setup` | Getting started | `getting-started/ai-agent-setup.md`                | none                                                                                                                           | New. Guide text: `agent-setup`                     | 22     |
| 6   | Core 1            | Table              | `/core/table`                     | Core            | `core/table.md`                                    | reuses `getting-started/first-table`                                                                                           | New. Guide text: `getting-started`                 | 23     |
| 7   | Core 2            | Columns            | `/core/columns`                   | Core            | `core/columns.md`                                  | `columns/show-hide-reorder`                                                                                                    | New. Guide text: `column-schema`                   | 23     |
| 8   | Core 3            | Rows and rendering | `/core/rows-and-rendering`        | Core            | `core/rows-and-rendering.md`                       | `rows-and-rendering/empty-states`                                                                                              | New. Guide text: `getting-started`                 | 23     |
| 9   | Core 4            | Writing rows       | `/core/writing-rows`              | Core            | `core/writing-rows.md`                             | `writing-rows/add-change-remove`                                                                                               | New. Guide text: `getting-started`                 | 23     |
| 10  | Features 1        | Sorting            | `/features/sorting`               | Feature         | `features/sorting.md`                              | 5, all exist                                                                                                                   | Exists at `/state-layer/sorting`                   | 24     |
| 11  | Features 2        | Filtering          | `/features/filtering`             | Feature         | `features/filtering.md`                            | 2                                                                                                                              | New. Guide text: `filtering`                       | 24     |
| 12  | Features 3        | Selection          | `/features/selection`             | Feature         | `features/selection.md`                            | 4                                                                                                                              | New. Guide text: `selection`                       | 25     |
| 13  | Features 4        | Row editing        | `/features/row-editing`           | Feature         | `features/row-editing.md`                          | 6                                                                                                                              | Exists, breaks the page order                      | 26     |
| 14  | Features 5        | Grouping           | `/features/grouping`              | Feature         | `features/grouping.md`                             | 7                                                                                                                              | New. Guide text: `grouping`                        | 27     |
| 15  | Features 6        | Detail panel       | `/features/detail-panel`          | Feature         | `features/detail-panel.md`                         | `detail-panel/order-details`                                                                                                   | New. Guide text: `detail-panel`                    | 25     |
| 16  | Features 7        | Tree               | `/features/tree`                  | Feature         | `features/tree.md`                                 | 3                                                                                                                              | New. Guide text: `tree`                            | 25     |
| 17  | Features 8        | Optimistic updates | `/features/optimistic-updates`    | Feature         | `features/optimistic-updates.md`                   | `optimistic-updates/live-with-rollback`                                                                                        | New. Guide text: `optimistic`                      | 26     |
| 18  | Features 9        | Computed values    | `/features/computed-values`       | Feature         | `features/computed-values.md`                      | `computed-values/derived-values`                                                                                               | New. Guide text: `computed-state`                  | 27     |
| 19  | Features 10       | Row animation      | `/features/row-animation`         | Feature         | `features/row-animation.md`                        | `row-animation/row-move`                                                                                                       | New. No guide page                                 | 27     |
| 20  | Guides 1          | Styling            | `/guides/styling`                 | Guide           | `guides/styling.md`                                | `styling/row-states`                                                                                                           | New. No guide page                                 | 28     |
| 21  | Guides 2          | Server data        | `/guides/server-data`             | Guide           | `guides/server-data.md`                            | `server-data/load-and-retry`, `server-data/server-decided-groups`                                                              | New. No guide page                                 | 28     |
| 22  | Guides 3          | Combining features | `/guides/combining-features`      | Guide           | `guides/combining-features.md`                     | `combining-features/sort-filter-select`, `combining-features/editing-with-sorting`, `combining-features/editing-with-grouping` | New. Guide text: compatibility table in `mistakes` | 28     |
| 23  | Guides 4          | Custom features    | `/guides/custom-features`         | Guide           | `guides/custom-features.md`                        | `custom-features/paging`                                                                                                       | New. Guide text: `custom-feature`                  | 28     |
| 24  | Guides 5          | Resources          | `/guides/resources`               | Guide           | `guides/resources.md`                              | none                                                                                                                           | New. Guide text: rest of `mistakes`                | 28     |
| 25  | Guides 6          | Accessibility      | `/guides/accessibility`           | Guide           | `guides/accessibility.md`                          | none                                                                                                                           | New. No guide page                                 | 28     |
| 26  | not in menu       | Not Found          | every unknown address             | Not Found       | hand-written, `apps/site/src/app/pages/not-found/` | none                                                                                                                           | Built without menu or search                       | 15, 32 |

Count: 4 + 4 + 10 + 6 = 24 docs pages, plus Home and Not Found = **26**.

Notes:

- **Overview goes away.** `/overview` exists today as a hidden page. Decision 4 has no
  Overview entry. Its useful text moves into Introduction (open question 4).
- **"Resources" is thin in decision 4.** The word has no recorded content. The plan gives it
  one page: common mistakes, TanStack names, changelog and links (open question 3).
- Addresses of moved pages need no redirect. The site was never public.
- The site has no page for row rules. They arrive with pull request #302 (step 29).

### Guide pages: which sources feed them

Main has 15 guide pages (**checked**). Their file names must not change: the package skill,
the MCP server and the evals name them.

| Guide page                          | Built from                                                                   | Step that finalises it |
| ----------------------------------- | ---------------------------------------------------------------------------- | ---------------------- |
| `index`                             | page titles and summaries of all sources                                     | 8                      |
| `getting-started`                   | `installation`, `first-table`, `table`, `rows-and-rendering`, `writing-rows` | 23                     |
| `column-schema`                     | `columns`                                                                    | 23                     |
| `agent-setup`                       | `ai-agent-setup`                                                             | 22                     |
| `sorting`, `filtering`              | same-named source                                                            | 24                     |
| `selection`, `detail-panel`, `tree` | same-named source                                                            | 25                     |
| `row-edit`, `optimistic`            | `row-editing`, `optimistic-updates`                                          | 26                     |
| `grouping`, `computed-state`        | `grouping`, `computed-values`                                                | 27                     |
| `custom-feature`, `mistakes`        | `custom-features`; `combining-features` and `resources`                      | 28                     |

`introduction`, `row-animation`, `styling`, `server-data` and `accessibility` are site only.
Adding guide pages for them is possible later and needs no new mechanism.

## 3. Page templates

Common to all docs pages:

- H1 comes from the page settings. The text starts with one short paragraph.
- Only H2 and H3 get anchors. Leave out an empty section. Never write "none".
- At most one sentence before a code block. Long explanations are site-only parts.
- Two callouts in normal use: note and warning. "Tip" stays available.
- Limit a page to about 5 demos. Row editing (6) and Grouping (7) go over on purpose
  (open question 7).
- Previous and next links come from the menu order.

### Feature page

| #   | Block                     | Required | Rule                                                                                              |
| --- | ------------------------- | -------- | ------------------------------------------------------------------------------------------------- |
| 1   | Intro paragraph           | yes      | What the feature does, in plain words                                                             |
| 2   | Requires line             | optional | Only when the compatibility table lists a requirement                                             |
| 3   | Comparison table          | optional | Only when the feature has several shapes, as Row editing does                                     |
| 4   | Live demo                 | yes      | Before any code                                                                                   |
| 5   | Import (H2)               | yes      | Smallest import                                                                                   |
| 6   | Usage (H2)                | yes      | TypeScript **and** markup together. Nothing shows on screen without markup                        |
| 7   | Schema (H2)               | optional | Only when the feature takes `schema`                                                              |
| 8   | Server side (H2)          | optional | Only where a `manual` mode or lazy loading exists: Sorting, Filtering, Tree. Links to Server data |
| 9   | Recipes (H2, one H3 each) | optional | One sentence on what to try, then the demo or code                                                |
| 10  | With other features (H2)  | optional | Only real interactions. Links to Combining features                                               |
| 11  | API Reference (H2)        | yes      | H3 per symbol, from `api.json`. An "Events" H3 when the feature has observables                   |
| 12  | Styling (H2)              | optional | `data-*` attributes and CSS variables this feature adds                                           |
| 13  | Accessibility (H2)        | yes      | Table 1: "The library sets / You set". Table 2: "Key / Action", only when it has own keys         |
| 14  | Limitations (H2)          | optional | Bullet list, the limit in bold                                                                    |

### Core page

1. Intro paragraph. 2. Live demo. 3. One H2 per idea: TypeScript and markup together.
2. API Reference. 5. Limitations (optional).

Required sections per page, from the AG Grid study:

- **Table:** the data signal, `trackBy`, the store of signals, features as arguments.
  Add "Row identity": a table of what works with and without a stable id. Add "Start from
  saved values": what each feature accepts at the start. Do not suggest one save call exists.
- **Columns:** typed values and `accessor`, rules, metadata, column writes.
- **Rows and rendering:** the render loop, row kinds, the `<div>` host, empty and no-match rows.
- **Writing rows:** insert, change, remove, and writing your own signal.

### Getting started page

1. Intro. 2. Requirements. 3. Numbered steps with code fully open. 4. Live result, when the
   page builds something. 5. Next: three or four links.

Installation uses package-manager tabs (npm, pnpm, yarn) and the release label.

### Guide page

1. One intro paragraph. 2. One H2 per idea: text, then code or a table. 3. A demo only where
   behaviour is the point. 4. Related: links.

- **Combining features:** order of work, then the compatibility table, then pairs with demos.
- **Server data:** loading, empty, no match, failed, retry, then server sorting and filtering.
- **Accessibility:** the full "library sets / you set" table and the key table by context.
  It claims no conformance level.

### Home

1. Navbar. 2. Claim, one-line text, two buttons. 3. Feature cards that link to their pages.
2. MCP setup block with the release label when needed. 5. Footer with real links only.

Home never shows `npm install` (decision 11).

## 4. Stories to demos

Source: `findings/2-stories.md`. Main has 29 story files (**checked**) with 30 story exports.
Port from main, not from this checkout: its grouping templates have keyboard support.

Four stories get another home page than in the finding file, so no page gets too long:
live-optimistic, async rule, sorting with editing, grouping with editing.

| #   | Story (export)                                                   | Result | Page                     | Demo name                                                                   | Step |
| --- | ---------------------------------------------------------------- | ------ | ------------------------ | --------------------------------------------------------------------------- | ---- |
| 1   | `row-edit/live-table` (`LiveBase`)                               | merge  | Row editing              | `row-editing/live-table` (exists; add sort and insert)                      | 26   |
| 2   | `row-edit/live-optimistic` (`LiveOptimistic`)                    | move   | Optimistic updates       | `optimistic-updates/live-with-rollback`                                     | 26   |
| 3   | `row-edit/gated-single-pessimistic` (`GatedSinglePessimistic`)   | move   | Row editing              | `row-editing/save-then-close`                                               | 26   |
| 4   | `row-edit/gated-single-optimistic` (`GatedSingleOptimistic`)     | move   | Row editing              | `row-editing/close-then-save`                                               | 26   |
| 5   | `row-edit/gated-multiple-optimistic` (`GatedMultipleOptimistic`) | move   | Row editing              | `row-editing/several-open-rows`                                             | 26   |
| 6   | `row-edit/gated-bulk-optimistic` (`GatedBulk`)                   | move   | Row editing              | `row-editing/add-many-rows`                                                 | 26   |
| 7   | `row-edit/form-write-mutations` (`FormDrivenMutations`)          | drop   | Row editing, Limitations | none: shows a wrong way to write; one paragraph says it better              | 26   |
| 8   | `row-edit/external-write` (`ExternalWrite`)                      | move   | Row editing              | `row-editing/server-push`                                                   | 26   |
| 9   | `row-edit/sorting-editing` (`SortingAndEditing`)                 | move   | Combining features       | `combining-features/editing-with-sorting`                                   | 28   |
| 10  | `row-edit/grouping-editing` (`GroupingAndEditing`)               | move   | Combining features       | `combining-features/editing-with-grouping`                                  | 28   |
| 11  | `filtering/client-filtering` (`Client`)                          | move   | Filtering                | `filtering/client-filters`                                                  | 24   |
| 12  | `filtering/server-filtering` (`Server`)                          | move   | Filtering                | `filtering/server-filters`                                                  | 24   |
| 13  | `filtering/server-filtering` (`ServerRequestFailure`)            | merge  | Filtering                | into `filtering/server-filters`: the "Fail next request" switch replaces it | 24   |
| 14  | `selection/multi-selection` (`Multi`)                            | move   | Selection                | `selection/several-rows`                                                    | 25   |
| 15  | `selection/single-selection` (`Single`)                          | move   | Selection                | `selection/one-row`                                                         | 25   |
| 16  | `selection/filtering-selection` (`FilteringAndSelection`)        | move   | Selection                | `selection/with-filtering`                                                  | 25   |
| 17  | `grouping/grouping-basic` (`Basic`)                              | move   | Grouping                 | `grouping/group-levels`                                                     | 27   |
| 18  | `grouping/grouping-when` (`When`)                                | move   | Grouping                 | `grouping/conditional-groups`                                               | 27   |
| 19  | `grouping/grouping-keys` (`Keys`)                                | move   | Grouping                 | `grouping/keys-and-labels`                                                  | 27   |
| 20  | `grouping/grouping-aggregates` (`Aggregates`)                    | move   | Grouping                 | `grouping/totals`                                                           | 27   |
| 21  | `grouping/grouping-columns` (`Columns`)                          | move   | Grouping                 | `grouping/grouped-columns`                                                  | 27   |
| 22  | `grouping/grouping-order` (`Order`)                              | move   | Grouping                 | `grouping/group-order`                                                      | 27   |
| 23  | `grouping/grouping-async-rule` (`AsyncRule`)                     | move   | Server data              | `server-data/server-decided-groups`                                         | 28   |
| 24  | `grouping/grouping-collapsible` (`Collapsible`)                  | move   | Grouping                 | `grouping/collapsible-groups`                                               | 27   |
| 25  | `grouping/grouping-selection` (`GroupSelection`)                 | move   | Selection                | `selection/whole-groups`                                                    | 25   |
| 26  | `tree/tree-basic` (`Basic`)                                      | move   | Tree                     | `tree/expand-and-collapse`                                                  | 25   |
| 27  | `tree/tree-filtering` (`Filtered`)                               | move   | Tree                     | `tree/filter-a-tree`                                                        | 25   |
| 28  | `tree/tree-row-click` (`RowClick`)                               | move   | Tree                     | `tree/row-click`                                                            | 25   |
| 29  | `composition/derived-state` (`DerivedState`)                     | move   | Computed values          | `computed-values/derived-values`                                            | 27   |
| 30  | `row-animation/row-animation-profile` (`Profile1000Rows`)        | drop   | none                     | none: a tool to measure speed, it teaches nothing                           | none |

Totals: 26 move + 2 merge + 2 drop = **30**. Same as `findings/2-stories.md`.

### Demos that have no story

| Demo                                    | Page               | Start from                         | Step   |
| --------------------------------------- | ------------------ | ---------------------------------- | ------ |
| 5 sorting demos (exist)                 | Sorting            | `apps/site/src/app/demos/sorting/` | 13, 24 |
| `getting-started/first-table`           | First table, Table | guide example `minimal-table`      | 23     |
| `columns/show-hide-reorder`             | Columns            | guide example `column-schema`      | 23     |
| `rows-and-rendering/empty-states`       | Rows and rendering | new                                | 23     |
| `writing-rows/add-change-remove`        | Writing rows       | guide text                         | 23     |
| `detail-panel/order-details`            | Detail panel       | guide example `detail-panel`       | 25     |
| `row-animation/row-move`                | Row animation      | new, small data                    | 27     |
| `styling/row-states`                    | Styling            | new                                | 28     |
| `server-data/load-and-retry`            | Server data        | `sorting/server-side-sorting`      | 28     |
| `combining-features/sort-filter-select` | Combining features | new                                | 28     |
| `custom-features/paging`                | Custom features    | guide example `custom-feature`     | 28     |

Launch total: 6 existing (5 sorting and the live table) + 26 ported + 10 new = **42 demos**.

Pull request #302 adds one more story, `row-schema/row-schema-demo` (**checked** on
`origin/feat/297-row-schema`). Step 29 covers it. It is not in the 30.

## 5. Steps

Words used in each step:

- **Size:** S is up to about 5 files. M is about 6 to 20. L is more than 20, or several
  review rounds. Sizes say how much work, not how many days.
- **Agent and model:** `builder` on sonnet, `architect` on opus, `scout` on haiku.
- **Frame:** whether the step waits for a drawing from the user.
- Every step that changes files ends in one pull request, with its own GitHub issue.

### Landing

#### Step 1. Save the work and stop the hook from breaking generated files

- depends_on: []
- Size: S. Agent: `builder`, sonnet. Frame: no.
- Goal: everything the site needs is in git, and generated files survive a commit.
- Why: the branch exists only on this machine. The commit hook formats
  `apps/site/public/content/`, so those files no longer match the generator.
- Where: the main checkout, branch `feat/row-editing-poc`.
- Files:
  - change `.prettierignore`, `package.json` (only the `site:pages:check` line)
  - regenerate `apps/site/public/content/**`
  - add all of W: `decisions.md`, `gaps.md`, `plan.md`, `design-options.html`,
    `design-pack/`, `findings/8-*.md`, `findings/9-*.md`, `research-plan.md`
  - add `.claude/story.json`, `.gitignore`
- Do:
  1. Add `/apps/site/public/content/` to `.prettierignore`. Keep the note above the two
     existing generated paths.
  2. Run `npm run site:content`. It is a generator, not a build.
  3. Stage only the files above. Leave out the `overrides` block in `package.json`,
     `package-lock.json`, `bench-prod.log`, `libs/table/debug-storybook.log` and every
     file under `libs/table/docs/` and `docs/discovery/`.
  4. Check that the two screenshot folders in `findings/` are still ignored by git.
  5. Commit with the `atomic-commit` skill, only when the user asks for the commit.
- Accept:
  - [ ] `npm run site:content:check` passes **after** the commit, not only before it.
  - [ ] `git status` shows no site file and no file of W.

#### Step 2. Merge the rename (user)

- depends_on: []
- Size: S. Agent: the user merges; a session only helps. Frame: no.
- Goal: main uses `ng-signal-table` (decision 1).
- Why: every page, demo and command carries the name.
- Files: none by hand. Pull request #305 changes them.
- Do:
  1. The user checks that `ng-signal-table` and `ng-signal-table-mcp` are free on npm.
     **Unverified.**
  2. The user merges #305. GitHub reports it as mergeable and clean (**checked**).
  3. Decide the order of pull request #302 (row rules). See open question 1. #302 was
     rebased on 2027-01-02 and is now clean too (**checked**). `gaps.md` still says it has
     conflicts. The two conflict with each other in at least 19 files (**checked** with
     `git merge-tree`), so whichever merges second needs work.
- Accept:
  - [ ] `git show origin/main:libs/table/package.json` says `"name": "ng-signal-table"`.
  - [ ] The order of #302 is written in `decisions.md`.

#### Step 3. Move the site work onto main under the new name

- depends_on: [1, 2]
- Size: M. Agent: `architect`, opus (conflicts need judgement). Frame: no.
- Goal: one pull request puts all current site work on main.
- Why: main is 42 commits ahead. The branch lacks the guide, `api.json` and Angular 22.3.
- Files:
  - conflict in `apps/site/content/state-layer/sorting.md`: keep ours, then check that it
    still says to subscribe to `sortChanged`
  - conflict in `apps/site/public/search-index.json`: regenerate, do not merge by hand
  - `package.json`: keep main's, add `site:pages:check`. Drop our `@analogjs` override
  - `package-lock.json`: main's
  - delete `apps/site/src/app/pages/doc-placeholder/`
  - change `apps/site/src/app/pages/docs/introduction/introduction.page.html`: add the
    `ngTableRowField` sentence that main has in `introduction.md`
- Do:
  1. Create one issue, "Land the docs site work". It covers #283 and #276. The repo rule is
     one issue per pull request, so this pull request closes the new issue only. The user
     closes #283 and #276 by hand with a link (open question 10).
  2. New worktree and branch `feat/<issue>-land-docs-site` from `feat/row-editing-poc`.
  3. Rebase onto `origin/main`. Expect the two conflicts above (**checked**).
  4. Run `node tools/rename-to-ng-signal-table.mjs`. It is present after the rebase.
     Decision 1 names the script first and the rebase second. The result is the same, and
     this order needs no file copied from another branch.
  5. **Undo the script inside W**: `git checkout -- apps/site/docs/work/docs-zone/active/finish-site`.
     The script does not exclude this folder (**checked**). It would turn
     "`@ngp/table` to `ng-signal-table`" into nonsense in `decisions.md`.
  6. Search for old names: `@ngp/table`, `NGP Table`, `ngpTable`, `NgpTable`. Allowed left:
     `design-handoff/`, `docs/discovery/`, W. The `ngpt` prefix of the site stays.
  7. Run `npm run site:content`, then the checks below.
  8. Commit the rename on its own, after the rebased commits.
- Accept:
  - [ ] `npm run site:content:check` and `npm run site:pages:check` pass.
  - [ ] `npm run llms:check` passes.
  - [ ] `npx nx run ng-table:typecheck` clean on a second run. Needs main's dependencies
        installed. **Ask first** for the install.
  - [ ] Ask the user for one build and one look in the browser before the merge. Nobody has
        compiled this code on Angular 22.3. **Ask first.**

#### Step 4. Tidy branches and library notes

- depends_on: [3]
- Size: S. Agent: `builder`, sonnet. Frame: no. Not needed for launch.
- Goal: no stray branch or unsaved note is left.
- Why: `feat/272-docs-zone-content` is merged and `feat/283-docs-zone-doc-article` adds
  nothing more. Library notes sit mixed in the same checkout.
- Files:
  - add in a docs pull request: `libs/table/docs/discovery/*` (4),
    `libs/table/docs/3-ui/work/sorting-stories/1-gap-analysis.md`
  - discard: local edits that main already has (`findings/1-branches.md`, "Library docs")
  - decide after reading: `libs/table/docs/work/agent-docs/*` (8) and five files in
    `docs/discovery/`. They may be replaced by `docs/agent-support/plan.md`. **Unverified.**
- Do:
  1. Compare each file with main. List keep or drop with a reason. Show the user.
  2. Open the docs pull request with the files to keep.
  3. Ask the user before deleting the two branches, the #283 worktree and any file.
- Accept:
  - [ ] `git status` in the main checkout is clean.
  - [ ] The user approved each deletion.

### Pipeline

#### Step 5. Record how pages are made

- depends_on: [3]
- Size: S. Agent: `architect`, opus. Frame: no.
- Goal: two decision records, so no session argues it again.
- Why: decisions 2 and 3 are not in any ADR. Older plans still say the opposite.
- Files:
  - create `apps/site/docs/adr/0006-pages-are-generated-from-markdown.md`
  - create `libs/table/docs/adr/<next free number>-one-source-for-guide-and-site.md`.
    Main ends at 0032 (**checked**)
  - change the header of `build-docs-zone/plan.md`, `row-editing-poc/page-template.md` and
    `site-overview.md` in `apps/site/docs/work/docs-zone/active/`: one line, "replaced by"
- The site ADR records:
  1. Markdown becomes Angular components at build time. No Markdown or HTML at runtime.
  2. Home and Not Found stay hand-written.
  3. Where generated files go, and whether git keeps them. Recommended: site files are not
     in git; a `content` target makes them before typecheck, build, test and lint.
     Then parallel page work cannot collide in them (open question 5).
  4. Generated components use separate `.html` files, as `CONVENTIONS.md` requires.
- The library ADR records:
  1. The source folder. Recommended: `libs/table/content/` (open question 6).
  2. How parts are marked: pairs of HTML comments, `<!-- site-only -->` and
     `<!-- /site-only -->`, and the same for `guide-only`. Reason: a `:::` callout ends at the
     first `:::` (**checked**, `markdown.mts`), so a `:::site` wrapper could not hold one.
  3. Guide pages stay in git, because the package, the MCP server and the evals read them.
  4. The 15 guide file names and their page settings (`id`, `title`, `summary`, `keywords`,
     `symbols`, `example`) keep their shape. The MCP server reads them
     (**checked**, `content.parse.ts`).
  5. Generation scripts live at the root in `tools/docs/`, because they write into both
     projects.
- Accept:
  - [ ] The user approved both records.
  - [ ] `npm run llms:check` passes.

#### Step 7. Build the generator

- depends_on: [5]
- Size: L. Agent: `architect` for the design, then `builder`, sonnet. Frame: no.
- Goal: one script reads the Markdown once and writes site pages, guide pages, the menu
  data, the search index and the demo list.
- Why: about 20 pages are missing. Hand-writing each one means two copies of every sentence.
- Files to create, all in `tools/docs/`:
  - `build.mts` (entry, `--check`), `read-sources.mts`, `escape-template.mts`
  - `markers/`: `demo.mts`, `callout.mts`, `api.mts`, `tabs.mts`, `steps.mts`,
    `requires.mts`, `install.mts`, `scope.mts`
  - `write/`: `page-component.mts`, `guide-page.mts`, `manifest.mts`, `search-index.mts`,
    `demo-registry.mts`, `demo-sources.mts`, `mcp-setup.mts`, `sitemap.mts`
  - spec files beside the parts that hold logic
- Files to change: `package.json` (commands `docs` and `docs:check`), `apps/site/project.json`
  (target `content`, and `dependsOn` for `typecheck`, `typecheck-spec`, `build`, `serve`, `lint`,
  `test`), `.gitignore`, `.prettierignore`, `apps/site/eslint.config.mjs` (ignore generated files).
- Do:
  1. Move the logic of `apps/site/tools/generate-content.mts` and `tools/content/markdown.mts`.
     Keep the anchor function, so links do not change.
  2. Write one component per page: `.page.html`, `.page.ts`, `.snippets.ts` under
     `apps/site/src/app/pages/docs/generated/`. Apply the table in
     `.claude/skills/docs-page/references/markdown-to-component.md`, and import only what the
     page uses.
  3. Escape `{`, `}`, `@` and `<` in text. Code goes into `.snippets.ts` constants.
  4. Create every marker and writer file now, with one list that names them all. Later steps
     fill one file each and never touch the list. Until then an unfinished marker stops the run
     with a clear message.

     | File                                                           | Finished by step |
     | -------------------------------------------------------------- | ---------------- |
     | `markers/api.mts`                                              | 12               |
     | `markers/tabs.mts`, `steps.mts`, `requires.mts`, `install.mts` | 19               |
     | `write/demo-sources.mts` (shared files)                        | 13               |
     | `write/search-index.mts` (symbol names)                        | 17               |
     | `write/mcp-setup.mts`                                          | 22               |
     | `write/sitemap.mts`                                            | 33               |

  5. Write the demo list (`demo.registry.ts` today) from the demo folders. The component name
     follows the folder name. Nobody edits that list again.
  6. Write demo source as lazy TypeScript modules, not JSON files fetched at runtime. Static
     rendering needs this (`findings/7-platform.md`, section 1).
  7. Links between pages: accept a page address, check that it exists, write `routerLink` on the
     site and a relative `.md` link in the guide.
  8. Guide writer: drop site-only parts and demos, join several sources when a guide page lists
     them, and format with the repo's prettier settings, as `generate-catalog.ts` does.
  9. Add the page setting `description` (used by step 33), `symbols`, and `guide` with its order.
     An unknown setting stays an error.
  10. Read the source folder from one constant. In this step it still points at
      `apps/site/content/`. Step 8 moves it.
  11. Write the new files beside the old ones. The app still uses the old pages until step 8.
- Accept:
  - [ ] The generator writes all 4 current pages without an error.
  - [ ] Running it twice changes nothing.
  - [ ] A test page with `{`, `@if`, `<td>`, a nested list and a table typechecks.
  - [ ] No generated page contains `innerHTML`, `bypassSecurityTrust` or `fetch(`.
  - [ ] `npx nx run ng-table:typecheck` clean on a second run.
  - [ ] New spec files pass. **Ask first** to run them.

#### Step 8. Move the text, write the menu, remove the old ways

- depends_on: [7]
- Size: L. Agent: `builder`, sonnet. Frame: no.
- Goal: 24 pages exist at their final addresses, and only one way to make a page is left.
- Why: later page work must only edit its own files. So the menu and every source file are
  created once, here.
- Files:
  - create 24 sources in `libs/table/content/` (section 2)
  - change `nav.yml`: move to `libs/table/content/nav.yml` with the four sections of decision 4
  - create generated `libs/table/guide/*.md` (15 pages)
  - change `apps/site/src/app/content/content.routes.ts`, `nav-tree.ts`, `page-state.ts`
  - move `apps/site/src/app/content/markdown-body/demo-block/` to
    `apps/site/src/app/content/demo-block/`, and load source from the generated modules
  - delete `apps/site/content/`, `apps/site/public/content/`, `apps/site/tools/`,
    `apps/site/src/app/content/markdown-body/` (the rest), `content/page-body-url.ts`,
    `pages/doc-article/`, `pages/docs/{introduction,overview,row-editing,sorting}/`,
    `demos/demo.registry.ts` (now generated)
  - change `package.json`: remove `site:content*` and `site:pages:check`
- Do:
  1. **Seed every source with the current guide text**, not with an empty page. The guide
     pages on main are good. An empty source would wipe them from the package.
  2. Put today's longer site text of Sorting, Row editing and Introduction into the matching
     source as site-only parts. Steps 23, 24 and 26 merge it properly.
  3. Fill the `symbols` setting of all 24 pages from the map in `findings/3-docs-and-api.md`,
     section 1, so every export has one home. Map its old sections: "Extending" to Custom
     features. `FocusTarget`, `FocusMoveOptions` and `TableFocus` go to Accessibility.
  4. Set `summary` and `description` for all pages. Later steps do not change `title`,
     `summary` or `symbols` without telling the pipeline stream, because the guide index
     depends on them.
  5. Use the group name as the small label above the title. Drop "State Layer" everywhere.
  6. Delete `/overview`. Send its links to `/getting-started/introduction`.
  7. Compare the 15 generated guide pages with main. List every changed line for the user.
     Only formatting and links may differ.
- Accept:
  - [ ] `npm run docs:check` passes and reports 24 pages and 15 guide pages.
  - [ ] No file in `apps/site/src` contains `marked`, `DocArticle`, `bypassSecurityTrust` or
        "State Layer".
  - [ ] `npx nx run ng-table:typecheck` and `npx nx run table-mcp:typecheck` clean.
  - [ ] The existing MCP server tests pass unchanged. **Ask first** to run them.
  - [ ] The user looked at the four old pages in the browser. **Ask first** to serve.

#### Step 9. Page templates, author rules and the skill

- depends_on: [6, 8]
- Size: M. Agent: `builder`, sonnet. Frame: no.
- Goal: a session can write a page without asking a question.
- Why: three page orders disagree, and rules for links, voice and demos are missing.
- Files:
  - change `.claude/skills/docs-page/SKILL.md` and all four files in `references/`
  - create `references/page-types.md` (section 3 of this plan) and `references/author-rules.md`
  - make `.agents/skills/docs-page/` an exact copy. Its `SKILL.md` differs today (**checked**)
  - change `apps/site/docs/CONVENTIONS.md`, `apps/site/CLAUDE.md`, `libs/table/CLAUDE.md`
    (guide is generated), `.claude/rules/typecheck-angular-templates.md` (it lists only
    `shared-table`; `ng-table` has the target too)
  - change `apps/site/src/app/demos/docs/decisions.md` for decisions 5 and 6
- Do:
  1. Skill steps become: edit the source, add demos, run `npm run docs`, typecheck. Remove all
     text about hand-written pages.
  2. `page-order.md`: use the feature page table in section 3, with the optional blocks.
  3. `author-rules.md`: links, voice, length of shared text, when to use a callout, page
     settings, API tables, words to avoid ("story", "canvas", "host", decision numbers).
  4. `demos.md`: replace "rows do not carry the fields". Main has `data` and `cells` on a
     render row. Row forms still need `sourceIndex`.
  5. `demos.md`: add the eight rules for table data from `findings/9-ag-grid-table-docs.md`,
     "Demo rules for table data". Add: name the source story in a comment-free way, in the
     page's own note file `apps/site/src/app/demos/<feature>/README.md`, and list what was not ported.
  6. `CONVENTIONS.md`: generated pages are never edited. New components document their
     contract in their own `docs/spec.md`; step 35 updates the shared table once.
- Accept:
  - [ ] The two skill folders are identical (`diff -r` prints nothing).
  - [ ] No rule file mentions `PAGE_COMPONENTS`, `DEMO_LOADERS` or `site:content`.
  - [ ] A fresh session that reads only the skill can name the sections of each page type.

#### Step 10. Run the content checks in CI

- depends_on: [8]
- Size: S. Agent: `builder`, sonnet. Frame: no.
- Goal: stale or broken content cannot merge.
- Why: main's CI runs no content check (**checked**, `ci.yml`).
- Files: change `.github/workflows/ci.yml`; create `tools/docs/check-coverage.mts`; change
  `tools/docs/build.mts` only to call it.
- Do:
  1. Add one matrix row named `docs` that runs `npm run docs:check`.
  2. Fail when a `::demo` name has no folder, a demo folder is used by no page, or a demo
     folder holds a file the Source tab would hide.
  3. Fail when an export in `api.json` is on no page, or on two. Compare the page's `symbols`.
  4. Until step 12 is merged, only the `symbols` list is checked. Afterwards also check that
     the page has an `::api` line for each symbol. Keep this as a warning that lists pages
     until the last page step turns it into an error.
- Accept:
  - [ ] `npm run docs:check` fails on a wrong demo name and on a removed symbol. Try both, then
        undo.
  - [ ] The pull request shows `CI / docs` green.

### Look and shell

#### Step 6. Apply the "Suggested" design values

- depends_on: [3]
- Size: M. Agent: `builder`, sonnet, with the `css-styling` skill. Frame: no.
- Goal: the tokens, the docs shell and the text styles match decision 12.
- Why: decision 12 says the tokens change first. Every later component reads them.
- Source of values: decision 12, then the `suggested` entry of `V` in `design-options.html`.
- Files:
  - change in `apps/site/src/styles/tokens/`: `color.css`, `typography.css`, `sizing.css`,
    `responsive.css`, and `shape.css` if a radius is missing
  - change `apps/site/src/app/design-system/prose/prose.css`, `code-block/code-block.css`,
    `nav-item/nav-item.css`, `category-badge/category-badge.css`,
    `preview-window/preview-window.css` (radius, spacing, minimum height only),
    `search/search-field.css` (breakpoint only)
  - change `apps/site/src/app/layout/docs-shell/docs-shell.css`, `navbar/navbar.css`,
    `sidebar-navigation/sidebar-navigation.css`, `toc-column/toc-column.css`
  - change `apps/site/src/index.html` (background), `apps/site/src/app/pages/home/home.css`
  - create `apps/site/src/app/layout/docs-shell/docs/spec.md`; update the sizes in
    `src/styles/docs/*.md`, `docs/adr/0003-token-file-layout.md` and the touched components'
    `docs/spec.md`; change "Spec wins over frame" in `docs/CONVENTIONS.md`
- Do:
  1. Page background: set `--ngpt-bg-app` to `oklch(0.11 0.004 260)`. Panels: add
     `--ngpt-bg-panel` as `oklch(0.16 0.005 260)` and use it in the shell, sidebar and contents
     list. Do not reuse `--ngpt-bg-surface`; the demo area and code still need it.
  2. Check every user of `--ngpt-bg-app`. Home alternates `--ngpt-bg-app` and `--ngpt-bg-deep`
     between sections (**checked**, Home `spec.md:59`). Both would become the same colour. Give
     the light bands `--ngpt-bg-panel`. `code-block.css:59` uses it for a marked line: same fix.
  3. Text: H1 600 30px/1.15, H2 600 20px/28px, H3 600 16px/25px, lede 400 16px/1.65, body
     400 15px/1.65, with the margins in decision 12. Body and lede use `--ngpt-text-secondary`.
  4. Create new type tokens where a token is shared with Home or the navbar, so those do not
     change by accident. List each shared token first.
  5. Layout: columns 264px, flexible, 232px. Gap and padding 12px. Maximum 1560px.
     Article 760px, centred. Content padding 40px 44px 48px; on a phone 24px 12px.
  6. Three widths: below 1280px the contents list goes. Below 1100px the sidebar leaves the
     grid. Below 640px the phone sizes apply. CSS cannot read a variable in a media query, so
     write 1279px, 1099px and 639px and name them in `responsive.css`.
  7. This replaces 1023px in `docs-shell.css`, `navbar.css` and `search-field.css`. The note in
     `gaps.md` to keep 1023px is overruled by decision 12.
  8. Sidebar entries: 13px text, 32px high, active entry in the accent colour.
  9. Record in `CONVENTIONS.md`: for the shell and text sizes, decision 12 wins over older specs
     and over the Sorting v3 frame. Specs still win elsewhere.
- Accept:
  - [ ] Each row of decision 12 maps to one token or one rule. Put the table in the pull request.
  - [ ] No `1023px` and no new literal colour in `apps/site/src/app`.
  - [ ] Text contrast is at least 4.5:1 on the new backgrounds. Compute it; do not guess.
  - [ ] `npx nx run ng-table:typecheck` and lint clean.
  - [ ] The user compared Home and one docs page with `design-options.html` at 1440, 1200, 1060
        and 390. **Ask first** to serve.

#### Step 15. Keyboard access, focus and the Not Found page

- depends_on: [6, 8, 21]
- Size: M. Agent: `builder`, sonnet. Frame: no.
- Goal: the shell works with a keyboard, and no link is dead.
- Why: no skip link exists, focus stays on the old link after a page change, and Not Found has no
  menu.
- Files: change `layout/docs-shell/*`, `layout/navbar/*`, `layout/sidebar-navigation/*`,
  `layout/toc-column/*`, `pages/not-found/*`, `scroll-to-top.ts`, `design-system/prose/prose.css`
  (anchor look); create `layout/docs-shell/heading-focus.ts`. All in `apps/site/src/app/`.
- Do:
  1. Skip link as the first focus stop, to the main content (`Focus and Keyboard.md:55`).
  2. After a page change, move focus to the H1. Not after a jump inside the same page.
  3. Guard `window` in `scroll-to-top.ts`, so static rendering can run it (step 31).
  4. Keep the active entry visible in the sidebar and in the contents list.
  5. Heading anchors: the generator writes the link, this step styles it and gives it a name for
     screen readers.
  6. Not Found uses the docs shell with nothing active, one line of text, and a button to
     Introduction. It stays out of the menu and the search.
  7. Navbar: the title links to Home. GitHub and other addresses come from `site.config.ts`
     (step 21). Remove Discord and Sponsor; no address exists.
- Accept:
  - [ ] No `href="#"` in `apps/site/src/app`.
  - [ ] `npx nx run ng-table:typecheck` and lint clean.
  - [ ] Tab order by hand: skip link, title, search, GitHub, sidebar, content. **Ask first.**

#### Step 16. Phone menu

- depends_on: [15]
- Size: M. Agent: `builder`, sonnet. **Frame: yes**, `design-pack/frames/4-phone-menu.md`.
- Goal: below 1100px the menu button opens the full docs menu.
- Why: today the button does nothing and the sidebar is hidden.
- Files: create `apps/site/src/app/layout/docs-drawer/*` with `docs/spec.md` and
  `docs/decisions.md`; change `layout/navbar/navbar.{html,ts,css}`, `layout/docs-shell/*`.
- Do:
  1. Follow the approved frame, then `docs/design-handoff/specs/layout/Sidebar Navigation.md`,
     "Mobile variant".
  2. Reuse the sidebar list. Do not write the menu twice.
  3. Width 300px from the left, with a dark layer behind it. Lock the page scroll.
  4. Focus goes to the close button, stays inside, and returns to the menu button. Escape, the
     dark layer and choosing a page close it.
  5. `aria-expanded` on the button. No slide when the reader prefers reduced motion.
  6. Close it when the window grows past 1100px.
- Accept:
  - [ ] At 390px all 24 pages are reachable. **Ask first** to check in a browser.
  - [ ] `npx nx run ng-table:typecheck` and lint clean.

#### Step 30. Match the approved feature page frame

- depends_on: [12, 14, 16, 24]
- Size: M. Agent: `builder`, sonnet. **Frame: yes**, `design-pack/frames/1-feature-page.md`.
- Goal: the Sorting page looks like the approved frame, and so every feature page does.
- Why: decision 7 makes this frame the template. The parts before it are built from decision 12 and
  the study, so they do not wait.
- Files: change CSS only, in `design-system/{prose,api-table,callout,code-block,pagination}/` and
  `layout/docs-shell/`. Update the matching `docs/spec.md`.
- Do:
  1. Compare frame and page part by part at 1440, 1200, 1060 and 390. Make a list of differences.
  2. Ask the user about each difference that conflicts with decision 12. Decision 12 wins until the
     user says otherwise.
  3. Settle what the frame must answer: line numbers in short code blocks, table look.
  4. Fix. Do not change Markdown or generated files.
- Accept:
  - [ ] The user approved Sorting, Row editing and one guide page in the browser. **Ask first.**

### Library

#### Step 11. Write the missing API text

- depends_on: [2]
- Size: L. Agent: `builder`, sonnet, with the `source-docs` skill. Frame: no.
- Goal: every table row made from `api.json` says something useful.
- Why: 40 of 182 entries have no summary, and 110 of 219 members have no description.
  Also, `api.json` has no default values: its members hold name, type, optional and text only
  (**checked**, `generate-catalog.ts`). The guide tables have a Default column, and decision 3 says
  the tables come from `api.json`.
- Files: change comments in `libs/table/src/**` (no behaviour); change
  `libs/table/tools/generate-catalog.ts` and `doc-block.ts`; regenerate `libs/table/guide/api.json`;
  check `libs/table-mcp/src/content.parse.ts` and `render.ts`.
- Do:
  1. If #302 merges before the page work (open question 1), start after it. It adds 15 exports
     and renames `visible` to `hidden`.
  2. Read `@default` from a member's comment into a new optional field `default`. Keep
     `schemaVersion` at 1: the MCP reader accepts unknown fields (**checked**, `looseObject`).
  3. Order of text: `TableStore`, `RenderRow`, `ColumnDef`, `SelectionMembers`,
     `FilteringMembers`, `GroupingMembers`, `SortingMembers`, all `With*Config`, then the rest of
     the 40 empty entries.
  4. Mark observables, so the page can list them under "Events".
  5. Fix the comment that says `RenderNode` is never exported (`engine/render-stages.ts`).
  6. Do not claim that the library sets `aria-sort` or `aria-selected`. ADR-0029 plans it; the code
     does not do it yet.
  7. Deliver as several commits, one per area.
- Accept:
  - [ ] `npm run table:catalog:check` passes, and its report shows 0 empty summaries.
  - [ ] Every `With*Config` member with a default has the field.
  - [ ] `npx nx run shared-table:typecheck` clean.
  - [ ] A diff without comments is empty for `libs/table/src`.

#### Step 20. Prepare the MCP package for release

- depends_on: [2]
- Size: M. Agent: `builder`, sonnet. Frame: no.
- Goal: the MCP server can be published, and its setup text is right.
- Why: the release setup covers only the library (**checked**: `nx.json` lists `shared-table`;
  `release.yml` stages `dist/libs/table`). Home will copy this setup.
- Files: change `nx.json`, `.github/workflows/release.yml`, `libs/table-mcp/README.md`,
  `libs/table-mcp/package.json` if a field is missing; create a check like
  `tools/check-package.mjs` for the MCP folder or extend that file.
- Do:
  1. Add `table-mcp` to the release projects. Add its build, tests, package check and staging to the
     workflow. The library goes first, because the MCP package names it as a peer.
  2. VS Code: replace `.vscode/mcp.json` with `.mcp.json` and `mcpServers` (decision 11). Re-read
     the VS Code page on the day of the change.
  3. Check the Cursor and Codex text against their own docs. Cursor could not be read earlier. If it
     still cannot, write that in the pull request.
  4. Keep the Windows form (`cmd /c npx …`), which the guide has and the README lacks (**checked**).
  5. Surround the setup part of the README with markers, so step 22 can fill it.
- Accept:
  - [ ] `npx nx run table-mcp:typecheck` clean.
  - [ ] Build and package check pass. **Ask first.**
  - [ ] The workflow is not started. Only the user releases.

### Page blocks

#### Step 12. API tables

- depends_on: [6, 8, 11]
- Size: M. Agent: `builder`, sonnet. Frame: no; step 30 adjusts the look later.
- Goal: one line, `::api withSorting`, writes the full API section for that symbol.
- Why: today's tables are typed by hand on two pages, and wide tables push the page sideways.
- Files: create `apps/site/src/app/design-system/api-table/*` and
  `design-system/scroll-table/*`, each with `docs/spec.md`; finish `tools/docs/markers/api.mts`;
  change `tools/docs/write/page-component.mts` so every Markdown table gets the scroll box.
- Do:
  1. Tables by kind: settings (Name, Type, Default, Description, a visible "required"), members and
     events, parameters, directive inputs with selector and import path.
  2. One anchor per symbol. The contents list shows the symbol as an H3.
  3. Long types wrap or open on demand. The description is always visible.
  4. On a phone no column disappears: each row becomes a small block, or the box scrolls and can
     take focus. Choose one and write it in the spec.
  5. Guide output: a short table with name, default and meaning.
  6. An unknown symbol stops the generator.
- Accept:
  - [ ] `::api` on a test page works for a function, a directive, an interface and a type.
  - [ ] The page does not scroll sideways at 390px. **Ask first** to check.
  - [ ] `npm run docs:check` and `npx nx run ng-table:typecheck` clean.

#### Step 19. Install tabs, numbered steps, Requires and release label

- depends_on: [6, 8, 21]
- Size: M. Agent: `builder`, sonnet. Frame: no; derived from `design-pack/page-forms.md`.
- Goal: the getting started pages have their blocks.
- Why: none of these blocks exists. Decision 8 needs one switch for the label.
- Files: create in `apps/site/src/app/design-system/`: `code-tabs/*`, `steps/*`, `requires/*`,
  `release-note/*`, each with `docs/spec.md`; finish `tools/docs/markers/{tabs,steps,requires,install}.mts`.
- Do:
  1. Code tabs: real tab roles, arrow keys, and the choice is remembered. Read storage only in the
     browser. The same component serves package managers and AI tools.
  2. Steps: an ordered list with code inside.
  3. `::install` writes the command and the label. Both read the `released` setting from
     `site.config.ts`. In the guide it writes the plain command: who reads the guide has the package.
  4. Requires: one line with links.
- Accept:
  - [ ] Changing `released` changes the Installation page and nothing else needs an edit.
  - [ ] `npm run docs:check` and `npx nx run ng-table:typecheck` clean.

### Demos

#### Step 13. Shared demo data, fake server and table style

- depends_on: [8]
- Size: M. Agent: `architect` for the fake server, then `builder`, sonnet. Frame: no.
- Goal: a demo needs only its own lesson. Data, look and network come from shared files.
- Why: each demo repeats the same table CSS with fixed colours. Nine story files need a server that can
  fail.
- Files:
  - create `apps/site/src/app/demos/shared/`: `invoices.ts` (row type and rows), `employees.ts` (tree
    variant), `fake-server.ts`, `demo-table.css`
  - finish `tools/docs/write/demo-sources.mts`: a demo that imports a shared file shows it in Source
  - change all 6 existing demos; change `apps/site/src/styles.css` to load `demo-table.css`
  - add spec files for `fake-server.ts`
- Do:
  1. Data: 8 to 12 fixed invoices and at most 6 columns. Include an empty value, a tie, a long text, a
     date and a number. The tree needs parents, so it gets its own small set.
  2. Fake server: `request(rows)` answers after a fixed delay. It fails when the demo window's switch
     is on, once, then resets. It reaches the switch through Angular injection, so the demo's own code
     never mentions it. Without a demo window it always succeeds.
  3. The contract with step 14 is one small type: "this demo uses the server" and "fail next". Write
     it here. Step 14 only draws it.
  4. Styles: one class with site tokens. Sideways scroll stays inside the demo box.
  5. Move the 6 demos to shared data and read `row.data`, not `data()[row.sourceIndex]`. Row forms keep
     `sourceIndex`.
  6. The demo folder holds a `README.md` with the source story and what was left out.
- Accept:
  - [ ] No colour literal in `apps/site/src/app/demos`.
  - [ ] No demo uses `HttpClient`, `fetch` or random values.
  - [ ] The Source data of a demo includes its shared files.
  - [ ] `npx nx run ng-table:typecheck` clean. New specs pass; **ask first** to run them.

#### Step 14. The demo window

- depends_on: [6, 13]
- Size: M. Agent: `builder`, sonnet. **Frame: yes**, `design-pack/frames/2-demo-window.md`.
- Goal: the demo window has file tabs, a fail switch, and real loading and error states.
- Why: files are joined into one long text today, tabs have no panels, and a failed load is a bare line.
- Files: change `apps/site/src/app/content/demo-block/*`, `design-system/preview-window/*`,
  `design-system/tab-switcher/*`, their `docs/spec.md` and `docs/decisions.md`.
- Do:
  1. Preview and Source tabs with real panels.
  2. Source: one tab per file, main file first (decision 6). The code area has a maximum height, takes
     focus and scrolls with the keyboard. Copy copies the file on screen.
  3. "Fail next request" shows only for demos that use the fake server (decision 5). No delay slider.
  4. Loading keeps the height, so the page does not jump. An error has a retry button.
  5. A wide table scrolls inside the window at 390px.
  6. The retry of a failed **request** belongs to the demo, not to the window.
- Accept:
  - [ ] Tab roles and panels are linked by id. Arrow keys move between tabs.
  - [ ] `sorting/server-side-sorting` shows loading, failed and retry. **Ask first** to check.
  - [ ] `npx nx run ng-table:typecheck` and lint clean.

### Search

#### Step 17. Search opens pages

- depends_on: [8]
- Size: M. Agent: `builder`, sonnet. Frame: no.
- Goal: a result opens its page and heading, and symbol names can be found.
- Why: choosing a result only closes the box (**checked**, `search-overlay.ts`). "Recent" shows invented
  entries.
- Files: change in `apps/site/src/app/design-system/search/`: `search-overlay.{ts,html}`,
  `search-overlay.utils.ts`, `search-recent-row.*`, `search.store.ts`, `docs/decisions.md`; create
  `search.recents.ts`; delete `search.mock.ts`; finish `tools/docs/write/search-index.mts`.
- Do:
  1. Mouse and Enter both open `page#heading`. Close the box, then move focus to the heading.
  2. Store real searches in the browser, as `Search Index.md` says. No storage: show none, no error.
  3. Remove the save button that does nothing.
  4. Add one search record per API symbol that points at its anchor. This was left open in
     `search-decisions.md`; `findings/9` asks for it.
  5. When the box closes without a choice, focus returns to the search button.
- Accept:
  - [ ] Searching `withSorting` lists the Sorting page's API entry.
  - [ ] No import of a `.mock` file in `design-system/search/`.
  - [ ] `npx nx run ng-table:typecheck` clean.

#### Step 18. Search box states

- depends_on: [6, 17]
- Size: S. Agent: `builder`, sonnet. **Frame: yes**, `design-pack/frames/5-search-dialog.md`.
- Goal: the reader sees when the index loads or fails.
- Why: the index is fetched on first open. No design covers waiting or failure.
- Files: change `search-overlay.{html,css,ts}`, `search.index.ts`, `docs/spec.md` in the search folder.
- Do:
  1. Loading, failed with retry, no result, empty with and without recent searches, as drawn.
  2. Full screen below 640px.
  3. Announce loading and failure to screen readers.
- Accept:
  - [ ] Each state of the frame can be reached. Say how in the pull request.
  - [ ] `npx nx run ng-table:typecheck` clean.

### Home and AI setup

#### Step 21. Home facts and one settings file

- depends_on: [6]
- Size: S. Agent: `builder`, sonnet. Frame: no.
- Goal: every claim on Home is true, and one file holds the switches of the site.
- Why: Home says "Built for Angular 19+", but the package needs Angular 22.3 (**checked**).
- Files: create `apps/site/src/app/site.config.ts`; change `pages/home/home.content.ts`, `home.types.ts`,
  `home.html`, `feature-grid/*` in `apps/site/src/app/`.
- Do:
  1. `site.config.ts` holds `released` (false), `packageName`, `mcpPackageName`, `siteUrl` (empty until
     step 32), and the GitHub address.
  2. Check each of the six cards against the guide on main. Name the files in the pull request.
     "`rows()` yields your row type directly" and "ngp-prefixed" need attention.
  3. Each card links to its page.
  4. Footer: remove Discord and Sponsor. GitHub is real. The year and the name are right.
  5. Leave the install row until step 22 replaces it. Keep the reserved logo space.
- Accept:
  - [ ] Each claim has a source in the pull request text.
  - [ ] `npx nx run ng-table:typecheck` clean.

#### Step 22. AI agent setup page and the MCP block on Home

- depends_on: [19, 20, 21]
- Size: M. Agent: `builder`, sonnet. **Frame: yes**, `design-pack/frames/3-home-mcp.md`, for the Home
  block. The page text does not wait; write it first.
- Goal: Home copies the MCP setup, and the full page, the guide and the MCP README say the same.
- Why: decision 11. The text exists twice today and the copies differ.
- Files:
  - change `libs/table/content/getting-started/ai-agent-setup.md` (the one source)
  - finish `tools/docs/write/mcp-setup.mts`: writes the data for Home and the README part
  - regenerate `libs/table/guide/agent-setup.md`, `libs/table-mcp/README.md` (marked part only)
  - create `apps/site/src/app/pages/home/mcp-setup/*`; delete `pages/home/install-row/`
  - change `pages/home/home.{html,ts,content.ts,types.ts,css}`, `pages/home/docs/*`
- Do:
  1. Tabs: Claude Code, Cursor, VS Code, Codex. The choice is remembered.
  2. Claude Code shows the command. The others show their config with the file path above it.
  3. Two buttons per tab: copy the setup, copy a prompt that adds the server and checks it.
  4. Below: one example question and a link to the full page.
  5. While `released` is false, show the "not on npm yet" label.
  6. The full page adds the instruction block, the skill, all tools of the server, the Windows form and
     what to do when it fails.
  7. The main Home button now opens Introduction. It scrolled to the install row before (open question 9).
- Accept:
  - [ ] No `npm install` on Home.
  - [ ] Changing one command in the source changes Home, the page, the guide and the README.
  - [ ] `npm run docs:check`, `npx nx run ng-table:typecheck` and `npx nx run table-mcp:typecheck` clean.
  - [ ] The user confirmed the block's form, as decision 11 asks.

### Pages and demos

Rules for steps 23 to 28:

- Each step writes only its own sources, its own guide pages and its own demo folders.
- Do not edit `nav.yml`, shared demo files, components, `api.json` or `tools/docs/`. If one is wrong,
  report it to the owning stream.
- For each page: merge the guide text and the site text into one source. Short shared facts first. Put
  recipes, demos and long explanations in site-only parts.
- Use `::api` for every symbol in the page's `symbols` list. Delete tables typed by hand.
- Take prose from the story `.mdx` files listed in `findings/2-stories.md`, "MDX prose worth publishing".
- Say what ships. You set `aria-sort`, `aria-selected` and labels; the library sets roles, counts and keys.
- Every story ported gets a line in the demo folder's `README.md`.

Common acceptance for steps 23 to 28:

- [ ] `npm run docs:check` and `npx nx run ng-table:typecheck` clean on a second run.
- [ ] The guide page stays about as short as today. Show both line counts.
- [ ] No "story", "canvas", "host component" or decision number in the text.
- [ ] Each fact was checked against the library source, with the files named in the pull request.
- [ ] The user tried each demo once in the browser. **Ask first.**

#### Step 23. Getting Started and Core pages

- depends_on: [9, 12, 13, 19]
- Size: L. Agent: `architect` for Table and Columns, `builder` for the rest. Frame: no.
- Goal: a new reader gets from nothing to a working table.
- Why: none of these pages exists except a short Introduction. Every feature page builds on them.
- Files: sources `getting-started/{introduction,installation,first-table}.md` and
  `core/{table,columns,rows-and-rendering,writing-rows}.md`; guide pages `getting-started.md` and
  `column-schema.md`; demo folders `getting-started/`, `columns/`, `rows-and-rendering/`,
  `writing-rows/`.
- Do:
  1. Write in this order: First table, Table, Rows and rendering, Writing rows, Installation,
     Introduction, Columns. Columns is last because #302 changes its words.
  2. Introduction takes over what was useful in Overview: what it is, what it is not, what is not
     provided (pagination, virtual scrolling, pinning, resizing, drag and drop), and where to go.
  3. Installation: peer versions from `libs/table/package.json`, `::install`, the animation CSS entry.
  4. Table and Rows: the sections named in section 3.
  5. Columns uses `visible` or `hidden`, whichever main has on that day.
- Accept: common list, and:
  - [ ] The First table demo is the code the page builds, line by line.

#### Step 24. Sorting and Filtering

- depends_on: [9, 12, 13]
- Size: M. Agent: `builder`, sonnet. Frame: no. **Do this page step first**: Sorting is the model page.
- Goal: the two most used features are complete.
- Why: Sorting exists and proves the template. Filtering has no page.
- Files: sources `features/{sorting,filtering}.md`; guide pages `sorting.md`, `filtering.md`; demo folders
  `sorting/`, `filtering/`.
- Do:
  1. Sorting: move to the template, add markup to Usage, merge with the 58-line guide page, replace the
     hand-typed API section.
  2. Filtering: client demo with text, amount, date and tag filters, reset and clear. Server demo with
     one request per typing pause.
  3. Both: an optional "Server side" section that links to Server data. Every filter demo shows a "no
     matches" row.
  4. Explain that old rows stay when a server request fails, and how to retry.
- Accept: common list, and:
  - [ ] The user approved Sorting as the model before steps 25 to 28 finish.

#### Step 25. Selection, Tree and Detail panel

- depends_on: [9, 12, 13]
- Size: L. Agent: `builder`, sonnet. Frame: no.
- Goal: three feature pages with eight demos.
- Why: none has a page. Detail panel has no story at all.
- Files: sources `features/{selection,tree,detail-panel}.md`; the three guide pages; demo folders
  `selection/`, `tree/`, `detail-panel/`.
- Do:
  1. Selection: checkboxes with select all and locked rows, one row with radio buttons, selection that
     survives filtering, whole groups.
  2. Tree: expand all, filter with dimmed parents, row click with a guard. Lazy children get "Server side".
  3. Detail panel: start from the guide example. Show that only one of detail panel and tree handles
     collapsing groups.
  4. Selection checkbox directives (#290) and row ARIA states (#289) are not merged. Do not describe them.
- Accept: common list.

#### Step 26. Row editing and Optimistic updates

- depends_on: [9, 12, 13]
- Size: L. Agent: `architect`, opus, for the demos; `builder` for text. Frame: no.
- Goal: the hardest feature is clear, with failure paths a reader can try.
- Why: the page breaks the page order, has no Accessibility section, and only one of its seven demos exists.
- Files: sources `features/{row-editing,optimistic-updates}.md`; guide pages `row-edit.md`, `optimistic.md`;
  demo folders `row-editing/`, `optimistic-updates/`.
- Do:
  1. Port in order: save then close, close then save, several open rows, many rows, server push, live with
     rollback. Later ones reuse what the first one settles.
  2. Each network demo uses the fake server and has its own Retry.
  3. The live table demo moves up, straight after the intro and the comparison table.
  4. Add Accessibility. Say that the library handles no Escape or Enter key; the demo's own code does.
  5. Add the dropped form-write story as one Limitations paragraph: writing the data directly skips
     rollback.
  6. Mark API that may still change, as `row-editing-poc/build-plan.md:26` decided.
  7. `withRowEdit` and `withOptimistic` together throw. Say so on both pages.
- Accept: common list, and:
  - [ ] "Fail next request" leads to a visible failure and a working retry in each network demo.

#### Step 27. Grouping, Computed values and Row animation

- depends_on: [9, 12, 13]
- Size: L. Agent: `builder`, sonnet. Frame: no.
- Goal: three feature pages with nine demos.
- Why: grouping has the most stories and no page.
- Files: sources `features/{grouping,computed-values,row-animation}.md`; guide pages `grouping.md`,
  `computed-state.md`; demo folders `grouping/`, `computed-values/`, `row-animation/`.
- Do:
  1. Port group levels first; the other six build on it. Replace Storybook controls with controls on
     screen.
  2. Keep the cell directive from main's grouping templates. It gives group headers keyboard support.
  3. Skip the stale paragraph at `grouping.mdx:380`.
  4. Computed values: the order of arguments matters. Say why.
  5. Row animation: a small data set, and no movement when the reader prefers reduced motion. Document
     `ng-signal-table/row-animation.css`.
- Accept: common list.

#### Step 28. Guides

- depends_on: [9, 12, 13]
- Size: L. Agent: `architect` for Combining features, Custom features and Accessibility; `builder` for the
  rest. Frame: no.
- Goal: six guide pages.
- Why: readers of a headless library must draw loading, empty and error states, and ARIA, themselves.
- Files: sources `guides/*.md` (6); guide pages `custom-feature.md`, `mistakes.md`; demo folders `styling/`,
  `server-data/`, `combining-features/`, `custom-features/`.
- Do:
  1. Styling: `data-*` attributes, CSS variables, the animation stylesheet. Read them from
     `libs/table/src/directives/`. `api.json` does not hold them.
  2. Server data: loading, empty, no match, failed, retry, then server sorting, filtering and groups
     decided by the server. No claim about pagination beyond the custom feature example.
  3. Combining features: order of work is filter, group, sort, then draw groups, then tree
     (**checked**, `custom-feature.md`). Then the compatibility table. Then three demos.
  4. Custom features: the guide text, deeper parts from `libs/table/docs/1-state/feature-authoring.md`, and
     the paging demo, labelled basic.
  5. Resources: common mistakes, TanStack names, changelog link, GitHub, packages.
  6. Accessibility, last: the "library sets / you set" table and the key table, from
     `directives/keyboard-nav.ts`. Cover right-to-left: arrow keys swap.
  7. Keep `mistakes.md` in the guide complete. The MCP server and evals use it.
- Accept: common list, and:
  - [ ] Each key in the table exists in `keyboard-nav.ts`.
  - [ ] The coverage check from step 10 is now an error, not a warning, once steps 23 to 28 are merged.
        The last of these steps to merge asks the pipeline stream to switch it.

#### Step 29. Row rules

- depends_on: [23, 25]
- Also waits for: pull request #302, which has no step here.
- Size: M. Agent: `builder`, sonnet. Frame: no.
- Goal: `withRowSchema()` and its rules are documented.
- Why: #302 adds 15 exports, a 16th guide page `row-schema.md` and one story (**checked**).
- Files: change `core/rows-and-rendering.md`, `core/columns.md`; create source and guide page `row-schema`;
  create demo folder `row-rules/`.
- Do:
  1. Recommended home: an H2 "Row rules" on Rows and rendering, because decision 4 fixes the menu
     (open question 2). The guide keeps its own `row-schema.md`.
  2. Update Selection and Detail panel text: `enableRowSelection` and `isExpandable` go away with no old
     names kept. Step 25 is merged by then, so nobody else writes those pages.
  3. Port `row-schema/row-schema-demo`.
- Accept: common list for page steps.
- **Launch rule:** if #302 merges before launch, this step becomes required. The export check will fail
  without it.

### Platform and launch

#### Step 31. Static pages

- depends_on: [10, 15]
- Size: M. Agent: `architect`, opus. Frame: no.
- Goal: the build writes real HTML for every page.
- Why: today a page is empty until scripts run, so search engines and share previews see nothing.
- Files: change `apps/site/project.json` (`outputMode: static`, `server`), `app.config.ts`,
  `package.json` and the lockfile (`@angular/ssr`, same version line as Angular); create
  `src/main.server.ts`, `src/app/app.config.server.ts`, `src/app/app.routes.server.ts`.
- Do:
  1. Ask the user to approve the new package and the install.
  2. All routes prerender, Not Found included. Turn on hydration.
  3. Search for `window`, `document`, `localStorage`, `navigator` and `fetch` in `apps/site/src/app`. Run
     them only in the browser.
  4. Demos: confirm that the HTML holds the demo table, or a stable placeholder. Decide from what the
     trial build shows. **Unverified** today.
  5. The search index stays a file fetched on first open. It is not needed in the HTML.
  6. `serve-static` uses `spa: true`. Turn it off, or a missing page hides behind Home.
- Accept:
  - [ ] Build passes. **Ask first.** The output has one `index.html` per page: 25 and Not Found.
  - [ ] The HTML of Sorting holds its text and one demo table.
  - [ ] No hydration warning in the browser console. **Ask first.**
  - [ ] First-load size stays under the 1 MB limit.

#### Step 32. Host, previews and a real 404

- depends_on: [31]
- Also waits for: the user's Cloudflare account.
- Size: S. Agent: `builder`, sonnet. Frame: no.
- Goal: each pull request has a preview, and an unknown address answers 404.
- Why: decision 9. There is no host today.
- Files: create `apps/site/tools/write-404.mts` or a build step that copies the rendered page to
  `404.html`; create `apps/site/docs/hosting.md`; change `apps/site/src/app/site.config.ts` (`siteUrl`).
- Do:
  1. The user connects the repo in Cloudflare. Build command and output folder
     (`dist/apps/site/browser`) are in `hosting.md`. The Node version matches `package.json`.
  2. Keep the main address private or unannounced until step 36. How depends on the plan:
     **unverified.** If it cannot be private, connect previews only and production at step 36.
  3. Previews must not be indexed. Cloudflare says this is the default. Check the header once.
  4. Check the plan limits and prices with the user. **Unverified.**
- Accept:
  - [ ] A preview link opens from a pull request.
  - [ ] `/no-such-page` returns status 404 and shows our page with its menu.
  - [ ] No secret is in the repo.

#### Step 33. Descriptions, share tags and sitemap

- depends_on: [21, 31]
- Size: M. Agent: `builder`, sonnet. Frame: no.
- Goal: each page has its own description and share card.
- Why: `index.html` has one title and nothing else.
- Files: change `apps/site/src/app/content/page-state.ts` and its types, `apps/site/src/index.html`; create
  `src/app/content/page-meta.ts`; finish `tools/docs/write/sitemap.mts`.
- Do:
  1. Title, description, canonical address and share tags from the page settings. Home has its own.
  2. `sitemap.xml` and `robots.txt` from the menu and `siteUrl`. Not Found is in neither.
  3. The share image path is fixed now: `public/share.png`. The file arrives in step 36. Until then leave
     the image tag out.
  4. While `siteUrl` is empty, write no canonical address. Step 32 fills it.
- Accept:
  - [ ] No two pages share a title or a description.
  - [ ] The sitemap lists 25 addresses: Home and 24 pages.
  - [ ] `npm run docs:check` and `npx nx run ng-table:typecheck` clean.

#### Step 34. Tests and the link check

- depends_on: [14, 16, 18, 31]
- Size: M. Agent: `sdlc:test-implementer`, sonnet, with the `unit-test` skill. Frame: no.
- Goal: the site's own logic is tested in CI, and a broken link fails a pull request.
- Why: the site has one spec file, and CI skips it for a known failure (**checked**, `ci.yml`).
- Files: create spec files beside the drawer, search navigation, recent searches, demo block and code tabs;
  change `.github/workflows/ci.yml`; change `package.json` only if a link tool is added.
- Do:
  1. Find why `app.spec.ts` fails. The test is read-only: fix the app. It only asks that the app can be
     created. **Unverified** cause.
  2. Remove `--exclude=ng-table` from the test job.
  3. New tests, in this order: drawer focus and Escape, search result opens the right address, demo load
     failure and retry, fail switch, remembered tab.
  4. Link check over the built pages: every internal link and anchor. Prefer a small script over a new
     package; the generator already checks page links.
- Accept:
  - [ ] `app.spec.ts` is unchanged and passes. **Ask first** to run tests.
  - [ ] CI runs the site tests and the link check.

#### Step 35. Accessibility pass and site docs sweep

- depends_on: [14, 16, 18, 22, 23, 24, 25, 26, 27, 28, 30, 31]
- Size: M. Agent: `code-review:a11y-reviewer` for the read, the user for the screen reader, `builder` for
  fixes and docs. Frame: no.
- Goal: no blocking accessibility problem, docs that match the code, and a guide that still works for AI.
- Why: nobody has checked the site for accessibility. `CONTEXT.md` still says no docs pages exist.
- Files: fixes where found; `apps/site/CONTEXT.md`, `apps/site/docs/CONVENTIONS.md` (the component
  table, once), `apps/site/CLAUDE.md`, `layout/toc-column/docs/*`,
  `docs/design-handoff/specs/Routing and Page State.md`, `docs/work/docs-zone/active/site-overview/site-overview.md`;
  new file `W/a11y-pass.md`.
- Do:
  1. Keyboard only, then a screen reader, on: Home, Sorting, Row editing, Accessibility, Not Found, the phone
     menu and search. Also zoom to 200% and 390px wide.
  2. Write each finding with page, problem and severity. Fix what blocks. Make issues for the rest.
  3. Sweep the site docs: number of components, docs pages exist, code colouring exists, no `/docs` prefix,
     the contents list follows scrolling.
  4. Ask the user whether to run `libs/table/evals`. They start paid agent runs. Compare with the last result,
     because all guide pages changed (decision 3).
  5. Check the export rule again: every export on exactly one page.
- Accept:
  - [ ] No open blocking finding in `a11y-pass.md`.
  - [ ] `npm run llms:check` passes.
  - [ ] Eval result recorded, or the user's decision to skip it.

#### Step 36. Launch

- depends_on: [32, 33, 34, 35]
- Also waits for: the logo, tab icon and share image from the user (decision 10).
- Size: S. Agent: `builder`, sonnet, with the user. Frame: no; the brief is
  `design-pack/frames/brand-logo-share.md`.
- Goal: the site is public.
- Files: add `apps/site/public/share.png`, the logo files, replace `favicon.ico`; change
  `layout/navbar/navbar.html`, `src/index.html`, `content/page-meta.ts`.
- Do:
  1. Put the logo in the reserved space. Give the title link one name, not two.
  2. Turn on the share image tag. Size 1200 by 630.
  3. Check `released` against npm that day.
  4. If #302 is merged, check that step 29 is done.
  5. Run all checks, one production build, and look at 390px and 1440px. **Ask first.**
  6. The user switches the production address on.
  7. On the live site check: status 404, sitemap, one share preview, one deep link, one demo.
- Accept:
  - [ ] All ten points of section 1 hold. Tick them in the pull request.
  - [ ] The user said "go" in chat before the site became public.

#### Step 37. After the npm release, and later extras

- depends_on: [36]
- Also waits for: the npm release of both packages by the user.
- Size: M, as several small pull requests. Agent: `builder`, sonnet. Frame: no.
- Goal: remove the "not yet" label, then add the extras one by one.
- Why: nothing here blocks the launch.
- Files: `apps/site/src/app/site.config.ts` for the release. Others per item.
- Do, in this order:
  1. Set `released` to true. Try the install command and all four MCP setups in an empty project.
  2. "Open in StackBlitz" on each demo.
  3. Version label in the navbar.
  4. Automatic accessibility check on built pages, then a speed check as a warning.
  5. `llms.txt` and clean Markdown copies of the pages.
  6. The combined table live on Home.
  7. Attributes and CSS variables in `api.json`, then generated tables on Styling.
  8. Code colouring at build time, if the page size needs it. Visitor counts, if the user decides so.
- Accept:
  - [ ] The release needed one changed line in the site.

## 6. Dependency graph

```mermaid
graph TD
  S1[1 Save the work] --> S3[3 Move onto main]
  S2[2 Merge the rename] --> S3
  S3 --> S4[4 Tidy branches]
  S3 --> S5[5 Record page making]
  S3 --> S6[6 Design values]
  S5 --> S7[7 Generator]
  S7 --> S8[8 Text, menu, clean up]
  S6 --> S9[9 Templates and skill]
  S8 --> S9
  S8 --> S10[10 CI content checks]
  S2 --> S11[11 API text]
  S6 --> S12[12 API tables]
  S8 --> S12
  S11 --> S12
  S8 --> S13[13 Demo base]
  S6 --> S14[14 Demo window, frame]
  S13 --> S14
  S6 --> S15[15 Keyboard and Not Found]
  S8 --> S15
  S21 --> S15
  S15 --> S16[16 Phone menu, frame]
  S8 --> S17[17 Search opens pages]
  S6 --> S18[18 Search states, frame]
  S17 --> S18
  S6 --> S19[19 Install tabs and steps]
  S8 --> S19
  S21 --> S19
  S2 --> S20[20 MCP release setup]
  S6 --> S21[21 Home facts and settings]
  S19 --> S22[22 MCP block and AI page, frame]
  S20 --> S22
  S21 --> S22
  S9 --> S23[23 Getting Started and Core]
  S12 --> S23
  S13 --> S23
  S19 --> S23
  S9 --> S24[24 Sorting, Filtering]
  S12 --> S24
  S13 --> S24
  S9 --> S25[25 Selection, Tree, Panel]
  S12 --> S25
  S13 --> S25
  S9 --> S26[26 Row editing, Optimistic]
  S12 --> S26
  S13 --> S26
  S9 --> S27[27 Grouping, Computed, Animation]
  S12 --> S27
  S13 --> S27
  S9 --> S28[28 Guides]
  S12 --> S28
  S13 --> S28
  S23 --> S29[29 Row rules, after PR 302]
  S25 --> S29
  S12 --> S30[30 Feature page frame]
  S14 --> S30
  S16 --> S30
  S24 --> S30
  S10 --> S31[31 Static pages]
  S15 --> S31
  S31 --> S32[32 Host and 404]
  S21 --> S33[33 Share tags, sitemap]
  S31 --> S33
  S14 --> S34[34 Tests, link check]
  S16 --> S34
  S18 --> S34
  S31 --> S34
  S14 --> S35[35 Accessibility pass]
  S16 --> S35
  S18 --> S35
  S22 --> S35
  S23 --> S35
  S24 --> S35
  S25 --> S35
  S26 --> S35
  S27 --> S35
  S28 --> S35
  S30 --> S35
  S31 --> S35
  S32 --> S36[36 Launch]
  S33 --> S36
  S34 --> S36
  S35 --> S36
  S36 --> S37[37 After the release]
```

Summary: `[1, 2] → 3 → 5 → 7 → 8 → [9, 12, 13] → [23 to 28] → 35 → 36`.
Parallel-safe: [6, 5] after 3; [11, 20] after 2; [9, 10, 12, 13, 17] after 8;
[24, 25, 26, 27, 28] after [9, 12, 13].

Waits for a frame: 14, 16, 18, 22 (Home block only) and 30.

## 7. Work streams

Each stream is one session started by the user. The session takes its steps in order.
**Each step is one issue, one branch, one worktree and one pull request**, cut from fresh
`origin/main`. Branch names: `<type>/<issue>-<slug>`. Rebase-merge only.

| Stream                    | Steps, in order            | Writes only                                                                                   |
| ------------------------- | -------------------------- | --------------------------------------------------------------------------------------------- |
| A. Landing                | 1, 3, 4 (2 is the user)    | whole repo, alone. Step 4: library notes                                                      |
| B. Pipeline               | 5, 7, 8, 10, 9             | `tools/docs/` (shared parts), `nav.yml`, `content/` app folder, CI, skill, rules              |
| C. Look and shell         | 6, 15, 16, 30              | tokens, `layout/`, `pages/not-found/`, prose and code styles                                  |
| D. Library                | 11, 20                     | `libs/table/src` comments, catalog tool, `api.json`, `libs/table-mcp`, release files          |
| E. Page blocks            | 12, 19                     | `design-system/{api-table,scroll-table,code-tabs,steps,requires,release-note}`, their markers |
| F. Demo base              | 13, 14                     | `demos/shared/`, the six old demos, `demo-block/`, `preview-window/`, `tab-switcher/`         |
| G. Search                 | 17, 18                     | `design-system/search/`, the search index writer                                              |
| H. Home                   | 21, 22                     | `pages/home/`, `site.config.ts`, AI setup text, MCP README part                               |
| I. Basics pages           | 23, 29                     | its sources, guide pages and demo folders                                                     |
| J. Sorting and filtering  | 24                         | same                                                                                          |
| K. Selection, tree, panel | 25                         | same                                                                                          |
| L. Editing                | 26                         | same                                                                                          |
| M. Grouping               | 27                         | same                                                                                          |
| N. Guides                 | 28                         | same                                                                                          |
| O. Platform and launch    | 31, 32, 33, 34, 35, 36, 37 | build setup, page tags, tests, then everything in step 35                                     |

Files that more than one stream touches, and why it is safe:

| File                                             | Who, in order                       | Kept apart by                              |
| ------------------------------------------------ | ----------------------------------- | ------------------------------------------ |
| `package.json`                                   | 1, 3, 7, 8, then 31, 34             | graph: 31 follows 10, which follows 8      |
| `.github/workflows/ci.yml`                       | 10, then 34                         | graph: 34 follows 31, which follows 10     |
| `apps/site/project.json`                         | 7, then 31                          | graph                                      |
| `apps/site/src/index.html`                       | 6, 33, 36                           | graph                                      |
| `prose.css`                                      | 6, 15, 30                           | same stream                                |
| `preview-window.css`, `search-field.css`         | 6, then 14 and 18                   | graph                                      |
| `demo-block/`                                    | 8, then 14                          | graph                                      |
| `apps/site/src/app/demos/sorting`, `row-editing` | 13, then 24 and 26                  | graph                                      |
| `tools/docs/markers/*`, `write/*`                | one step per file (table in step 7) | separate files                             |
| `tools/docs/write/page-component.mts`            | 7, then 12                          | graph                                      |
| `tools/docs/build.mts`                           | 7, 8, 10                            | same stream                                |
| `libs/table-mcp/README.md`                       | 20, then 22                         | graph                                      |
| `site.config.ts`                                 | 21, then 32, 37                     | graph                                      |
| `docs/CONVENTIONS.md`                            | 6, 9, 35                            | graph                                      |
| `content/page-state.ts`                          | 8, then 33                          | graph                                      |
| `demos/docs/decisions.md`                        | 9                                   | steps 13 and 14 do not edit this file      |
| Generated site files                             | nobody                              | not in git, if open question 5 is accepted |
| `libs/table/guide/index.md`                      | 8, 29                               | titles and summaries are fixed in step 8   |
| `libs/table/guide/api.json`                      | 11                                  | pull request #302 may force a second run   |
| `navbar.html`, `page-meta.ts`                    | 15, 16, 36; 33, 36                  | graph                                      |
| Selection and Detail panel sources               | 25, then 29                         | graph                                      |

If the user keeps generated site files in git instead, pages can still be written in parallel, but they
must **merge one at a time**: rebase, run `npm run docs`, commit, merge.

At most ten sessions run together. A good start after step 3: B, C and D. Then add E, F, G and H.
Then the page streams I to N, with J one step ahead as the model.

Sessions share results through W, not through messages. Each one writes its state to `W/progress/<stream>.md`.

## 8. Gap coverage

All gaps of `gaps.md`, in its order: 60 table rows and the commit hook gap added below them.
Total **61**.

| #   | Gap                                                 | Covered by                                                                                                                                                                    |
| --- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Site work is only on this machine                   | 1, 3                                                                                                                                                                          |
| 2   | Site branch is behind main                          | 3                                                                                                                                                                             |
| 3   | Old package name in site work                       | 2, 3                                                                                                                                                                          |
| 4   | Library notes mixed into the same checkout          | 4                                                                                                                                                                             |
| 5   | Finished branches still around                      | 4                                                                                                                                                                             |
| 6   | Row schema is not merged                            | 29. Its evidence changed: #302 is clean now                                                                                                                                   |
| 7   | Two ways to make a page                             | 5, 7, 8                                                                                                                                                                       |
| 8   | Site pages and library guide are not linked         | 5, 7, 8                                                                                                                                                                       |
| 9   | Content checks do not run in CI                     | 10                                                                                                                                                                            |
| 10  | The commit hook breaks generated content            | 1, then 7 removes the cause                                                                                                                                                   |
| 11  | Menu does not follow the decided grouping           | 8                                                                                                                                                                             |
| 12  | No docs menu on small screens                       | 16                                                                                                                                                                            |
| 13  | Search results do not open a page                   | 17                                                                                                                                                                            |
| 14  | Recent searches are invented                        | 17                                                                                                                                                                            |
| 15  | Placeholder links                                   | 15, 21                                                                                                                                                                        |
| 16  | Three versions of the feature page order            | 9                                                                                                                                                                             |
| 17  | No page order for other page types                  | 9                                                                                                                                                                             |
| 18  | Author rules missing                                | 9                                                                                                                                                                             |
| 19  | Demo rule teaches an outdated way to read a row     | 9 (rule), 13 (demos)                                                                                                                                                          |
| 20  | Site docs are out of date                           | 35                                                                                                                                                                            |
| 21  | No table block for API and wide tables              | 12                                                                                                                                                                            |
| 22  | Demo window is unfinished                           | 14                                                                                                                                                                            |
| 23  | Overview page type not built                        | 8: the page is removed, decision 4 has no entry for it                                                                                                                        |
| 24  | Not Found page has no menu or search                | 15                                                                                                                                                                            |
| 25  | Heading links, install tabs and steps missing       | 15, 19                                                                                                                                                                        |
| 26  | Components have no tests                            | 34                                                                                                                                                                            |
| 27  | The new look has no written spec                    | 6                                                                                                                                                                             |
| 28  | Frames needed before launch                         | the user, with the design pack; used in 14, 16, 18, 22, 30                                                                                                                    |
| 29  | Frames for other pages                              | later: derived in 15, 19, 23 and 28. Draw one only if the result looks wrong. Prompts are ready as `later-*` files                                                            |
| 30  | No logo or share image                              | the user; used in 36                                                                                                                                                          |
| 31  | Most stories have no demo                           | 23 to 28                                                                                                                                                                      |
| 32  | No shared fake server for demos                     | 13                                                                                                                                                                            |
| 33  | Demo styles are copied and fixed                    | 13                                                                                                                                                                            |
| 34  | Features with no story to port                      | 23, 25, 27, 28                                                                                                                                                                |
| 35  | No demo that combines features                      | 28. Its use on Home: later, step 37                                                                                                                                           |
| 36  | Story and demo copies can drift                     | 9 (rule), then a `README.md` in each demo folder from 13 on                                                                                                                   |
| 37  | No "open in StackBlitz"                             | later, 37: needs the npm package                                                                                                                                              |
| 38  | Most feature pages are missing                      | 23 to 27                                                                                                                                                                      |
| 39  | Getting started is one page                         | 22, 23                                                                                                                                                                        |
| 40  | No styling page                                     | 28                                                                                                                                                                            |
| 41  | No accessibility and keyboard page                  | 28                                                                                                                                                                            |
| 42  | Row editing page breaks the page order              | 26                                                                                                                                                                            |
| 43  | Home page makes wrong claims                        | 21                                                                                                                                                                            |
| 44  | Extra guides missing                                | 22 and 28 cover AI setup, server data, mistakes, TanStack names and the changelog link. Pagination is the custom feature example. Glossary: later, no reader need is recorded |
| 45  | API tables are typed by hand                        | 12, then 24 and 26 remove them                                                                                                                                                |
| 46  | API text is thin                                    | 11                                                                                                                                                                            |
| 47  | Half the exports name no page                       | 8 (map), 10 (check)                                                                                                                                                           |
| 48  | Attributes and CSS variables are not in the catalog | 28 by hand; extraction later, 37                                                                                                                                              |
| 49  | One wrong comment on an exported type               | 11                                                                                                                                                                            |
| 50  | No skip link, and focus stays put on page change    | 15                                                                                                                                                                            |
| 51  | Two answers on who sets aria-sort                   | 9 (rule), 11, 24, 28: document what ships                                                                                                                                     |
| 52  | Nobody has checked the site for accessibility       | 35; automatic checks later, 37                                                                                                                                                |
| 53  | Pages are empty until scripts run                   | 31                                                                                                                                                                            |
| 54  | No page descriptions, share tags or sitemap         | 33                                                                                                                                                                            |
| 55  | No host                                             | 32                                                                                                                                                                            |
| 56  | No real 404 response                                | 32                                                                                                                                                                            |
| 57  | Package is not confirmed on npm                     | the user. Does not block launch (decision 8): 19 and 21 add the label, 37 removes it                                                                                          |
| 58  | Site tests are skipped in CI                        | 34                                                                                                                                                                            |
| 59  | No link check                                       | 34                                                                                                                                                                            |
| 60  | No `llms.txt` for the site                          | later, 37: the guide and MCP server serve AI tools first                                                                                                                      |
| 61  | Small extras                                        | later, 37: none of them blocks a reader                                                                                                                                       |

### Decisions and the steps that carry them out

| Decision                         | Steps                                 |
| -------------------------------- | ------------------------------------- |
| 1. Rename first                  | 2, 3                                  |
| 2. Pages generated from Markdown | 5, 7, 8, 9                            |
| 3. One source for site and guide | 5, 7, 8, 11, 12, 22 to 28, 35 (evals) |
| 4. Menu with Core, order by use  | 8                                     |
| 5. "Fail next request" switch    | 13, 14                                |
| 6. One source tab per file       | 14                                    |
| 7. User draws the frames         | 14, 16, 18, 22, 30                    |
| 8. Launch before the npm release | 19, 21, 22, 37                        |
| 9. Cloudflare Pages              | 32                                    |
| 10. Launch waits for the logo    | 36                                    |
| 11. MCP setup on Home            | 20, 22                                |
| 12. "Suggested" design values    | 6, 30                                 |

## 9. What only the user can do

| Task                                                                    | Needed before         | Notes                                                                                                                            |
| ----------------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Approve commits, pushes and merges                                      | every step            | Agents do not push to `main`                                                                                                     |
| Check both npm names, merge #305                                        | step 3                | Blocks everything                                                                                                                |
| Decide when #302 merges                                                 | step 11               | Open question 1                                                                                                                  |
| Approve the two decision records                                        | step 7                | Folder and git choices in step 5                                                                                                 |
| Approve installs, builds, tests, servers                                | when a step asks      | First time: step 3                                                                                                               |
| Frame: feature page                                                     | step 30               | Draw first: the prompts for the demo window and phone menu attach it. It must use the decision 12 sizes, not those of Sorting v3 |
| Frame: demo window                                                      | step 14               | Second. It blocks step 14 and, through it, 30, 34 and 35                                                                         |
| Frame: phone menu                                                       | step 16               | Third                                                                                                                            |
| Frame: MCP block on Home                                                | step 22               | Also confirms the form of decision 11                                                                                            |
| Frame: search box states                                                | step 18               | Short                                                                                                                            |
| Approve Sorting as the model page                                       | end of steps 25 to 28 | After step 24                                                                                                                    |
| Create the Cloudflare account and connect the repo                      | step 32               | Check price and limits                                                                                                           |
| Logo, tab icon, share image 1200 x 630                                  | step 36               | Start early: it is outside work and blocks the public launch                                                                     |
| Screen reader pass                                                      | step 35               | Together with a session                                                                                                          |
| Decide on the eval run                                                  | step 35               | It costs agent runs                                                                                                              |
| Say "go" for the public launch                                          | step 36               |                                                                                                                                  |
| Publish both packages by hand the first time, set up trusted publishing | step 37               | The workflow says a package must exist first (**checked**, `release.yml`)                                                        |

Approved frames go to `apps/site/docs/design-handoff/frames/`. Upload order, prompts and 12 smaller design
choices are in `design-pack/README.md`. Settle each choice when its frame is approved.

## 10. Risks and open questions

### Open questions, answered

**All ten were accepted on 2027-01-02** (`decisions.md`, decision 13). Each recommendation below is now
the decision. Steps that say "open question N" use the recommendation and do not ask again.

1. **When does the row rules pull request (#302) merge?** It is clean today, as is #305.
   _Recommendation:_ merge #305 first, as decided. Then fix #302 with the same script and merge it
   **before** steps 11 and 23. It renames `visible` to `hidden` and removes two options. Pages written
   before it would be wrong in three places.
2. **Where do row rules go on the site?** _Recommendation:_ an H2 on Rows and rendering. Own page only if
   the text grows past the rest of that page.
3. **What is "resources" in the Guides menu?** _Recommendation:_ one page with common mistakes, TanStack
   names, changelog and links. The text is ready.
4. **Does `/overview` go away?** Decision 4 leaves it out. `gaps.md` wanted to build it.
   _Recommendation:_ remove it; Introduction does its job.
5. **Are generated site files kept in git?** _Recommendation:_ no. Six page sessions would collide in the
   same lists on every merge, and the commit hook would format them again. Cost: a fresh checkout needs
   one `npm run docs`, and a pull request shows the Markdown, not the component. Guide pages stay in git.
6. **Which folder holds the shared text?** _Recommendation:_ `libs/table/content/`. `libs/table/docs/` is
   for maintainers, and `libs/table/guide/` is output and ships as it is.
7. **May Row editing (6 demos) and Grouping (7) pass the limit of about 5?** _Recommendation:_ yes. Demos
   load only when shown. If a page feels too long, add a second flat menu entry, which the recorded rule
   allows.
8. **Visitor counts?** Not decided (decision 9). _Recommendation:_ decide after launch.
9. **Where does the main button on Home go?** It scrolled to the install row, which goes away.
   _Recommendation:_ Introduction. Settle it in the Home frame.
10. **How do #283 and #276 close?** _Recommendation:_ one new issue and one pull request. The user closes the
    two old ones with a link to it.

### Contradictions found

| Where                          | What                                                                                      | Handled                                            |
| ------------------------------ | ----------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `gaps.md` and GitHub           | #302 "has conflicts"; it is clean since 2027-01-02                                        | Question 1                                         |
| Decision 3 and decisions 4, 11 | 3 keeps agent setup in the guide only. 4 and 11 give it a site page and one shared source | 4 and 11 are more specific, so step 22 builds both |
| Decision 3 and `api.json`      | Tables come from `api.json`, but it has no default values                                 | Step 11 adds them                                  |
| Decision 12 and `gaps.md`      | `gaps.md` keeps the 1023px breakpoint                                                     | Decision 12 wins, step 6                           |
| Decision 12 and Home           | The new page colour equals Home's darker band, so the bands vanish                        | Step 6, sub-step 2                                 |
| Decision 1 and the script      | The script would rewrite `decisions.md` itself                                            | Step 3, sub-step 5                                 |
| Decision 4 and `gaps.md`       | Overview page                                                                             | Question 4                                         |
| Findings 2 and 9               | Stories per page against a limit of about 5 demos                                         | Four stories moved, question 7                     |
| ADR-0029 and the code          | The ADR says directives set `aria-sort`; they do not                                      | Document what ships                                |
| `CONVENTIONS.md` and demos     | "No inline templates"; demos use them on purpose                                          | Keep; step 9 writes the exception down             |
| Decision 11 and the guide      | The README lacks the Windows form that the guide has                                      | Step 20                                            |

### Risks

| Risk                                             | Sign                               | Answer                                                     |
| ------------------------------------------------ | ---------------------------------- | ---------------------------------------------------------- |
| The site does not compile on Angular 22.3        | Typecheck in step 3                | Fix it inside step 3. Nothing else starts                  |
| Generated templates break on unusual text        | Typecheck errors in a page         | Test page in step 7; the escape function has its own tests |
| One source makes the guide too long for AI tools | Guide line count grows             | Line counts in every page pull request; evals in step 35   |
| Live demos do not survive static rendering       | Warnings or empty boxes in step 31 | Render demos in the browser only, with a fixed height      |
| Frames arrive late                               | 14, 16, 18, 22 or 30 is blocked    | Pages do not wait for frames. Launch does                  |
| The logo arrives late                            | Step 36 is blocked                 | Previews keep working. Ask early                           |
| npm name is taken                                | Step 2                             | Stop. The name is a new user decision                      |
| Library changes during page work                 | `api.json` changes                 | The export check names the page to fix                     |
| Row editing API still moves                      | New library pull requests          | The page marks it "may change"                             |
| Editors' MCP formats change again                | VS Code already announced one      | Re-read the vendor pages in steps 20 and 36                |

### Not verified for this plan

- Whether the site builds, renders or passes its tests, on any branch.
- Whether either npm name is free or published.
- Static rendering behaviour, and hosting prices and limits.
- Why `app.spec.ts` fails in CI.
- Cursor's current setup format. VS Code's comes from decision 11 and was not read again.
- That the pull request states for #302 and #305 stay as they were on 2027-01-02.
- The prompts inside `design-pack/frames/`. Another session wrote them at the same time; only the pack's
  `README.md` was read.
