# Frame: feature page (Sorting, final version)

Paste everything below this line into Claude Design.

---

Design a docs-site frame: feature page (Sorting, final version).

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

This is the template every feature page copies. The attached
"Sorting v3" file shows the look (three floating panels, glass navbar,
pill nav). Where it differs from this prompt, this prompt wins:
its type is larger (36/22/17, body 16) and it hides the sidebar and
contents list together. Use the values above.

## Must not change

Dark only. Floating panels, magenta accent, Inter + JetBrains Mono,
56px glass navbar, pill nav items, menu order below.

## Widths

- 1440: three columns.
- 1200: sidebar + content. No contents list.
- 390: one column, grid padding 8px, content padding 24px 12px,
  no contents list, sidebar in a drawer (drawn closed here).
  Content padding at 1440 and 1200: 40px 44px 48px.

## Navbar

Left: 22px rounded-square logo placeholder (radius 7, accent), name
"ng-signal-table" 600 15px white. Below 1100 a 34px menu button
(radius 10, control border) comes first.
Right: search button 220x34, radius 10, "Search docs" 13px
oklch(0.62 0.01 260), key hint "Ctrl K"; a 34px "..." button named
"Page actions"; a "GitHub" outline button.
At 390: search and GitHub become 34px icon buttons with names.
Page actions menu (draw open once): min-width 216px, radius 18,
opaque oklch(0.2 0.005 260), shadow 0 8px 24px oklch(0 0 0 / 0.35).
Group label "This page"; items "Copy link", "Edit on GitHub",
"Report an issue", divider, "Print page" disabled with "soon".
Disabled text oklch(0.42 0.005 260). Items radius 10.

## Sidebar panel

Padding 22px 14px, sticky at top 72px, own scroll.
Group labels 600 11px uppercase muted, margin 18px 0 8px.
Items 13px, 32px high, 2px apart, radius 10, padding 0 12px.
Getting Started: Introduction, Installation, First table,
AI agent setup
Core: Table, Columns, Rows and rendering, Writing rows
Features: Sorting (current), Filtering, Selection, Row editing,
Grouping, Detail panel, Tree, Optimistic updates, Computed values,
Row animation
Guides: Styling, Server data, Combining features, Custom features,
Resources, Accessibility

## Contents panel (1440 only)

Label "On this page". Items 13px, 32px high, muted. Nested items
12.5px, left padding 22px. The current one has the accent pill.
Entries: Import, Usage, Schema, Server side, Recipes (Multi-column
sort, Server-side sorting, Custom comparator, Place empty values,
Disable a column, Shared rules), With other features, API reference,
Accessibility, Limitations.
Keep the current entry in view when the list scrolls.

## Article, in this order (real content)

Eyebrow: FEATURES
H1: Sorting
Lede: `withSorting()` adds sorting to a table. The sort state is an
ordered array of rules. An earlier rule takes priority over a later
one. Clicking a column cycles it through ascending, descending and
unsorted.

Hero demo, visible without scrolling at all widths:
toolbar (segmented Preview | Source on the left, copy button on the
right), 12px gap, canvas min-height 280, radius 12, border, padding
24px 20px. Segmented control: track oklch(0.22 0.005 260), radius 8,
padding 3px; selected oklch(0.3 0.005 260), radius 6, white.
Table 14px/1.6, cells 10px 16px, head 500 13px oklch(0.7 0.01 260),
header labels are buttons, active column shows an accent arrow.
Name | Department | Age
Ada Lovelace | Engineering | 36
Alan Turing | Research | 41
Katherine Johnson | Operations | 101
Grace Hopper | Engineering | 85
Show Name sorted ascending.
Do not draw loading or error here; they are a separate frame.

Every code block: background oklch(0.11 0.004 260), border, radius
12, padding 16px 18px, margin 20px 0, copy button top right, long
lines scroll sideways (never wrap), reachable by keyboard.
Draw line numbers only on blocks of 5 lines or more, and draw one
alternative sample with numbers on every block.

H2 Import
import { createTable, withSorting } from 'ng-signal-table';

H2 Usage
Compose `withSorting()` into `createTable()`. Call `toggleSort()` from
a header click. Each call advances the column: ascending, descending,
unsorted. Toggling another column replaces the sort with that column
alone. Without a comparator, strings, numbers and dates compare
automatically.
const table = createTable(
data,
{ trackBy: 'id', columns },
withSorting(),
);
Set the sort from code with `setSorting()`, remove it with
`clearSorting()`:
table.setSorting([
{ columnId: 'dept', direction: 'asc' },
{ columnId: 'name', direction: 'desc' },
]);
table.clearSorting();
Each rule names a column and a direction. `table.sorting()` reads the
current rules. It is `[]` when the table is unsorted.
interface SortRule {
columnId: string;
direction: 'asc' | 'desc';
}

Note callout after this (padding 14px 16px, radius 10, border
oklch(0.3 0.005 260), fill oklch(0.19 0.005 260)):
"Note: You draw the header button and set `aria-sort`. The library
does not render markup."

