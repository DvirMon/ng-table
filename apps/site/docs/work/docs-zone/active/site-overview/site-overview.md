# Docs site: the general view

Scope: how the whole site fits together, before any one feature page.
Sources: `Content Model.md`, `Routing and Page State.md`, `Page Structure Overview.md`,
`pages/*.md` (handoff specs), design project "NG Signal Table Primitive" (Doc Article v3).
Status: proposal. Items marked **Decide** need your answer.

## 1. Zones and routes

| Zone      | Route                | Page type                       | Shell                                     |
| --------- | -------------------- | ------------------------------- | ----------------------------------------- |
| Marketing | `/`                  | Home                            | Band navbar, no sidebar, no TOC           |
| Docs      | `/overview`          | Section Landing                 | Docs shell (v3)                           |
| Docs      | `/<section>/<entry>` | Doc Article (default)           | Docs shell (v3)                           |
| Docs      | any entry marked so  | API Reference, Examples Gallery | Docs shell (v3)                           |
| Any       | anything unmatched   | Not Found                       | Docs navbar, full sidebar, nothing active |

Route resolution, in order, first match wins:

1. `/` is Home.
2. Exact match on an entry's `slug` (hidden entries included) is that entry's page type.
3. Anything else is Not Found.

No prefix matching, no redirects, no section routes. A section label is a heading, not a link.

**Conflict to fix.** `Content Model.md` dropped the `/docs` prefix on 2026-08-25. `Routing and
Page State.md` still says every docs slug starts with `/docs`, and its zone test depends on
that. Its own source note says it must be updated first. With no prefix, the zone test becomes
a lookup against the tree's slug list. Today's router (`app.routes.ts`) already uses
`overview` and `:section/:entry`, so the code follows the Content Model.

## 2. Page shell (all docs pages)

```
Top navbar (docs variant, sticky)  [logo] [search ⌘K] [GitHub]
Sidebar panel | Content panel                    | TOC panel
  nav tree    |   eyebrow, H1, lede, body        |   On this page
              |   pagination (prev / next)       |   H2/H3 + scroll-spy
Page footer
```

v3 (decided): the three panels float, 18px radius, 12px gutters. Below 1024px the sidebar
becomes a drawer behind a hamburger and the TOC disappears.

Every region reads one **page state**, resolved once per route:
`archetype`, `entry`, `section`, `eyebrow`, `h1`, `prev`, `next`, `headings`, `title`.

| Surface    | Docs page                                                     | Home        | Not Found              |
| ---------- | ------------------------------------------------------------- | ----------- | ---------------------- |
| Sidebar    | Full tree, one item active                                    | Absent      | Full tree, none active |
| TOC        | Headings of this page; absent if fewer than 2 H2s             | Absent      | Absent                 |
| Pagination | Prev/next, either side omitted at the ends                    | Absent      | Absent                 |
| Eyebrow    | `entry.eyebrow ?? section.label`; absent on the Overview page | Per section | Absent                 |

On a route change: reset scroll, move focus to the H1, update the title first. A hash jumps
(no smooth scroll on load), offset 72px for the sticky navbar. A hash with no match is ignored.
Title is `{label} · {section} · NG Signal Table`.

## 3. Page types (what each is for)

| Type             | Use                                                          | Built in design    | Built in site    |
| ---------------- | ------------------------------------------------------------ | ------------------ | ---------------- |
| Home             | Marketing landing                                            | yes (v1-v3)        | yes              |
| Section Landing  | `/overview`: lede + link list, no TOC                        | yes                | no (placeholder) |
| Doc Article      | The default: eyebrow, H1, lede, H2s, callouts, code, preview | yes (orig, v2, v3) | no (placeholder) |
| API Reference    | One H2 per API surface, tables                               | yes                | no (not planned) |
| Examples Gallery | One H2 per example, each a preview window                    | yes                | no (not planned) |
| Not Found        | 404                                                          | yes                | no               |

**Decided (2026-11-27).** Option (a): per-feature API and examples stay H2s on the feature
page. The API Reference and Examples Gallery page types stay designed but unused in the nav
tree for now.

## 4. Menu (proposed)

```
Overview                          /overview
Getting Started                   introduction, installation, first-table, custom-feature
Features                          sorting, filtering, grouping, selection, expansion,
                                  tree, row-editing, ...
Columns                           column-metadata, data-derived, ownership-model, ...
Guides                            accessibility, styling-tokens, virtual-scroll
```

Replaces the layer-based seed ("State Layer" / "UI Layer"). **Decided (2026-11-27).** The nav
uses feature-based sections (Getting Started, Features, Columns, Guides).
Page counts: about 4 + 8 to 12 features + 7 columns + 3 guides = 22 to 26 entries.

## 5. What exists and what is missing

| Piece                                                     | State                   |
| --------------------------------------------------------- | ----------------------- |
| Tokens, 16 DS components, Home                            | Built                   |
| Navbar (docs variant)                                     | Built, unused           |
| `sidebar-navigation`, `toc-column`                        | Built, fed by mock data |
| `doc-placeholder` page                                    | Built, to be replaced   |
| Nav tree source, page-state resolver                      | Not built               |
| Markdown loader and renderer                              | Not built               |
| Page shell (v3 panels), Content Column, Pagination wiring | Not built               |
| Section Landing, Doc Article, Not Found pages             | Not built               |
| Search index (real)                                       | Stub                    |
| Syntax highlighting (Shiki)                               | Not built               |
| Content for every page                                    | Not written             |

## 6. Suggested order for the general view

1. Fix the routing spec (no `/docs` prefix).
2. Settle the nav tree (section 4) and page types (section 3), then write the tree file.
3. Build the shell with placeholder text: v3 panels, resolver, sidebar, TOC, pagination, Not Found.
4. Fill Overview (Section Landing) and one Doc Article with real content.
5. Then go feature by feature.
