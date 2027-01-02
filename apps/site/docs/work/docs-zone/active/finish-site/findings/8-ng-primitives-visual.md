# 8. ng-primitives visual study

Read 2027-01-02 on https://angularprimitives.com (the `homepage` field of
`npm view ng-primitives`). Headless Chrome through Playwright, computed styles and
bounding boxes, screenshots read by eye. Screenshots are in
[`ng-primitives-shots/`](ng-primitives-shots/) and are git-ignored.

File names: `<page>-<width>-<light|dark>-<top|full>.jpg`, and `i-NN-*.jpg` for
interactions. Earlier research is not repeated: page order and API source format are
in `docs/discovery/ng-primitives-docs-template.md`, comparison rules in
[`6-reference-sites.md`](6-reference-sites.md), our frames in
[`5-designs.md`](5-designs.md).

## 1. Summary

- The frame is simple: 65px glass navbar, 1440px container, sidebar, one text column
  (max 800px), table of contents (TOC). No panels, no boxes around regions.
- Layout steps: 3 columns at 1440, 2 at 1024 (no TOC), 1 at 768 and 390 (drawer).
- One type scale for every width. Only the landing hero shrinks on mobile.
- The page rhythm is what to adopt: eyebrow, H1, one-line lede, demo, then H2 blocks
  at 32px apart with 8px under each heading.
- It has light and dark, follows the system setting, and stores the choice.
- Do not copy: Netlify's default page as the 404, a TOC and sidebar that never scroll
  to the active item, 4900px uncollapsed source view, page-wide sideways scroll at 1024.

Pages captured (12): landing, introduction, get-started, styling, switch, select,
date-picker, form-field, focus-trap, hover, table (a note page), a missing URL.
4 widths x 2 themes x top and full = 192 page shots, plus 40 interaction shots.
Their nav has 4 groups: Getting Started (6), Primitives (45), Interactions (5),
Utilities (4).

**No such page type on ng-primitives:** standalone API reference, examples gallery,
section landing, a designed not-found page. The usage page was not opened.

## 2. Shared frame

"Theirs" is measured at 1440 unless noted. "Ours" is from `src/styles/tokens/`,
`src/app/layout/` and component CSS; "v3" is `Sorting v3` (as read in
`5-designs.md` section 3). Verdicts: **keep** ours, **adopt** theirs, **differ**
(a third value or a deliberate gap).

### Layout

| Value                | Theirs                                    | Ours (code / v3)                      | Verdict                     | Reason                                                    |
| -------------------- | ----------------------------------------- | ------------------------------------- | --------------------------- | --------------------------------------------------------- |
| Navbar height        | 65 (64 + 1px), fixed, all widths          | 56, sticky / 56                       | keep                        | 9px more for the table                                    |
| Navbar surface       | page colour at 70%, blur 24, 1px line 6%  | solid deep, 1px line / glass, no line | keep v3                     | Same idea, already framed                                 |
| Navbar side padding  | 32                                        | 24                                    | keep                        | Fits the 56 bar                                           |
| Container            | max 1440, 32 each side                    | 1440, 32 / 1560, 12                   | adopt v3 1560               | Tables need width                                         |
| Top gap under navbar | 31 (content starts at y=96)               | 16 / 12                               | keep v3                     | Panels carry their own padding                            |
| Sidebar              | 272 (224 item + 48 gap); 240 at 1024      | 270 / 264                             | keep v3                     | Near equal                                                |
| TOC                  | 256, sticky, 48 gap                       | 220 / 232                             | keep v3                     | Long labels truncate on both                              |
| Column gap           | 48                                        | 20 / 12                               | differ                      | Our panels have borders, so less gap is enough; keep v3   |
| Content column       | 800 (720 at 1024, 704 at 768, 326 at 390) | cap 760 / 720                         | keep 760                    | Shorter lines than theirs                                 |
| Text width           | full column, about 100 characters         | same rule                             | differ                      | Cap prose near 70ch; let demos and tables use the column  |
| Region framing       | none, white space only                    | 3 bordered panels, radius 18          | differ on purpose           | v3 identity, not a lookalike                              |
| Side padding at 390  | 32                                        | 16 grid + 24 panel = 40               | differ                      | 16 total on mobile, no panel border; tables need the room |
| Sidebar appears      | gone at 768, there at 1024                | below 1024 hidden / 1099              | adopt v3 1099               | One breakpoint in design and code                         |
| TOC appears          | gone at 1024, there at 1440               | same rule as sidebar                  | adopt a second step at 1280 | 264 + 232 squeezes a table below 1280                     |

