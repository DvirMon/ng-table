# Frame: Home: MCP setup block

Paste everything below this line into Claude Design.

---

Design a docs-site frame: Home: MCP setup block.

## Style (use these exact values)

Product: ng-signal-table, a headless table library for Angular.
Readers are Angular developers. The site is dark only. No light theme,
no theme toggle. Text must meet WCAG 2.2 AA.

Fonts: Inter 400/500/600/700, system-ui fallback.
Code: JetBrains Mono 400.

Colour

- page background, code block background: oklch(0.11 0.004 260)
- panel background: oklch(0.16 0.005 260)
- demo canvas: oklch(0.13 0.004 260)
- field / icon button fill: oklch(0.17 0.005 260)
- hover fill: oklch(0.2 0.005 260); menu and dialog surface: same
- pressed / active fill: oklch(0.24 0.005 260); inline code fill: same
- border: oklch(0.26 0.005 260), 1px
- control border: oklch(0.3 0.005 260); hover: oklch(0.45 0.005 260)
- headings: oklch(1 0 0); UI text: oklch(0.92 0.005 260)
- body and lede: oklch(0.85 0.01 260)
- nav item text: oklch(0.78 0.005 260); muted: oklch(0.6 0.01 260)
- accent (magenta): oklch(0.68 0.22 328)
- accent text / link hover: oklch(0.74 0.19 328)
- accent fill under white text: oklch(0.55 0.25 328)
- current sidebar item: text oklch(0.74 0.19 328) on oklch(0.24 0.06 328)
- current contents item: text oklch(0.74 0.19 328) on oklch(0.2 0.05 328)
- success oklch(0.75 0.13 150); warning oklch(0.8 0.12 85);
  error oklch(0.7 0.19 25)

Type

- H1 600 30px/1.15, letter-spacing -0.015em, 12px below
- H2 600 20px/28px, margin 32px 0 8px
- H3 600 16px/25px, margin 24px 0 8px
- lede 400 16px/1.65, 32px below
- body 400 15px/1.65, 16px below
- eyebrow 600 11px/1.3, uppercase, 0.05em, muted, 12px below
- code 400 13px/1.6 JetBrains Mono

Shape: panels radius 18px; code blocks and demo 12px; controls 10px;
small controls 8px; inline code 5px.
Focus ring on every control: 2px solid oklch(0.68 0.22 328 / 0.6),
offset 2px.
Motion: 120ms fast, 180ms base, 260ms slow;
easing cubic-bezier(0.2,0,0.2,1); entering: cubic-bezier(0,0,0.2,1).
With reduced motion: no sliding or scaling, short fades only.

Layout

- navbar 56px, sticky, oklch(0.11 0.004 260 / 0.72),
  backdrop blur(20px) saturate(1.4), no bottom line
- columns 264px | flexible | 232px, 12px gaps, 12px outer padding,
  1560px maximum, centred
- article 760px maximum, centred in the middle panel
- below 1280px: the contents list is hidden
- below 1100px: the sidebar becomes a drawer

This block replaces the "npm install" row on the Home page. It lets a
developer connect the library's MCP server (docs, examples and API for
coding agents) to their AI tool. Home must not show an install command.

## Place in the page

Home order: navbar, colour hero, "About" feature grid, THIS BLOCK,
footer. Draw only this block and the edges of its neighbours.
Section: background oklch(0.11 0.004 260), vertical padding
clamp(64px,8vw,96px), sides clamp(24px,4vw,48px), content centred,
section measure 1080px; the block itself about 640px wide.
Home keeps its marketing headings: eyebrow badge 700 12px uppercase,
0.08em, accent; H2 700 clamp(26px,3.4vw,36px)/1.15.
Eyebrow: "AI AGENTS" (MOCK). H2: "Set up your agent" (MOCK).
Description (MOCK): "Give your coding agent the guide, examples and
API of ng-signal-table over MCP."
Label "Not on npm yet": warning chip, fill oklch(0.21 0.03 85),
border oklch(0.34 0.06 85), text oklch(0.8 0.12 85). One switch
removes it at release; draw the block with and without it.

## Tool tabs

Claude Code | Cursor | VS Code | Codex. The chosen tab is remembered.
Segmented control: track oklch(0.22 0.005 260), radius 8; selected
oklch(0.3 0.005 260), white.
Code box: oklch(0.11 0.004 260), border, radius 12, padding 16px 18px,
13px/1.6 mono, sideways scroll. The file path is a label above the
code, not inside it.

Claude Code (label "Terminal"):
claude mcp add --transport stdio --scope project ng-signal-table -- npx -y ng-signal-table-mcp

Cursor (label ".cursor/mcp.json"):
{
"mcpServers": {
"ng-signal-table": { "command": "npx", "args": ["-y", "ng-signal-table-mcp"] }
}
}

VS Code (label ".mcp.json"):
{
"mcpServers": {
"ng-signal-table": { "command": "npx", "args": ["-y", "ng-signal-table-mcp"] }
}
}

Codex (label "~/.codex/config.toml"):
[mcp_servers.ng-signal-table]
command = "npx"
args = ["-y", "ng-signal-table-mcp"]

## Actions, two per tab

1. "Copy command" (Claude Code) or "Copy config" (others).
2. "Copy prompt": copies a sentence for the agent (MOCK): "Add the
   ng-signal-table-mcp server to this project's MCP settings, then call
   its search_docs tool with 'sorting' and tell me if it answers."
   Both are visible buttons with text, 10px radius, control border.
   States: idle, hover, pressed, focus, copied, failed ("Copy failed,
   select the text by hand").

## Under the block

Example question (MOCK): Ask your agent: "How do I sort a column on
the server with ng-signal-table?"
Link: "Full agent setup →" (accent).

## Widths

1440 and 390. At 390 the four tabs must fit or scroll sideways, the
two buttons stack full width, and the page never scrolls sideways.

## Keyboard and screen readers

- Tabs: tablist, arrow keys, labelled panels.
- Code box focusable and scrollable.
- Buttons have distinct names; results announced politely.

## Must not change

Dark only, magenta, tabs per tool, the two copy actions, the label.

## Output

- One frame file with each width side by side, and each state labelled.
- Keep data-role / data-spec / data-content annotations on regions.
- Mark every sentence you invent as MOCK.
- Do not add a light theme, new colours, new fonts, illustrations,
  a logo, or product features that are not described here.
