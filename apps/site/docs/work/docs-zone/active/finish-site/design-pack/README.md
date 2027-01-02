# Design pack: docs-site frames for Claude Design

## Upload, in this order

1. `design-brief.md`
2. `design-system.md`
3. `page-forms.md`
4. `apps/site/docs/design-handoff/frames/Sorting v3.dc.html` as the
   style reference (add `support.js` from the same folder if asked).
5. Then paste one prompt at a time, below the `---` line.

Do not upload `specs/` or older frames: they are orange or out of date.

| Order    | Prompt                        | Attach as well                    |
| -------- | ----------------------------- | --------------------------------- |
| 1        | `frames/1-feature-page.md`    | Sorting v3                        |
| 2        | `frames/2-demo-window.md`     | approved frame 1                  |
| 3        | `frames/3-home-mcp.md`        | a screenshot of today's Home      |
| 4        | `frames/4-phone-menu.md`      | approved frame 1                  |
| 5        | `frames/5-search-dialog.md`   | a screenshot of today's dialog    |
| later    | `frames/later-6` to `later-9` | approved frame 1                  |
| any time | `frames/brand-logo-share.md`  | none (not for Claude Design only) |

## Layout references (optional)

Layout only, not colour. Open these pages and take your own
screenshots; do not commit them. Pages:
https://angularprimitives.com : the Switch page (feature page), the
same page at 390 (drawer), its search dialog.
Local shots, if still present (git-ignored):
`../findings/ng-primitives-shots/`.

## Export

Save approved frames to `apps/site/docs/design-handoff/frames/`.
Suggested names: `Feature Page.dc.html`, `Demo Window.dc.html`,
`Home MCP.dc.html`, `Phone Menu.dc.html`, `Search.dc.html`.

## Your call

Not settled. The prompts draw a proposal or both options.

1. MCP block form (tabs, two copy buttons, question, link): proposed,
   confirm when you see the frame. Its headings and prompt text are
   invented.
2. Line numbers: 5+ lines only, or every block.
3. Copy button on every code block (v3 draws none).
4. API table: boxed or plain; on phones scroll or stacked rows.
5. Source height 400px, and whether there is an Expand control.
6. Fail switch look and position.
7. Search on phone: inset panel (today) or full screen.
8. Page actions: "Edit on GitHub" was once declined; v3 has it.
9. Discord link: in today's navbar, not in v3 or these prompts.
10. Menu: is "Resources" the right label, and does "Overview" stay
    above the four sections? The prompts leave Overview out.
11. "On this page" below 1280: nothing replaces it here.
12. Home section headings keep today's marketing sizes; the chosen
    value set was only shown on a docs page.

## Check before launch (not design)

- Cursor MCP syntax was not checked against Cursor's docs.
- VS Code block uses `.mcp.json`; the package README still shows
  `.vscode/mcp.json`.
- The MCP package is not on npm.