### Type

| Role          | Theirs                                            | Ours (code / v3)                | Verdict                       | Reason                                            |
| ------------- | ------------------------------------------------- | ------------------------------- | ----------------------------- | ------------------------------------------------- |
| Font          | InterVariable; landing headings Plus Jakarta Sans | Inter; JetBrains Mono           | keep                          | One family                                        |
| Eyebrow       | 590 12/21, +0.96, uppercase, accent, 12 below     | 700 12, +0.08em / muted         | keep v3 muted                 | Accent stays for links and state                  |
| H1            | 590 30/34.5, -0.66, 10 below                      | 700 28/1.2 / 36                 | adopt 30, weight 600          | Between ours and v3; reads well                   |
| H2            | 590 20/28, 32 above, 8 below                      | 600 18, 32 above, 10 below / 22 | adopt 20/28                   | Clearer step from H3                              |
| H3            | 590 16/25, 25 above, 8 below                      | 600 15, 28 above, 8 below / 17  | adopt 16                      |                                                   |
| Lede          | 400 14/24.5, same as body                         | 14.5/1.7 / 17                   | keep ours                     | A larger lede marks the intro                     |
| Body          | 400 14/24.5 (1.75), 16 below                      | 14/1.65, 24 below / 16px        | adopt 16 below; size 15       | 24 below is loose; v3 16px is large beside tables |
| Lists         | 14/24, 4 above and below each item                | 6 between                       | keep                          |                                                   |
| Inline code   | 11.9/20.8, pad 2x6, radius 6, 6% fill             | `code-chip`                     | keep                          |                                                   |
| Code block    | 12/20 mono                                        | 13/1.6 JetBrains                | keep                          | Legibility                                        |
| Sidebar group | 590 11, +0.88, uppercase                          | 600 11, +0.05em                 | keep                          | Near equal                                        |
| Sidebar item  | 14, 32 high, pad 0x12, radius 6                   | 13, pad 9x10, radius 10         | adopt 32 high, keep radius 10 | About 25 entries fit one screen                   |
| TOC item      | 13, 32 high, H3 indented                          | 13, 32 high, 12.5 nested        | keep                          | Same already                                      |

### Blocks

| Value          | Theirs                                                         | Ours                             | Verdict                                              | Reason                         |
| -------------- | -------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------- | ------------------------------ |
| Code block box | pad 14x20, radius 12, 1px 6%, 20 above and below               | 16x18, radius 10, 28 below       | adopt radius 12                                      | One radius for code and demo   |
| Demo toolbar   | 32 high, 16 to the canvas                                      | tabs and copy, 10 gap            | adopt 12 gap                                         |                                |
| Demo canvas    | 280 min high, pad 32, radius 12, soft fill, content centred    | pad 24x20, radius 12, surface    | keep pad; add min height 280; left-align wide tables | Stops jumps while a demo loads |
| Table cell     | API rows 36 high, pad 8x8x8x12, 13px; prose tables 12px        | 10x16, 14px                      | keep ours                                            | Theirs is too small to read    |
| API table box  | rounded border, grey head row                                  | plain rows                       | adopt                                                | Easy to spot while scanning    |
| Prev/next card | 2 halves, 70 high, pad 14x16, radius 12, 16 gap, divider above | 14x18, radius 10, 16 gap         | keep                                                 | Already the same shape         |
| Footer         | centred, 2 small lines, divider                                | none on docs / centred copyright | keep v3                                              |                                |
| Callout        | not seen on any captured page                                  | 14x16, radius 10                 | keep                                                 |                                |

