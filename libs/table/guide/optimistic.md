---
id: optimistic
title: Optimistic updates
summary: Change rows at once, then confirm or roll back.
keywords: [optimistic, rollback, undo, server save, delete, pending, retry]
symbols:
  [
    withOptimistic,
    patchEdit,
    removeEdit,
    captureEdit,
    releaseEdit,
    revertEdit,
    discardEdit,
    swapRowId,
  ]
example: examples/optimistic.example.ts
---

# Optimistic updates

`withOptimistic()` keeps a restore point per row. Write first, then release
it on success or revert it on failure. No edit mode. For Save and Cancel
buttons use [row-edit.md](row-edit.md).

Example: [optimistic.example.ts](examples/optimistic.example.ts)

## Members added

| Member                    | Meaning                                                       |
| ------------------------- | ------------------------------------------------------------- |
| `editing.update(updater)` | Applies the updaters below. `editing()` is always empty here. |
| `pending()`               | Ids with a restore point.                                     |
| `pendingOps()`            | Id to `'create'`, `'update'` or `'delete'`.                   |
| `unconfirmed()`           | New ids the server has not accepted.                          |

## Updaters

| Updater                               | Effect                                                               |
| ------------------------------------- | -------------------------------------------------------------------- |
| `patchEdit(id, partial, { capture })` | Capture and patch. `capture`: `'if-absent'` (default) or `'always'`. |
| `removeEdit(id)`                      | Capture and delete.                                                  |
| `captureEdit(id, row?)`               | Capture only. Overwrites.                                            |
| `releaseEdit(id)`                     | Success: drop the restore point.                                     |
| `revertEdit(id, row?)`                | Failure: restore the row, re-insert if deleted.                      |
| `discardEdit(id)`                     | Drop the restore point and the row.                                  |
| `swapRowId(from, to)`                 | Move state from a temporary id to a server id.                       |

## Creating rows

`beginEdit` opens rows and belongs to row editing. With only
`withOptimistic()`, insert with `table.value.update(insertRow(row))` and
remove it yourself if the server rejects it.

## Limits

- One restore point per row. Disable controls while a row is pending.
- Moving rows is not covered by rollback.
