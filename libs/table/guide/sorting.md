---
id: sorting
title: Sorting
summary: Three-state sorting with your own header buttons and aria-sort.
keywords: [sort, order, header click, ascending, descending, multi sort, server sort, aria-sort]
symbols: [withSorting, sortable, sortNulls, sortFn, sortingSchema]
example: examples/sorting.example.ts
---

# Sorting

`withSorting()` cycles a column through ascending, descending, unsorted.
You draw the header button and set `aria-sort`.

Example: [sorting.example.ts](examples/sorting.example.ts)

## Config

| Field    | Default | Meaning                                      |
| -------- | ------- | -------------------------------------------- |
| `multi`  | `false` | Keep several sort rules, in click order.     |
| `manual` | `false` | Do not sort locally. Use for server sorting. |
| `schema` | none    | Per-column rules, below.                     |

## Schema rules

- `sortNulls(path.x, { order: 'first' | 'last', emptyString: 'is-empty' })`.
  Empty values stay on that end in both directions. Default `'last'`.
- `sortFn(path.x, (a, b, ctx) => number)`. Compares whole rows.
- `sortable(path.x, { enable: () => boolean })`. Blocks `toggleSort`.
- `sortingSchema<Row>((col) => ...)` makes a reusable rule set for columns.

Without `sortFn`, dates and numbers compare by value. Everything else
compares as strings.

## Members added

| Member                 | Meaning                                              |
| ---------------------- | ---------------------------------------------------- |
| `sorting()`            | `{ columnId, direction }[]`, highest priority first. |
| `sortDirections()`     | Map of column id to `'asc'` or `'desc'`.             |
| `sortChanged`          | RxJS Observable of the rules.                        |
| `toggleSort(columnId)` | Next state for one column.                           |
| `setSorting(rules)`    | Replace all rules.                                   |
| `clearSorting()`       | No sorting.                                          |

## Server sorting

```ts
withSorting({ manual: true });
// in the constructor
this.table.sortChanged.pipe(takeUntilDestroyed()).subscribe((rules) => this.load(rules));
```

## Limits

- To start sorted, call `table.setSorting(...)` in the constructor.
- `setSorting` ignores `sortable`. Only `toggleSort` checks it.