H2 Schema
The `schema` option sets per-column sort rules. It is a function. It
gets `path`, a handle for each column keyed by your column ids.
withSorting({
schema: (path) => {
sortFn(path.name, (a, b) => a.localeCompare(b));
sortNulls(path.total, { order: 'last' });
sortable(path.actions, { enable: () => false });
},
});
Table (Declarator | Effect):
`sortFn(path.x, compare)` | Sets the column's comparator.
`sortable(path.x, { enable })` | Gates `toggleSort()`.
`sortNulls(path.x, { order?, emptyString? })` | Places empty values.
An unknown column id throws at construction.

H2 Server side
With `manual: true` the table keeps the sort state and does not sort
rows. Your server does. Link: "Server data guide".

H2 Recipes. "Each recipe changes one thing about the table above."
Each is: H3, one or two sentences, a demo (same window, draw it
collapsed to a small canvas after the first), code.

- Multi-column sort: "Pass `multi: true` to add each clicked column to
  the rules, in click order." `withSorting({ multi: true })`
- Server-side sorting: "`sortChanged` fires on every change. Fetch
  sorted rows and write them to your `data` signal."
- Custom comparator: "`sortFn` sets one column's comparator."
- Place empty values: "`sortNulls` puts `null` and `undefined` first
  or last, whatever the direction. The default is `'last'`."
- Disable a column (no demo): "`enable` is read each time
  `toggleSort()` runs."
- Shared rules (no demo): "`sortingSchema` is an identity helper. It
  only types the column handle."

H2 With other features
"`withSorting()` needs no other feature. It conflicts with another
feature that claims the sort stage, and with a second
`withSorting()`."

H2 API reference
H3 Config: table Name | Type | Default | Description
`manual` | boolean | false | Skips the client-side sort.
`multi` | boolean | false | Keeps sorted columns in click order.
`schema` | SortingSchemaFn | none | Per-column rules.
H3 Members: table Member | Meaning
`sorting` | Signal of the current rules. `[]` when unsorted.
`sortDirections` | Signal of a map from column id to direction.
`toggleSort(id)` | Ascending, descending, unsorted.
`setSorting(rules)` | Replaces the whole sort state.
`clearSorting()` | Removes every rule.
H3 Events: `sortChanged` | Observable that fires on every change.
H3 Types: `SortDirection = 'asc' | 'desc'`, `SortNullsOpts`,
`SortableOpts` as one code block.
H3 Errors: "A failure in one column does not crash the table. It is
reported with `console.error`." Three bullets: a throwing `accessor`
sorts the row as empty; a throwing `sortFn` falls back to input order;
a throwing `enable` counts as sortable.
API tables: rounded bordered box (radius 12), tinted head row, row
hover fill. Each symbol name is a link anchor.
At 390 keep every column: the table scrolls sideways in its own box.
Also draw one alternative with rows stacked as blocks.

H2 Accessibility
Table "The library sets | You set": nothing for sorting | `aria-sort`
on each sortable `th`; a real `button` in the header; a name for the
table; a visible sort indicator.
Table "Key | Action": Tab | moves to the next header button;
Enter or Space | advances that column's sort.

H2 Limitations (bullets)

- No sort UI ships: no header directive, sort icon or priority badge.
- No per-click modifier: `multi` is fixed when the table is created.
- No table-wide null placement: `sortNulls` is set per column.
- A `sortFn` that orders empty values is overridden by `sortNulls`.

Then 48px, a divider, previous / next cards (two halves, 16px apart,
radius 10, padding 14px 18px, border oklch(0.28 0.005 260)):
"Previous / Writing rows" and "Next / Filtering".
Footer: centred "© 2026 ng-signal-table" 13px muted.

## States to draw

- nav and contents item: rest, hover, focus, current
- buttons: rest, hover, pressed (scale 0.97), focus
- copy: idle, copied (check, success colour), failed (warning
  triangle, error colour)
- Preview and Source tabs
- page actions menu: closed, open, one item hovered, one disabled
- heading hover: a link icon appears after the heading
- page body failed to load: message and "Retry" button in the panel

## Keyboard and screen readers

- First Tab reveals a "Skip to content" link, top left.
- Landmarks: banner, "Docs navigation", main, "On this page".
- Current page has aria-current="page"; current contents entry
  aria-current="location".
- Menu: arrows move, Esc closes and returns focus to "...".
- Tabs: arrow keys move, panel is labelled by its tab.
- After a sidebar click, focus moves to the H1.
- Code blocks and wide tables are focusable and scroll with arrows.
- Touch targets at least 24x24.

## Output

- One frame file with each width side by side, and each state labelled.
- Keep data-role / data-spec / data-content annotations on regions.
- Mark every sentence you invent as MOCK.
- Do not add a light theme, new colours, new fonts, illustrations,
  a logo, or product features that are not described here.
