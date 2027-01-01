---
id: row-edit
title: Row editing
summary: Open a row, edit a draft with Signal Forms, save or cancel.
keywords: [edit, inline edit, form, save, cancel, add row, draft]
symbols:
  [
    withRowEdit,
    beginEdit,
    endEdit,
    createRow,
    clearEdit,
    revertEdit,
    releaseEdit,
    discardEdit,
    NgpTableRowFieldDirective,
  ]
example: examples/row-edit.example.ts
---

# Row editing

`withRowEdit()` tracks open rows and holds a draft copy of the data. Your
form writes the draft. The data changes only when you save.

Example: [row-edit.example.ts](examples/row-edit.example.ts)

## Config

| Field      | Default | Meaning                                     |
| ---------- | ------- | ------------------------------------------- |
| `multiple` | `false` | Several open rows. Accepts `() => boolean`. |

In single mode, opening a second row closes the first and drops its draft.

## Members added

| Member                                  | Meaning                                                    |
| --------------------------------------- | ---------------------------------------------------------- |
| `draft`                                 | Writable array, same order as data. Build your form on it. |
| `editing()` / `editing.update(updater)` | Open ids, and every edit write.                            |
| `pending()`, `pendingOps()`             | Closed rows that still hold a restore point.               |
| `unconfirmed()`                         | New ids the server has not accepted.                       |

## Updaters (for `table.editing.update`)

| Updater                           | Effect                                                                                                    |
| --------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `beginEdit(id, { insert?, at? })` | Open a row. `insert` adds a new one.                                                                      |
| `createRow(id, row, { at })`      | Same as `beginEdit` with `insert`.                                                                        |
| `endEdit(id, partial?)`           | Merge `partial`, close. Row becomes pending.                                                              |
| `releaseEdit(id)`                 | Drop the restore point (save confirmed).                                                                  |
| `revertEdit(id)`                  | Put the old row back and close.                                                                           |
| `discardEdit(id)`                 | Remove the row.                                                                                           |
| `clearEdit()`                     | Close all open rows. Written changes and new rows stay; call `revertEdit` or `discardEdit` first to undo. |

## Forms

`NgpTableRowFieldDirective` comes from `ng-signal-table/forms`:

```html
<ng-container *ngpTableRowField="row; from: fields; let field">
  <input [formField]="field.name" />
</ng-container>
```

`fields` is `form(table.draft)`.

## Save and cancel

Read the edited row from the draft by `row.sourceIndex`, its place in the
data. `row.index` is the display position and can differ after a sort.

```ts
protected save(id: RowId, sourceIndex: number | undefined): void {
  if (sourceIndex === undefined || this.fields[sourceIndex]().invalid()) return;
  this.table.editing.update(endEdit(id, this.table.draft()[sourceIndex]));
  this.table.editing.update(releaseEdit(id)); // after the server confirms, if there is one
}

protected cancel(id: RowId): void {
  this.table.editing.update(revertEdit(id));
}
```

If the server rejects the save, call `revertEdit(id)` instead of
`releaseEdit(id)`.

## Limits

- A local save needs `endEdit` then `releaseEdit`, or the row stays pending.
- `revertEdit` on a newly inserted row restores the inserted value. It does
  not remove it. Use `discardEdit` to remove.
- Do not add `withOptimistic()`. Row edit already includes it.
