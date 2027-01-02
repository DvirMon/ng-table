# Design system (target values)

These are the values the site will have, not what the code has today.
Tokens change before the build. Differences are listed at the end.
Source: `apps/site/src/styles/tokens/*.css` plus the chosen "Suggested"
design.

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

## More tokens in use

| Token                             | Value                                              |
| --------------------------------- | -------------------------------------------------- |
| `--ngpt-bg-raised`                | oklch(0.17 0.005 260)                              |
| `--ngpt-comp-tab-track-bg`        | oklch(0.22 0.005 260)                              |
| `--ngpt-comp-tab-item-active-bg`  | oklch(0.3 0.005 260)                               |
| `--ngpt-comp-pill-border-default` | oklch(0.32 0.005 260)                              |
| `--ngpt-comp-pagination-border`   | oklch(0.28 0.005 260)                              |
| `--ngpt-comp-menu-text-disabled`  | oklch(0.42 0.005 260)                              |
| `--ngpt-sys-scrim`                | rgba(9, 10, 17, 0.8), search only                  |
| phone drawer scrim                | oklch(0 0 0 / 0.5), not a token yet                |
| `--ngpt-sys-elevation-level2`     | 0 8px 24px oklch(0 0 0 / 0.35)                     |
| `--ngpt-sys-layout-drawer-width`  | 300px                                              |
| `--ngpt-comp-search-panel-width`  | 560px                                              |
| `--ngpt-comp-search-input-height` | 48px                                               |
| `--ngpt-comp-search-row-height`   | 56px                                               |
| spacing                           | 2 3 4 6 8 9 10 11 12 14 16 18 20 24 28 32 36 40 px |
| radius                            | 0 4 6 8 10 12 18 20 24 px                          |

## Existing components and states

| Component          | Shape                                   | States                                                         |
| ------------------ | --------------------------------------- | -------------------------------------------------------------- |
| navbar             | 56px; docs and hero-band variants       | band turns solid on scroll; menu button not wired              |
| sidebar navigation | section labels + nav items              | current                                                        |
| contents column    | label + items, nested H3                | hover, current, nested current                                 |
| nav item           | pill, radius 10                         | hover, focus, current                                          |
| search field       | button, icon + "Search docs" + key chip | hover, focus (icon turns accent)                               |
| search dialog      | panel, input, rows, footer              | recents, results, no results, active row. No loading or failed |
| preview window     | Preview/Source, copy, canvas            | Source = one joined file. No loading, error or file tabs       |
| tab switcher       | segmented                               | selected, hover                                                |
| code block         | mono, optional line numbers, copy       | copy idle, copied, failed                                      |
| copy confirm       | behaviour behind copy buttons           | 1400ms hold, announced                                         |
| icon button        | 24/30/32, radius 8                      | hover, focus, disabled, copied, failed                         |
| pill button        | radius 20                               | hover, focus, disabled; on-band variants                       |
| dropdown menu      | radius 10, opaque                       | hover, focus, checked, disabled, enter/exit                    |
| dropdown pill      | pill with chevron                       | hover, focus, open                                             |
| select trigger     | built, not used in these frames         | -                                                              |
| callout            | note, warning, tip; icon + title        | -                                                              |
| code chip / kbd    | inline                                  | -                                                              |
| category badge     | eyebrow                                 | -                                                              |
| inline link        | accent, underlined                      | hover                                                          |
| pagination         | previous / next cards                   | hover (title accent, arrow moves)                              |
| prose              | headings, lists, tables, anchors        | anchor shows on hover/focus                                    |
| page footer        | centred lines                           | -                                                              |
| Home blocks        | hero band, feature grid, install row    | install row is replaced by the MCP block                       |

Not built: drawer, skip link, file tabs, height cap, switch, steps,
package tabs, API table, demo loading/error.

## Differences from today's tokens and components

| Item                   | Today                             | Target                            |
| ---------------------- | --------------------------------- | --------------------------------- |
| page background        | 0.16 (`--ngpt-bg-app`)            | 0.11                              |
| panel background       | 0.13 (`--ngpt-bg-surface`)        | 0.16                              |
| panel border           | 0.24 (`--ngpt-comp-row-divider`)  | 0.26                              |
| columns                | 270 / 1fr / 220                   | 264 / 1fr / 232                   |
| grid gap, padding, max | 20px, 16px 32px 32px, 1440        | 12px, 12px, 1560                  |
| article                | 760                               | 760                               |
| content padding        | 36px block, 40px+ inline          | 40px 44px 48px                    |
| sidebar padding        | 28px 20px                         | 22px 14px                         |
| H1                     | 700 28px/1.2, -0.01em             | 600 30px/1.15, -0.015em, 12 below |
| H2                     | 600 18px/1.35, 32/10              | 600 20px/28px, 32/8               |
| H3                     | 600 15px/1.4, 28/8                | 600 16px/25px, 24/8               |
| lede                   | 400 14.5px/1.7, 28 below          | 400 16px/1.65, 32 below           |
| body                   | 400 14px/1.65, 24 below           | 400 15px/1.65, 16 below           |
| body colour            | `--ngpt-text-tertiary` 0.62       | `--ngpt-text-secondary` 0.85      |
| eyebrow                | 700 12px, 0.08em, accent          | 600 11px, 0.05em, muted           |
| sidebar item           | padding 9x10, 4px apart           | 32px high, 2px apart              |
| current item           | grey 0.24; nested accent tint 0.2 | accent text on 0.24 0.06 328      |
| contents list          | hidden below 1024                 | hidden below 1280                 |
| sidebar                | hidden below 1024                 | drawer below 1100                 |
| navbar                 | solid, 1px line, 24px sides       | glass blur, no line, 20px sides   |
| search field           | 32px, radius 8                    | 34px, radius 10                   |
| code block             | radius 10, 28 below               | radius 12, 20 above and below     |
| demo                   | toolbar gap 10, no min-height     | gap 12, min-height 280            |
| inline code radius     | 4px                               | 5px                               |
| note callout           | border 0.28, 24 below             | border 0.3, 16 below              |

Not changed by the decision: accent, fonts, spacing scale, motion,
the search dialog, Home marketing headings.
