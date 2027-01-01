---
id: index
title: Guide index
summary: One line per page of the ng-signal-table guide.
keywords: [index, contents, table of contents, overview]
symbols: []
example: null
---

# ng-signal-table guide

Headless table state for Angular. You write the markup. The library holds
rows, columns and feature state as signals, and adds grid accessibility
through directives.

| Page                                     | Answers                                                                   |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| [getting-started.md](getting-started.md) | How do I install it and render a first table? What is on every table?     |
| [agent-setup.md](agent-setup.md)         | How do I point a coding agent at these docs?                              |
| [sorting.md](sorting.md)                 | How do I sort by clicking a header, client or server side?                |
| [filtering.md](filtering.md)             | How do I declare filters and bind them to inputs?                         |
| [selection.md](selection.md)             | How do I select rows and build a "select all" checkbox?                   |
| [detail-panel.md](detail-panel.md)       | How do I open a detail panel under a row?                                 |
| [tree.md](tree.md)                       | How do I show nested rows?                                                |
| [grouping.md](grouping.md)               | How do I group rows and show totals?                                      |
| [row-edit.md](row-edit.md)               | How do I edit a row with Save and Cancel?                                 |
| [optimistic.md](optimistic.md)           | How do I update the UI first and roll back on failure?                    |
| [column-schema.md](column-schema.md)     | How do I hide, reorder and annotate columns?                              |
| [row-schema.md](row-schema.md)           | How do I hide or mark rows?                                               |
| [computed-state.md](computed-state.md)   | How do I add derived values to the table?                                 |
| [custom-feature.md](custom-feature.md)   | How do I write my own feature?                                            |
| [mistakes.md](mistakes.md)               | What goes wrong, what conflicts, and how does it map from TanStack Table? |

Examples are complete components in [examples/](examples/).

Not provided: pagination (see [custom-feature.md](custom-feature.md) for a
basic one), virtual scrolling, column pinning, column resizing, drag and drop.
