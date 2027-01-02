---
id: selection
title: Selection
summary: Single or multi row selection kept as a set of row ids.
keywords: [select, checkbox, select all, indeterminate, multi select, single select]
symbols: [withSelection, selectable, selectAllIds]
example: examples/selection.example.ts
---

# Selection

`withSelection()` stores selected row ids. You draw the checkboxes.

Example: [selection.example.ts](examples/selection.example.ts)

## Config

| Field                     | Default | Meaning                         |
| ------------------------- | ------- | ------------------------------- |
| `schema`                  | none    | Row rules: `selectable`, below. |
| `enableMultiRowSelection` | `true`  | `false` gives single selection. |
| `initialSelection`        | `[]`    | Ids selected at start.          |

## Which rows can be selected

```ts
withSelection({
  schema: (p) => {
    selectable(p, { when: ({ value }) => !value().locked });
  },
});
```

- No rule: every row can be selected.
- Several rules: all must be true.
- The rules stop `toggle`, `select` and `initialSelection` from adding a row.
  `deselect` and `clearSelection` are not limited.
- A row that stops passing stays selected.

## Members added

| Member                              | Meaning                                  |
| ----------------------------------- | ---------------------------------------- |
| `selectedRows()`                    | `ReadonlySet` of row ids.                |
| `selectionChanged`                  | RxJS Observable of `{ added, removed }`. |
| `toggle(id)`                        | Flip one row.                            |
| `select(ids)`                       | Add rows.                                |
| `deselect(ids)`, `clearSelection()` | Remove rows.                             |
| `selectionStateOf(ids)`             | `'none'`, `'some'` or `'all'`.           |
| `isSelectable(id)`                  | Result of the `selectable` rules.        |

Write methods accept `{ emitEvent: false }`, for restoring saved state.

## Companion

`selectAllIds(table)` returns ids of the filtered rows, without rows a
`hidden` rule marks. Pass `{ includeHidden: true }` for all data rows. Filter the result with
`isSelectable` before `selectionStateOf`, or a locked row keeps the header
at `'some'`.

`isSelectable(id)` works for every data row, filtered out or not. It returns
true for an id that is not in the data.

## Limits

- Filtering and `hidden` rules do not deselect rows. Removing a row from data
  does. `select(ids)` still adds a hidden row.
- One `select()` call with two or more rows that forbid multi selection
  throws.
- Group rows are not selectable. For a group checkbox use
  `table.rowsOf(group).map(table.trackBy)`.
