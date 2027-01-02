# Frame: guide or concept page

LATER: not needed before launch. Draw after frames 1 to 5.

Paste everything below this line into Claude Design.

---

Design a docs-site frame: guide or concept page.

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

Long prose page, used for Styling, Server data, Combining features,
Accessibility and AI agent setup. Same shell as the approved Sorting
page (attach it). Blocks: H2/H3, prose, comparison table, token table,
diagram slot (empty labelled box), note and warning callouts, code,
keyboard table (Key | Action), previous/next.
Sample: "Combining features" with a table Feature | Requires |
Conflicts: withSorting | none | another sort stage; withRowEdit | none
| withOptimistic; withGrouping | withTree() only to collapse | another
group feature.
States: table overflow, long contents list, current heading.
Widths 1440, 1200, 390.

## Output

- One frame file with each width side by side, and each state labelled.
- Keep data-role / data-spec / data-content annotations on regions.
- Mark every sentence you invent as MOCK.
- Do not add a light theme, new colours, new fonts, illustrations,
  a logo, or product features that are not described here.