### Colour

| Value        | Theirs light / dark                     | Ours (dark)                          | Verdict                                                                |
| ------------ | --------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------- |
| Page bg      | `#fff` / `rgb(8 9 10)`                  | `oklch(.16)` / v3 app `.11`          | keep v3                                                                |
| Primary text | `rgb(24 24 27)` / `#fff`                | `oklch(1 0 0)`                       | keep                                                                   |
| Body text    | `lab(27)` / `lab(85)`                   | `text-tertiary oklch(.62)` for prose | differ: raise prose to `text-secondary` (.85); theirs reads far better |
| Muted text   | `rgb(113 113 122)` / `rgb(138 143 152)` | `oklch(.6)`                          | keep                                                                   |
| Accent       | `rgb(240 30 43)` / `rgb(255 70 81)`     | magenta 328                          | differ on purpose                                                      |
| Hairline     | black 6-9% / white 6-9%                 | `oklch(.26)`                         | keep                                                                   |
| Code bg      | `rgb(249 249 251)` / `rgb(13 14 16)`    | `bg-deep`                            | keep                                                                   |
| Demo bg      | `rgb(247 248 248)` / white 3%           | `bg-surface`                         | keep                                                                   |
| Theme        | light, dark, toggle, system default     | dark only                            | keep (design rule)                                                     |

## 3. Interaction catalogue

Default timing on their site: 150ms `cubic-bezier(.4,0,.2,1)`. Ours: 120/180/260ms.
Keep our tokens. "Now" states are from `4-site-and-ds.md` and source.

