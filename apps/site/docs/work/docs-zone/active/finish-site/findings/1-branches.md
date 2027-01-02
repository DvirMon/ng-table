# Step 1: branches and issues

Read-only inspection. No fetch, so `origin/main` (427f775c) is the local copy of the remote.
Bracketed text is the command or path that supports the claim.

## Answer

- Land the site from `feat/row-editing-poc` plus its uncommitted files. It is the only complete copy.
- `feat/283-docs-zone-doc-article` adds nothing needed except deleting `doc-placeholder`.
- `feat/272-docs-zone-content` is already merged (PR #273). Nothing to land.
- Risk: 45+ untracked site and skill files exist only in the main checkout
  [`git status --porcelain -uall`].

## Branches

| Branch                           | State                                                                                                                                                                              | Use                                        |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `feat/row-editing-poc`           | 11 commits, none on main by patch id, 42 behind, not pushed [`git cherry -v origin/main`, `git branch -vv`]                                                                        | Source of truth                            |
| `feat/283-docs-zone-doc-article` | 6 commits, 42 behind, worktree has no content changes [`git diff HEAD --stat` there]                                                                                               | Drop after taking the placeholder deletion |
| `feat/272-docs-zone-content`     | 10 commits; 2 match by patch id, 7 more match by subject on main (cb8def41, af932457, c2d8c38b, 01b52622, 8ced8272, 6e9e89de, 2298cd82), lockfile and dependency commits overtaken | Nothing to land [PR #273 MERGED]           |
| `feat/ng-signal-table-rename`    | 4 commits ahead, PR #305 open, MERGEABLE and CLEAN [`gh pr view 305`]                                                                                                              | See Rename                                 |
| `main`                           | Site docs zone steps from #272, #274, #275, #281, plus 02c46d9f (2027-01-01)                                                                                                       | Base                                       |

`feat/283` against `feat/row-editing-poc`, commit by commit [`git diff` between the two]:

| 283 commit                          | In poc?                                                                                                                                                   |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| s1 page bodies (40095dbc)           | Yes, 380587f3                                                                                                                                             |
| s2 Doc Article page (ae265f8c)      | Yes, 7cabe5b5, but poc keeps the now unused `pages/doc-placeholder/`                                                                                      |
| s3 no number prefix (5773e969)      | Yes, uncommitted `content/nav.yml`                                                                                                                        |
| s4 no Overview root item (1d2e637a) | Same screen result: uncommitted `hidden: true` in `content/overview.md`, and hidden pages drop from nav (`content/nav-tree.ts`). The root-item code stays |
| s5 layout (137b2647)                | Yes, 3472534b and later poc work                                                                                                                          |
| s6 sorting page shape (f9cc4837)    | Replaced by the larger uncommitted `content/state-layer/sorting.md`                                                                                       |

## Best version per site file

"Working tree" = main checkout on `feat/row-editing-poc`, uncommitted edits included.
Paths are under `apps/site/` unless they start elsewhere.

| Files                                                                                                                                                                                                                            | Best version                                                                                                                            |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/pages/docs/**` (4 component pages), `src/app/demos/sorting/**`, `src/app/content/page-state.inject.ts`, `src/app/scroll-to-top.ts`, `layout/toc-column/*`, `tools/check-page-components.mts`                            | Working tree (exists nowhere else)                                                                                                      |
| `src/app/{app.config.ts, content/content.routes.ts, content/markdown-body/*, demos/demo.registry.ts, pages/doc-article/doc-article.ts}`, `design-system/{prose,preview-window}/*`, `src/styles/**`, `tools/generate-content.mts` | Working tree                                                                                                                            |
| `markdown-body/demo-block/*`, `demos/row-editing/**`, `design-system/nav-item/*`, `layout/{docs-shell,sidebar-navigation}/*`, `content/page-body-url.ts`, `content/nav-tree.ts`, `tools/content/markdown.mts`, `tsconfig.json`   | Working tree (committed on poc; newer than 283)                                                                                         |
| `pages/doc-article/doc-article.{html,css}`, `docs/work/docs-zone/active/build-docs-zone/*`                                                                                                                                       | Same in poc and 283                                                                                                                     |
| `pages/doc-placeholder/*`                                                                                                                                                                                                        | Delete (283)                                                                                                                            |
| `content/{nav.yml, overview.md, features/row-editing.md}`                                                                                                                                                                        | Working tree                                                                                                                            |
| `content/state-layer/sorting.md`                                                                                                                                                                                                 | Working tree. It already says to subscribe to `sortChanged`, the point of main's 02c46d9f                                               |
| `content/getting-started/introduction.md`                                                                                                                                                                                        | main (02c46d9f). Also copy its `ngpTableRowField` sentence into `pages/docs/introduction/introduction.page.html`, which lacks it [grep] |
| `src/app/content/content.manifest.ts`, `public/search-index.json`, `public/content/**`                                                                                                                                           | None: regenerate with `npm run site:content` after the rebase                                                                           |
| `docs/discovery/*.md`, `docs/work/**/{row-editing-poc,site-overview,finish-site}/*`, `docs/design-handoff/frames/Sorting v3.dc.html`                                                                                             | Working tree                                                                                                                            |
| `.claude/skills/docs-page/**`                                                                                                                                                                                                    | Working tree `.claude` copy. The `.agents` copy of `SKILL.md` omits three checks [`diff -r`]                                            |

## Uncommitted changes by kind

**Site work:** everything under `apps/site/`, `.claude/skills/docs-page/`, `.agents/skills/docs-page/`,
the `site:pages:check` script in `package.json`.

**Library docs:**

| Files                                                                            | Verdict                                                                                                                |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `libs/table/docs/0-product/expansion.md`, `adr/0022`, `adr/0031`                 | Identical to main. Discard                                                                                             |
| `features/selection.md`, `column-metadata.md`, `adr/0027`, `adr/0032`            | main is newer (D20 to D23, #299). Discard                                                                              |
| `features/row-editing.md`                                                        | Keep commit 48a574ce: main still has 112 garbled sequences, poc has 0. Discard the uncommitted 4 lines (main has them) |
| `libs/table/docs/discovery/*` (4), `3-ui/work/sorting-stories/1-gap-analysis.md` | Only here. Keep, separate docs PR                                                                                      |
| `libs/table/docs/work/agent-docs/*` (8)                                          | Only here. Possibly superseded by `docs/agent-support/plan.md` (PR #303), unverified                                   |
| `docs/discovery/row-*.md`, `*schema*.md` (5)                                     | Differ from main; main's are as long or longer. Likely stale drafts, unverified                                        |

**Unrelated:** `.gitignore` (`story.local.json`) and `.claude/story.json` (story tooling, keep);
`docs/discovery/{frontend-testing-skill-vs-tdd, pr-review-thread-skill}.md` (keep elsewhere);
`bench-prod.log`, `libs/table/debug-storybook.log` (drop);
`package.json` `overrides` pin for `@analogjs/vite-plugin-angular` 2.9.8 (check if main's Angular
22.3 still needs it); `package-lock.json` (discard, regenerate).

## Conflicts on rebase onto `origin/main`

- Committed poc commits: merge is clean [`git merge-tree --write-tree origin/main feat/row-editing-poc`].
- Uncommitted files main also changed: `package.json` and `package-lock.json` (main moved to Angular
  22.3.4, poc is on 22.2.2), `content/state-layer/sorting.md`, `public/search-index.json`,
  the four library docs above.
- `feat/283`: conflicts in `sorting.md` and `search-index.json` [`git merge-tree`].
- After #305 also: `apps/site/{CLAUDE.md, CONTEXT.md, docs/CONVENTIONS.md}`, `content/overview.md`,
  `content/getting-started/introduction.md`, `pages/home/home.content.ts`, navbar, page-footer,
  `content/page-state.ts`, `search-overlay.utils.ts`, `tsconfig.base.json`.

## Rename (`feat/ng-signal-table-rename`, PR #305)

| Old                                   | New                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------- |
| `@ngp/table`, `@ngp/table/forms`      | `ng-signal-table`, `ng-signal-table/forms`, `ng-signal-table/row-animation.css` |
| "NGP Table"                           | "NG Signal Table"                                                               |
| `ngpTable*` attributes                | `ngTable*`                                                                      |
| `NgpTable*`, `NGP_TABLE*`             | `NgTable*`, `NG_TABLE*`                                                         |
| `ngp-table*` classes, `--ngp-table-*` | `ng-table*`, `--ng-table-*`                                                     |
| `@ngp/table-mcp`                      | `ng-signal-table-mcp`                                                           |

[commits d148470a, c1ea80ee; `tools/rename-to-ng-signal-table.mjs`]

- It touches `apps/site`: 20 files [`git diff --stat origin/main...` on the branch].
- The site's `ngpt` prefix and ng-primitives names stay.
- New work still uses old names: 6 demo `.ts` files, 2 snippet files, `introduction.page.html`,
  the `docs-page` skill's `code-samples.md` [grep].
- The script changes tracked files only. Commit the site work before running it.
  It skips `design-handoff/` and `docs/discovery/`.

## Issues and PRs

- Open site issues: #283 (Doc Article page), #276 (row-editing page, proof of concept).
- Closed: #272, #274, #275, #281. No site epic found [`gh issue list --search`].
- No open site PR. Other open PRs: #305 rename, #302 row schema (CONFLICTING), #301, #304, #295.
- Demos and content use none of `enableRowSelection`, `isExpandable`, `visible(` [grep], so #302
  should not break them (unverified by typecheck).

## Plan steps by branch

`build-docs-zone/plan.md`:

| Step                                                       | Where                                                                                       |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| A content loader, B renderer, C routing, D shell, F search | main                                                                                        |
| E Doc Article page                                         | poc and 283; component pages uncommitted                                                    |
| G content                                                  | Sorting and introduction on main (short); row-editing on poc; full sorting page uncommitted |
| I live demos                                               | row-editing on poc; 5 sorting demos uncommitted                                             |
| H other archetypes, J logo/SEO/prerender                   | Not done                                                                                    |

`row-editing-poc/build-plan.md` (that file exists only on poc):

| Step                            | Where                     |
| ------------------------------- | ------------------------- |
| S2, S3, S6, S7, S12             | main                      |
| S1 encoding, S4 page, S10 demo  | poc only                  |
| S5 body delivery and demo embed | poc (380587f3, 01c53711)  |
| S8 shell v3, S9 preview window  | Base on main, rest on poc |
| S11 Doc Article page            | poc (283 has it too)      |
| S13 generated API tables        | Not done                  |
| S14 acceptance run              | Not run (unverified)      |

## Proposed landing order

1. Commit the uncommitted site work on poc, so it exists in git. Leave library docs, logs and the
   lockfile out.
2. Merge #305. It is ready, and the site should not ship the old package name.
3. Run the rename script on the site branch.
4. Move to a fresh branch from `origin/main` (poc commits plus the new ones), delete
   `doc-placeholder`, add the `ngpTableRowField` sentence under its new name.
5. Resolve `sorting.md` (ours) and `package.json` (main's, plus `site:pages:check`). Reinstall for
   the lockfile, run `site:content`, typecheck. The user runs these.
6. One PR closing #283 and #276.
7. Separate docs PR for the new library discovery files.
8. Then remove `feat/283` (and its worktree) and `feat/272`.

## Gaps

- Site work is uncommitted [`git status`]; blocks every later step, and a reset would lose it.
- No typecheck or build run; blocks knowing whether poc code compiles on Angular 22.3.
- Four pages exist both as component and as Markdown (`content.routes.ts` `PAGE_COMPONENTS`,
  `content/*.md`); blocks knowing which is the source of truth (plan says Markdown).
- `analogjs` override not checked against main's dependencies; blocks the `package.json` merge.
- Five `docs/discovery` files differ from main and were not read line by line; blocks deleting them.
- `work/agent-docs/` overlap with #303 not checked; blocks keep or drop.
- One PR for two issues departs from "one issue = one branch = one PR" (`CLAUDE.md`); user decides.
