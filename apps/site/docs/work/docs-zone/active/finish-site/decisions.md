# Finish the docs site: decisions

Step 9 of `research-plan.md`. Options and trade-offs are in `gaps.md`, section 3.

## 1. The rename lands before the site (2027-01-02)

Merge PR #305 (`@ngp/table` to `ng-signal-table`) first. Then run its script on
the site branch, and rebase the site onto `origin/main`.

- Why: every page, demo and install command carries the name.
- Before merging: check that `ng-signal-table` is free on npm.

## 2. Pages are generated from Markdown at build time (2027-01-02)

The content generator turns each Markdown file into an Angular component that
uses the real design system components. It applies the mapping table in the
`docs-page` skill. Nobody edits the generated files.

- Why: one copy of the text, real components everywhere, no raw HTML, no fetch
  at runtime, and it suits static rendering.
- Home and other special pages stay hand-written.
- A new kind of block needs one new marker in the generator.
- Follow-up: record it in a site ADR. Remove the runtime renderer and the
  hand-written copies of the four docs pages. Update the `docs-page` skill.

## 3. One Markdown source for the site page and the npm guide (2027-01-02)

Each feature has one Markdown file, kept in the library. Site-only parts
(recipes, demos, long explanations) are marked. One script builds the full site
page and the short guide page that ships in the npm package.

- Why: the guide is close to a short version of the site page. Two texts mean
  writing the same facts twice for every feature.
- The source lives in the library, because an app may depend on a library but
  not the other way round. This replaces `apps/site/content/` as the home of
  feature text (`build-docs-zone/plan.md:16`). The exact folder is for the plan.
- API tables in both outputs come from `api.json`.
- Merge each of the 15 guide pages with the site text when that page is written.
- Shared text stays short enough for the guide. Use `libs/table/evals` to check
  that the guide still works for AI agents.
- Pages for one reader only stay in one place: agent setup in the guide, Home on
  the site.
- This replaces the recommendation "two texts, shared facts" in `gaps.md`.

## 4. The "Columns" menu section becomes "Core" (2027-01-02)

The menu has four sections. Inside each one, the topics readers use most come first
(user rule, 2027-01-02). Accessibility is the last topic.

- **Getting Started:** Introduction, Installation, First table, AI agent setup.
- **Core:** Table, Columns, Rows and rendering, Writing rows.
- **Features:** Sorting, Filtering, Selection, Row editing, Grouping, Detail panel,
  Tree, Optimistic updates, Computed values, Row animation.
- **Guides:** Styling, Server data, Combining features, Custom features,
  resources, Accessibility.

Notes:

- "Server data" and "Combining features" were added after the AG Grid study. Both
  are launch pages.
- "AI agent setup" is the full page that the MCP block on Home links to (decision 11).
- The order inside Features is a judgement about likely use, not measured data.
- The order rule is about the menu. Each feature page still has its own
  Accessibility section near the end.

Why: every table needs the four basics, and three of them had no section. This
amends the section list in `site-overview.md:85`.

## 5. Failing saves: a switch on the demo window (2027-01-02)

The demo window gets a "Fail next request" switch. It shows only for demos that
use the shared fake server. The delay is fixed, with no latency slider.

- Why: one mechanism covers every network demo, and the source a reader copies
  stays clean.
- This amends the "no network" rule in `src/app/demos/docs/decisions.md:9`: a
  demo may use the shared fake server, never a real network.

## 6. Source tab: one tab per file, capped height (2027-01-02)

The main file comes first. The code area has a maximum height and scrolls
inside. It must be reachable and scrollable with the keyboard.

- Why: row editing demos have 4 to 10 files, and a full-height source view
  pushes the rest of the page far down.
- This replaces the joined source in `src/app/demos/docs/decisions.md:17`.

## 7. The user draws the missing frames, with the design pack (2027-01-02)

An agent prepares the pack (step 9b). The user draws in Claude Design and exports
the approved frames to `apps/site/docs/design-handoff/frames/`.

- Needed before launch: feature page (final v3), phone menu, demo window, search
  dialog states, and the MCP block on Home.
- The demo window frame includes the fail switch, a retry action, and a wide table
  that scrolls sideways at 390 px.
- Only the components that need a frame wait. Landing the branch, the page
  generator, demo data and API text go on.

**Changed on 2027-01-02:** a session draws the first drafts on a Claude Design canvas
that the user owns. The user edits and approves them there. The feature page comes
first; the other frames start only after the user approves it. Approved frames are
still exported to the same folder.

## 8. The site can launch before the npm release (2027-01-02)

The site goes public with a "not on npm yet" label on Home and on the
Installation page. The npm release no longer blocks the launch.

- One setting controls the label and the install command, so the release needs
  one change, not an edit per page.
- "Open in StackBlitz" still waits for the release.
- This differs from the recommendation in `gaps.md`, which was to publish first.

## 9. Host: Cloudflare Pages (2027-01-02)

Start on its free address and move to an own domain later.