| Element                | Trigger         | What happens (theirs)                                                                                                                   | Timing                         | Ours now                                 | To do                                        | Shots                           |
| ---------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------- | -------------------------------------------- | ------------------------------- |
| Sidebar item           | hover           | soft fill, text to primary                                                                                                              | 150ms                          | same pattern                             | keep                                         | `i-01`, `i-02`                  |
| Sidebar item           | active          | fill, weight up, 2x14 accent bar at left                                                                                                | none                           | pill; nested accent tint                 | keep ours                                    | `styling-1440-light-full.jpg`   |
| Sidebar scroll         | page load       | own scroller (760 of 2251px); stays at top, active item can be off screen                                                               | -                              | sticky scroller, no auto-scroll          | scroll active item into view                 | `focustrap-1440-light-full.jpg` |
| Sidebar link           | click           | client-side nav, scroll to 0, title changes, focus stays on link                                                                        | -                              | scroll reset, no focus move              | move focus to H1                             | -                               |
| Heading anchor         | hover           | chain icon appears after the heading                                                                                                    | 150ms                          | markdown renderer only                   | add to hand-written pages                    | `i-03`, `i-04`                  |
| Heading anchor         | click           | URL hash set, heading lands 80px from top                                                                                               | smooth                         | offset 72                                | keep 72                                      | -                               |
| TOC                    | scroll          | one item in accent text, no fill; last item wins at the bottom                                                                          | instant                        | accent on tint                           | keep ours                                    | `i-06`                          |
| TOC long list          | scroll          | 944px list in 772px box never scrolls; active item leaves view                                                                          | -                              | no auto-scroll                           | keep active item visible                     | `i-05`                          |
| TOC link               | hover / click   | text to primary / smooth page scroll, about 700ms for 4600px                                                                            | 150ms                          | fill hover; holds clicked item           | keep ours                                    | -                               |
| Demo tabs              | Preview, Source | segmented control; source replaces canvas, box grows 328 to 4904px, page jumps                                                          | 150ms colour                   | tabs exist                               | cap source height (about 400) with Expand    | `i-07`, `i-08`                  |
| Demo itself            | click           | live; popover may overflow the canvas                                                                                                   | -                              | live                                     | keep                                         | `i-09`                          |
| Style select           | change          | CSS, Unstyled, Tailwind; stored in `localStorage`                                                                                       | -                              | none                                     | skip until 2 variants                        | `i-10`                          |
| Demo copy              | hover / click   | icon button fills; icon turns to a check; copies the whole source                                                                       | 150ms                          | check or failure icon, 1400ms, announcer | keep ours                                    | `i-11` to `i-13`                |
| StackBlitz button      | click           | not clicked; has a title tooltip                                                                                                        | -                              | none                                     | step 7 decides                               | -                               |
| Code copy              | click           | icon to check. Only 1 of 15 code blocks on Select has it                                                                                | 150ms                          | every block has one                      | keep ours                                    | `i-14`, `i-15`                  |
| Install tabs           | click           | underline tabs, block height changes (192 to 534px with extra content); choice not stored; buttons have no tab role                     | -                              | none                                     | build with `tablist` roles, store the choice | `i-27`, `i-28`                  |
| API row                | click           | row expands to name, description, type; `aria-expanded` set                                                                             | -                              | none                                     | show description without a click (section 5) | `i-16`, `i-17`                  |
| API row                | hover           | soft fill                                                                                                                               | 150ms                          | none                                     | adopt                                        | `i-16`                          |
| Search                 | Ctrl+K, button  | Algolia DocSearch: modal about 560px, dim scrim, results grouped with page and heading hits, active row solid accent, footer key legend | 150ms                          | built; results do not navigate           | wire navigation                              | `i-19` to `i-21`                |
| Search                 | no match        | empty state with a suggestion link                                                                                                      | -                              | specified                                | keep                                         | `i-22`                          |
| Search                 | Esc             | closes; focus went to `body`, not back to the trigger                                                                                   | -                              | unverified                               | return focus to trigger                      | -                               |
| Theme toggle           | click           | instant swap with 150ms colour fades; stored, survives reload                                                                           | 150ms                          | dark only                                | do not add                                   | `i-23`, `i-24`                  |
| Prev/next              | hover           | card fills, title turns accent                                                                                                          | 150ms                          | fill, accent title, arrow shift          | keep                                         | `i-18`                          |
| Keyboard focus         | Tab             | 2px accent ring; logo shows the browser default ring; no skip link                                                                      | none                           | same ring; skip link specified, absent   | build skip link                              | `i-25`, `i-26`                  |
| Menu button (768, 390) | click           | 288px drawer slides from left, scrim fades, body locked, focus to close button                                                          | 300ms `cubic-bezier(0,0,.2,1)` | button does nothing                      | build: 300px, `slow` 260ms, decelerate       | `i-29`, `i-30`                  |
| Drawer                 | Esc             | closes, focus back to menu button                                                                                                       | 300ms                          | -                                        | adopt                                        | `i-31`                          |
| Mobile search          | button          | full screen, Cancel link                                                                                                                | -                              | 390 layout specified                     | adopt full screen                            | `i-32`                          |
| API table at 390       | -               | Type and Default columns disappear; only name and caret                                                                                 | -                              | -                                        | keep all data: stack or scroll               | `i-33`, `i-34`                  |
| Landing header         | scroll          | transparent over hero to solid white                                                                                                    | 500ms                          | band navbar, 180ms                       | keep ours                                    | `i-35`, `i-36`                  |

Not present on their site: breadcrumbs, "copy page", edit-on-GitHub link, version
switch, skip link, code collapse, file tabs on the hero demo source.

## 4. Design forms per page type

### Shared docs shell

