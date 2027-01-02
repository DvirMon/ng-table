# Frame: demo window

Paste everything below this line into Claude Design.

---

Design a docs-site frame: demo window.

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

The demo window is the box on a docs page that runs a live example and
shows its source. Draw it on a panel inside a 760px article, and in a
390px screen. Its look is yours to design within the style above.

## Must not change

- Two tabs: Preview and Source. A copy button.
- Source has one tab per file, main file first, and a code area with a
  maximum height that scrolls inside.
- A "Fail next request" switch, only on demos that talk to a fake
  server. The request delay is fixed: no latency slider.
- Error state has a retry action.
- At 390 the table scrolls sideways inside its own box; the page does
  not.

## Anatomy

Toolbar: segmented Preview | Source (track oklch(0.22 0.005 260),
radius 8, padding 3px; selected oklch(0.3 0.005 260), radius 6, items
13px, padding 6px 14px). Right side: the switch with its visible
label, then the copy button. Toolbar to body: 12px.
At 390 the toolbar may wrap to two rows.
Switch (proposal, no existing component): 32x18 track, off
oklch(0.3 0.005 260), on oklch(0.55 0.25 328), white thumb, 24px
minimum hit area, role="switch".
Canvas: oklch(0.13 0.004 260), border, radius 12, padding 24px 20px,
min-height 280px so nothing jumps between states.
Table: 14px/1.6, cells 10px 16px, row lines oklch(0.26 0.005 260),
head 500 13px oklch(0.7 0.01 260), header labels are buttons.

## Sample data (MOCK; 8 rows, 5 columns)

Name | Department | Location | Started | Age
Ada Lovelace | Engineering | London | 2019-03-04 | 36
Alan Turing | Research | Manchester | 2021-07-19 | 41
Katherine Johnson | Operations | Hampton | 2016-01-11 | 101
Grace Hopper | Engineering | New York | 2018-10-29 | 85
Margaret Hamilton | Engineering | Boston | 2020-05-06 | 88
Barbara Liskov | Research | — | 2022-02-14 | 41
Annie Jump Cannon-Whitfield-Montgomery | Operations | Cambridge | 2023-08-01 | 52
Edsger Dijkstra | Research | Austin | 2017-11-23 | 72

## Preview states (draw each)

1. Ready, unsorted.
2. Sorted by Name ascending (accent arrow in the header), with a line
   of state above the table: "Sorted by: name, ascending".
3. Demo loading (the example itself is still loading): skeleton rows
   in the 280px canvas, text "Loading demo…".
4. Request loading: headers stay, rows dim to 50% opacity, table is
   marked busy, small "Loading rows…".
5. Request failed: message "Could not load rows. The server did not
   answer." and a "Retry" pill button (radius 20, border
   oklch(0.32 0.005 260), 13px/500). Error colour
   oklch(0.7 0.19 25) on an icon, not on colour alone. Previous rows
   stay visible under the message.
6. Demo failed to load: "This demo could not be loaded." + "Retry".
7. Fail switch on, before the next request; and off again after the
   failure was used (it affects one request only).
8. No matches (filtering demos): a filter field "Filter by name" with
   "zzz", headers, one full-width row "No rows match “zzz”." and a
   "Clear filter" button. Canvas keeps its height.

## Source tab

A row of file tabs, main file first:
server-side-sorting.demo.ts | server-side-sorting.types.ts |
server-side-sorting.mock.ts
Code area: oklch(0.11 0.004 260), radius 12, 13px/1.6 mono, line
numbers, max-height 400px (proposal), vertical and sideways scroll.
The copy button copies the visible file.
Sample code for the first tab:
import { createTable, withSorting } from 'ng-signal-table';
import { fetchSortedPeople } from './server-side-sorting.mock';

    protected readonly table = createTable(
      this.data,
      { trackBy: 'id', columns },
      withSorting({ manual: true }),
    );
    // ...then 30 more lines, so the area visibly scrolls

Also draw: ten file tabs (a row editing demo, MOCK names such as
row-editing.demo.ts) that scroll sideways; a selected, hovered and
focused tab; source still loading; source failed with "Retry".
Draw one optional variant with an "Expand" control under the capped
code; label it "optional".

## Copy button states

idle, hover, copied (check, oklch(0.75 0.13 150), 1.4 seconds),
failed (triangle, error colour). No toast.

## Widths

1440 (760px article) and 390.

## Keyboard and screen readers

- Both tab rows: role tablist/tab/tabpanel, arrow keys move, each
  panel labelled by its tab.
- The code area is focusable, has a name such as "Source of
  server-side-sorting.demo.ts", and scrolls with arrow keys.
- The sideways-scrolling table box is focusable and named.
- Switch reachable with Tab, toggled with Space.
- Loading, failure, copied and row counts are announced politely;
  the failure as an alert. Retry gets no automatic focus.
- The table has an accessible name; sortable headers carry aria-sort.

## Output

- One frame file with each width side by side, and each state labelled.
- Keep data-role / data-spec / data-content annotations on regions.
- Mark every sentence you invent as MOCK.
- Do not add a light theme, new colours, new fonts, illustrations,
  a logo, or product features that are not described here.