- Why: a preview per pull request, a real 404 page and redirects.
- The site address is one setting, used by share tags and the sitemap.
- The user creates the account. Prices and plan limits are not checked.
- Visitor counts are available there, but turning them on is not decided.

## 10. The launch waits for a logo (2027-01-02)

The site does not go public without a real logo, tab icon and share image
(1200 x 630), made by the user or a designer.

- The logo uses the new name, `ng-signal-table`.
- Only the public launch waits. Pages, demos, components and previews do not.
- Until then the navbar keeps the space reserved for the logo.
- This differs from the recommendation in `gaps.md`, which was text only.

## 11. Home shows the MCP setup, not `npm install` (2027-01-02)

An MCP block with one tab per AI tool replaces the install row on Home. The npm
command stays on the Installation page.

Proposed form, to confirm when its frame is drawn:

- Tabs: Claude Code, Cursor, VS Code, Codex. The chosen tab is remembered.
- Claude Code shows the `claude mcp add` command. The others show their config,
  with the file path as a label above the code.
- Each tab has two buttons: copy the command or config, and copy a prompt that
  tells the agent to add the server and check that it works.
- Under the block: one example question to ask, and a link to the full setup page.
- The text comes from one source, shared with the library's agent setup guide
  and the MCP package README (decision 3).

Facts behind it:

- The server exists: `libs/table-mcp`, `ng-signal-table-mcp` after PR #305. Its
  README has the syntax for all four tools.
- It starts with `npx -y ng-signal-table-mcp`, so it also needs an npm release.
  The release setup covers only the library: `nx.json` lists `shared-table` alone,
  and `release.yml` stages only `dist/libs/table`. The MCP package needs adding.
- VS Code documents `.vscode/mcp.json` as deprecated, with removal planned for
  February 2027, and points to `.mcp.json` with the `mcpServers` key
  (https://code.visualstudio.com/docs/agents/reference/mcp-configuration).
  The MCP README still uses the old file. Fix it before the block copies it.
- Cursor's own docs could not be read. Check its syntax there before launch.
- Design references: Angular has JSON tabs per editor, then a tools table.
  ng-primitives has automatic setup, manual setup, example questions and
  troubleshooting. shadcn has tabs per tool with a command, then example prompts.

Until the MCP package is on npm, decision 8 covers this block too: it shows the
"not on npm yet" label. The user confirmed that Home's copy action is the MCP
setup, never the install command.

## 12. Design values: the "Suggested" set (2027-01-02)

The user compared three designs in `design-options.html` and chose C, "Suggested".
It keeps the v3 panels, the magenta accent and the fonts.

| Value                   | Setting                                                      |
| ----------------------- | ------------------------------------------------------------ |
| Title (H1)              | 600 30px/1.15, 12px below                                    |
| Section (H2)            | 600 20px/28px, margin 32px 0 8px                             |
| H3                      | 600 16px/25px, margin 24px 0 8px                             |
| Lede                    | 400 16px/1.65, 32px below                                    |
| Body                    | 400 15px/1.65, 16px below                                    |
| Body and lede colour    | `--ngpt-text-secondary` (`oklch(0.85 0.01 260)`)             |
| Page / panel background | `oklch(0.11 0.004 260)` / `oklch(0.16 0.005 260)`            |
| Columns                 | 264px, flexible, 232px; 12px gaps; 1560px maximum            |
| Article width           | 760px maximum, centred                                       |
| Sidebar items           | 13px text, 32px high; the active item uses the accent colour |
| Contents list           | hidden below 1280px                                          |
| Sidebar                 | becomes a drawer below 1100px                                |

- The full values are in `design-options.html`, in the `suggested` entry of `V`.
- These values replace the type sizes and breakpoints in Sorting v3 and in the
  current tokens. The build plan must update the tokens first.
- Not decided by this choice: the look of the demo window. The user draws that frame.

## 13. The plan's ten open questions (2027-01-02)

The user accepted all ten recommendations in `plan.md`, section 10.

1. **Row rules pull request (#302):** merge #305 first. Then fix #302 with the same
   rename script and merge it before plan steps 11 and 23.
   **Changed the same day:** #302 merged first (11:10 UTC). The rename now has to be
   rebuilt on top of it. Both npm names were free when checked on 2027-01-02.
   Done: #305 was rebuilt and merged on 2027-01-02.
2. **Row rules on the site:** an H2 on "Rows and rendering". They get their own page
   only if the text grows past the rest of that page.
3. **"Resources" in Guides:** one page with common mistakes, TanStack names, the
   changelog and links.
4. **`/overview`:** removed. Its useful text moves into Introduction.
5. **Generated site pages:** not kept in git. A fresh checkout needs one
   `npm run docs`. The npm guide pages stay in git.
6. **Shared text folder:** `libs/table/content/`.
7. **Demo limit of about 5 per page:** Row editing (6) and Grouping (7) may pass it.
8. **Visitor counts:** decide after launch.
9. **Main button on Home:** goes to Introduction. The Home frame confirms it.
10. **Issues #283 and #276:** one new issue and one pull request cover the work. The
    user closes the two old issues with a link to it.