```
>=1280                                   1100-1279          <=1099
+------------ navbar 56 -------------+   +--- navbar ---+   +- navbar -+
| side  |  content (cap 760) |  TOC  |   | side|content |   | content  |
| 264   |  panel             |  232  |   | 264 |        |   | pad 16   |
|       |  prev | next       |       |   |     |        |   | drawer   |
+-------+--------------------+-------+   +-----+--------+   +----------+
```

Common block spacing: eyebrow, 12, H1, 12, lede, 32, first block; H2 32 above and
8 below; H3 24 above and 8 below; paragraphs 16 apart; code block 20 above and
below; content end, 48, divider, prev/next. TOC only with 2 or more H2s.

Common interactions: everything in section 3 for sidebar, headings, TOC, search,
prev/next, focus. Common mobile: drawer, full-screen search, no TOC.

How they present content: one column, no cards, headings carry the structure;
demo first; each code sample has one sentence before it; no callout seen.

### 4.1 Landing

Seen: full-width colour hero 700px (H1 60/75, lede 18/28, 448px wide, two pill
buttons, partner pill, logo strip, large mark at right), then feature grid 2 x 3,
install terminal, testimonials 3 + 1, footer. No demo. Sections cap at 1280.
At 768 the hero centres; at 390 H1 is 36/45 and buttons stack, and the header
links overflow (`landing-390-light-full.jpg`).

- Required, in order: claim and lede; two buttons; live table; install row with
  copy; feature cards that link; footer.
- Optional: badge pill.
- Spacing: hero pad 96 top, 48 sides, 80 bottom; sections 64 to 80 apart;
  section H2 40/50 theirs, ours `clamp(26px, 3.4vw, 36px)` (keep).
- Interactions: navbar turns solid on scroll; copy confirm; live table.
- Mobile: one column, stacked buttons, search stays in the header, no sideways
  scroll of the page; the table scrolls inside its box.

```
| navbar (over band)                  |
| H1 claim          |  decoration     |
| lede  [Start] [GitHub]              |
|        live table (max 1080)        |
| install command              [copy] |
| card | card | card                  |
| footer                              |
```

### 4.2 Getting started

Seen (`install-*`, `intro-*`): shell page, no demo, no source icon. Introduction:
3-line lede, numbered feature list, H2s, one 2-column table. Get Started: H2
Installation, underline tabs per tool, one command block, H2 Usage, prose only.
Short pages (1101px at 1440).

- Required: eyebrow, H1, lede; requirements; install command with package-manager
  tabs; numbered steps with code; final live table; next links; prev/next.
- Optional: compatibility table, versioning.
- Spacing: shared; 24 between steps.
- Interactions: tabs (stored), copy on every block.
- Mobile: tabs fit 390 for 3 short labels; code scrolls sideways.

```
EYEBROW / H1 / lede
## Install    [npm][pnpm][yarn]
              | command        copy |
## First table
 (1) text + code
 (2) text + code
              | live table          |
## Next       link . link . link
[prev]                        [next]
```

Their page has no demo or working first example. The live table is our addition.

### 4.3 Guide or concept

Seen (`styling-*`): lede of 3 paragraphs, H2 Approach, H2 Example with two CSS
samples, prev/next. No demo, no callout, no diagram.

- Required: eyebrow, H1, lede; one H2 per idea (prose, then code); related links;
  prev/next.
- Optional: table, callout, live demo where behaviour is the point.
- Spacing: shared. Keep the intro to one paragraph before the first H2.
- Interactions: copy, anchors, TOC.
- Mobile: code and tables scroll inside their own box (theirs pushes the page
  wide at 1024).

```
EYEBROW / H1 / lede
## Idea      prose
             | code         copy |
## Idea      prose + table
Related: link . link
[prev]                     [next]
```

### 4.4 Feature page with demos

