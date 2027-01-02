---
id: grouping
title: Grouping
summary: Group rows by column values, with headers and aggregates.
keywords: [group, group by, aggregate, totals, subtotal, collapse group]
symbols:
  [
    withGrouping,
    withTree,
    grouping,
    groupKey,
    groupOrder,
    aggregate,
    groupingAsync,
    setGroupLevels,
    addGroupLevel,
    removeGroupLevel,
    reorderGroupLevels,
  ]
example: examples/grouping.example.ts
---

# Grouping

`withGrouping()` adds group header rows (`row.kind === 'group'`). To collapse
groups, also add `withTree()` with no `parentId`.

Example: [grouping.example.ts](examples/grouping.example.ts)

## Config

| Field     | Meaning                                                              |
| --------- | -------------------------------------------------------------------- |
| `initial` | Levels, outermost first: column ids or `{ columnId, label }`.        |
| `when`    | `(cluster, ctx) => boolean`. `false` renders that group's rows flat. |
| `schema`  | Per-column rules, below.                                             |

## Schema rules

- `aggregate(path.x, (rows) => value)`. Appears on every group header as
  `row.aggregates['x']`, and in `row.cells['x']`.
- `groupKey(path.x, (value) => primitive)`. Buckets values.
- `groupOrder(path.x, (a, b) => number)`. Sorts sibling groups.
- `grouping(path.x, { enable?, when? })`. Needs at least one of the two.
- `groupingAsync(path.x, { params, factory, onSuccess, onError, when? })`.
  Decides from an Angular `Resource`.

## Members added

| Member                                    | Meaning                               |
| ----------------------------------------- | ------------------------------------- |
| `grouping()` / `grouping.update(updater)` | Applied level ids, and writes.        |
| `groupingLevels()`                        | Applied levels as column definitions. |
| `isGroupedBy(columnId)`                   | Boolean.                              |
| `groupIds()`                              | Every group header id.                |
| `rowsOf(groupRow)`                        | Data rows under a header.             |

Updaters: `setGroupLevels`, `addGroupLevel(id, index?)`,
`removeGroupLevel(id)`, `reorderGroupLevels(from, to)`.

## Template

A group row has `data: null`. Render one cell with `[ngsTableCell]="0"` and a
`colspan`. Its label is `row.groupKey?.label` (the column label) and its
value `row.groupKey?.value`.

## Limits

- With `withTree()`, groups start closed. Open with
  `table.tree.expand(table.groupIds())`.
- Without `withTree()`, groups are always open.
- Data rows still contain the grouped column. Hide it yourself if needed.
- Rows marked by a `hidden` row rule stay in their group and in aggregates.
  Group rows skip row rules.
