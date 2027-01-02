# Page forms

Shared shell:

```
>=1280                         1100-1279           <=1099
+---------- navbar 56 ------+  +--- navbar ----+   +- navbar -+
|side | content      | toc  |  |side | content |   | content  |
|264  | cap 760      | 232  |  |264  |         |   | + drawer |
+-----+--------------+------+  +-----+---------+   +----------+
```

Spacing: eyebrow, 12, H1, 12, lede, 32, first block. H2 32/8, H3 24/8,
paragraphs 16, code 20 above and below, end 48, divider, prev/next.
Contents list only with 2 or more H2s.
Common: skip link, heading anchors, current item kept in view, focus to
H1 after navigation.
Phone: drawer, no contents list, code and tables scroll in their own
box, 8px grid padding + 24/12 panel padding.

## Feature page

Blocks: header, hero demo, Import, Usage, Schema (optional), Server
side (optional), Recipes, With other features (optional), API
(Config, Members, Events, Types, Errors), Styling (optional),
Accessibility (You set + keys), Limitations, prev/next.
Omit empty optional blocks.
Interactions: Preview/Source, file tabs, copy, anchors, row hover.
Mobile: toolbar keeps tabs and copy; demo first screen.

## Home

Blocks: navbar, hero, feature grid, MCP setup, footer. Sections cap 1080. Interactions: navbar solid on scroll, tool tabs, two copies.
Mobile: one column, stacked buttons, no page sideways scroll.

## Getting started

Blocks: header, requirements, package tabs + command, numbered steps,
live table, next links. Sizes: shared, 24 between steps.
Interactions: stored tab, copy. Mobile: three short tabs fit.

## Guide / concept

Blocks: header, one H2 per idea (prose, code), table, callout, optional
demo, related links, prev/next. Mobile: tables and code scroll.

## Overview

Blocks: header, link list per section, next card. No card grid.

## Not found

Shell with nothing current; centred 404, H1, one line, button, search
hint. No contents list.

## Not drawn

API reference page and examples gallery: parked. Their content lives in
feature pages. Draw only if reopened.