Seen (`switch-*`, `select-*`, `datepicker-*`, `formfield-*`, `focustrap-*`,
`hover-*`): eyebrow (group), H1 with source icon at the right edge, lede of one or
two lines, demo starting at y=180 to 245 (above the fold at every width), then
Import, Usage, Reusable Component (tabbed files with line numbers), Schematics,
Examples (H3: sentence, demo), API Reference (H3 per directive: sentence,
Selector and Exported As list, props table, data attributes, CSS variables),
Global Configuration, Accessibility (keyboard list). Page heights: 1.8k
(utility), 4.5k (switch), 10.8k (select). Utility and interaction pages are the
same form with fewer H2s.

- Required: eyebrow, H1, lede, hero demo; Setup; Usage; API reference;
  Accessibility with a Key / Action table; prev/next.
- Optional: "Requires" line, Examples, Schema, With other features, Styling,
  Limitations. Omit empty ones.
- Spacing: lede, 16, demo toolbar 32, 12, canvas (min 280), 32, H2.
- Interactions: Preview/Source with capped height and file tabs, copy, anchors.
- Mobile: toolbar keeps tabs and copy; canvas min 240; table demos scroll inside
  the canvas; API tables keep every column's data.

```
FEATURES
Title                               <src>
One-line lede. Requires: ...
[Preview|Source]                  [copy]
| live demo, min 280                   |
## Setup      | import + with...()     |
## Usage      | template snippet       |
## Examples
### Variant   sentence + demo
## API        name table, attributes
## Accessibility   Key | Action
[prev]                          [next]
```

### 4.5 API reference (derived; decided unused for now)

No such page there; API is the H2 inside the feature page. `5-designs.md` records
the same decision for us (2026-11-27). Form for a later reopen, or for the
in-page section:

- Required: H3 per symbol; one-line description; import path; table with Name,
  Type, Default, Description all visible; separate outputs table.
- Optional: data attributes, CSS variables, long type behind an expand row.
- Regions: shared shell; tables may use the full column.
- Spacing: H3 24 above, description 8, list 8, tables 16 apart.
- Interactions: row hover, anchors per symbol, TOC lists symbols.
- Mobile: each row becomes a stacked block (name, type, default, description).

```
### symbol()
description . import from '...'
| Name | Type | Default | Description |
|------+------+---------+-------------|
```

### 4.6 Examples gallery (derived; decided unused for now)

No such page there; examples are H3s on the feature page.

- Required: shell without TOC under 3 groups; H1, lede; cards with live preview,
  name, feature tags, link to demo and code.
- Optional: filter by feature.
- Spacing: cards 24 apart, one per row (a table needs the full column), canvas as
  in 4.4.
- Interactions: card link, focus ring; no nested tabs in the card.
- Mobile: same one column; preview scrolls inside the card.

```
H1 / lede
| live preview                 |
| Name   [sorting][grouping]  >|
| live preview                 |
```

### 4.7 Not found (derived)

Theirs is the host's default page: white card, no navbar, no way back, ignores
dark mode (`notfound-1440-dark-top.jpg`). Take nothing.

- Required: shell (navbar, sidebar with nothing active), 404, H1, one line, button
  to Introduction, search hint.
- Optional: 3 popular links.
- Spacing: centred block, 12 between lines, 24 before the button.
- Interactions: search, button, drawer.
- Mobile: same, centred, drawer available.

```
| navbar                           |
| side |          404              |
|      |     Page not found        |
|      |   [ Introduction ]  Ctrl K|
```

## 5. Weaknesses to avoid

