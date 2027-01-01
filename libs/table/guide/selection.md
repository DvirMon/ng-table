---
id: selection
title: Selection
summary: Single or multi row selection kept as a set of row ids.
keywords: [select, checkbox, select all, indeterminate, multi select, single select]
symbols: [withSelection, selectAllIds]
example: examples/selection.example.ts
---

# Selection

`withSelection()` stores selected row ids. You draw the checkboxes.

Example: [selection.example.ts](examples/selection.example.ts)

## Config

| Field                     | Default | Meaning                         |
| ------------------------- | ------- | ------------------------------- |
| `enableRowSelection`      | `true`  | boolean or `(row) => boolean`.  |
| `enableMultiRowSelection` | `true`  | `false` gives single selection. |
| `initialSelection`        | `[]`    | Ids selected at start.          |

## Members added

| Member                              | Meaning                                  |
| ----------------------------------- | ---------------------------------------- |
| `selectedRows()`                    | `ReadonlySet` of row ids.                |
| `selectionChanged`                  | RxJS Observable of `{ added, removed }`. |
| `toggle(id)`                        | Flip one row.                            |
| `select(ids)`                       | Add rows.                                |
| `deselect(ids)`, `clearSelection()` | Remove rows.                             |
| `selectionStateOf(ids)`             | `'none'`, `'some'` or `'all'`.           |
| `isSelectable(id)`                  | Result of `enableRowSelection`.          |

Write methods accept `{ emitEvent: false }`, for restoring saved state.

## Companion

`selectAllIds(table)` returns ids of the filtered rows. Pass
`{ includeHidden: true }` for all data rows. Filter the result with
`isSelectable` before `selectionStateOf`, or a locked row keeps the header
at `'some'`.

`isSelectable(id)` knows only the filtered rows and returns true for any other
id. With `includeHidden`, apply your own rule to `table.value()` instead, or a
locked row hidden by a filter gets selected.

## Limits

- Filtering does not deselect hidden rows. Removing a row from data does.
- One `select()` call with two or more rows that forbid multi selection
  throws.
- Group rows are not selectable. For a group checkbox use
  `table.rowsOf(group).map(table.trackBy)`.