| #   | Weakness                                                                                              | Evidence                                                       |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| 1   | 404 is the host default, no site chrome                                                               | `notfound-1440-dark-top.jpg`                                   |
| 2   | Page scrolls sideways at 1024: long code lines widen the column (1042px) and the right gutter is lost | `styling-1024-light-full.jpg`, `formfield-1024-light-full.jpg` |
| 3   | TOC does not follow its own active item                                                               | `i-05-toc-bottom.jpg`                                          |
| 4   | Sidebar does not show the current page for entries far down                                           | `focustrap-1440-light-full.jpg`                                |
| 5   | Source view is uncapped: 328 to 4904px                                                                | `i-08-demo-source.jpg`                                         |
| 6   | API tables hide descriptions behind a click per row                                                   | `i-16-api-closed.jpg`, `i-17-api-open.jpg`                     |
| 7   | At 390 Type and Default columns are gone                                                              | `i-33-mobile-api.jpg`                                          |
| 8   | Select is 13k px on mobile with no TOC                                                                | `select-390-light-full.jpg`                                    |
| 9   | Long TOC and H3 labels are cut with no way to read them                                               | `table-1440-light-top.jpg`, `intro-1440-light-top.jpg`         |
| 10  | Landing header overflows at 390 (GitHub cut, 394px wide), no search                                   | `landing-390-light-top.jpg`                                    |
| 11  | Landing has no live component at all                                                                  | `landing-1440-light-full.jpg`                                  |
| 12  | Hero is a saturated full-screen band; thin white text on it                                           | `landing-1024-light-top.jpg`                                   |
| 13  | Full 800px lines, about 100 characters                                                                | `intro-1440-light-top.jpg`                                     |
| 14  | 12px table text                                                                                       | `focustrap-1440-light-full.jpg`                                |
| 15  | Copy missing on most code blocks                                                                      | `i-14-codecopy-before.jpg` (the only one)                      |
| 16  | No skip link                                                                                          | `i-26-focus-top1.jpg`                                          |

## 6. Required blocks with no component in our site

Checked against `4-site-and-ds.md` sections 1 and 2.

| Block                                      | Needed by                | State                              |
| ------------------------------------------ | ------------------------ | ---------------------------------- |
| Mobile drawer                              | all docs pages           | specified, not built               |
| Skip link                                  | all                      | specified, not built               |
| Heading anchor on hand-written pages       | all docs pages           | only the markdown renderer uses it |
| Sidebar and TOC "keep active in view"      | all docs pages           | none                               |
| API table (with stacked mobile form)       | feature, API             | none; prose CSS only               |
| Keyboard table (Key / Action)              | feature                  | none (a prose table may do)        |
| Source view: height cap, Expand, file tabs | feature, examples        | none                               |
| Install tabs with command block            | getting started, landing | home-only `install-row`, no tabs   |
| Numbered steps                             | getting started          | none                               |
| Live feature table                         | landing, getting started | demos exist, no landing demo       |
| Demo loading and error                     | feature                  | plain unstyled text                |
| "Requires" line                            | feature                  | none                               |
| Not-found inside the shell                 | not found                | page is bare                       |
| Gallery card                               | examples                 | none (only if reopened)            |

## 7. Unverified

- Exact breakpoint pixels: only 1440, 1024, 768 and 390 were rendered. `xl` for
  the TOC comes from source (`ng-primitives-docs-template.md`), not from here.
- Search modal width is estimated from a screenshot.
- Reduced motion, screen readers, touch hover, Safari and Firefox: not tested.
- StackBlitz button, sponsor and social links: not clicked.
- Callouts: none on the captured pages; other pages may have them.
- Usage, llms.txt and MCP pages, and most primitives: not opened.
- Dark shots were made by adding the `dark` class after a light load. The real
  toggle was checked once (`i-23`, `i-24`).
- Capture was one load per page and width; interactions needed a few extra loads
  of select, get-started and the landing page.
- No form was submitted; the only text typed was a docs search term.
- Our values were read from source, never rendered.

## Gaps

- Prose text is dim (`text-tertiary`) beside theirs: `prose.css` paragraphs; blocks
  the type decision (step 9).
- Type scale differs three ways (tokens, v3, this file); blocks the page template.
- TOC breakpoint at 1280 is a proposal with no frame; blocks shell build.
- No frame for mobile API tables or capped source view; blocks feature pages.
- Our not-found page has no shell (`pages/not-found/`); blocks form 4.7.
