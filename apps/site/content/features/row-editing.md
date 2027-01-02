---
label: Row Editing
slug: /features/row-editing
archetype: Doc Article
---

Row editing is three shapes, not one feature. Pick the shape first, then add only what it needs.

| Shape                                                 | Compose            | Use it when                                      |
| ----------------------------------------------------- | ------------------ | ------------------------------------------------ |
| **Live table**: every row is always editable          | nothing            | the default; start here                          |
| **Live table with rollback**: saves can fail          | `withOptimistic()` | an async save that must be undoable              |
| **Gated table**: rows show text until Edit opens them | `withRowEdit()`    | a Cancel button, or a button-triggered edit mode |

The table never builds or owns a form. You create the form with Angular Signal Forms and keep its
full API. The table tracks two things only: which rows are open, and what to restore when a write
has to be undone.

## Import

```ts
import {
  createTable,
  withOptimistic,
  withRowEdit,
  beginEdit,
  captureEdit,
  releaseEdit,
  revertEdit,
} from 'ng-signal-table';
```

## Usage

A live table needs no editing feature. One Signal Forms array form over the same signal the table
reads:

```ts
readonly data = signal<Person[]>(people);
readonly table = createTable(this.data, { trackBy: 'id', columns });
readonly rows = form(this.data, (path) =>
  applyEach(path, (row) => {
    debounce(row.name, 'blur'); // text: commits when the user leaves the cell
    debounce(row.dept, 0); // select: commits immediately
  }),
);
```

`debounce()` is the commit boundary. Typing changes the input's `controlValue`, not `data`, so the
table does not recompute and the row cannot move under the cursor. On blur the value reaches
`data`, the table recomputes, and the row moves to its new place.

Bind each input to its row's field through `sourceIndex`:

```html
@if (row.sourceIndex !== undefined) {
<td><input [formField]="rows[row.sourceIndex].name" /></td>
}
```

:::note
Editing is tied to Signal Forms. Writing to `data` from an `(input)` handler, or using
`[(ngModel)]`, gives rows that jump while the user types. The table has no fix for that.
:::

## Recipes

### Live table

::demo row-editing/live-table

The code above is the whole recipe. Per-cell `readonly` and `disabled` come from your form schema
(`applyEach` with `disabled()` or `applyWhen`). No column option exists for it.

### Live with rollback

Compose `withOptimistic()`. The focused row is the row being edited, so nothing opens or closes:

```ts
const table = createTable(data, { trackBy: 'id', columns }, withOptimistic());

onFocus(id: number) {
  table.editing.update(captureEdit(id));
}

onBlur(id: number, partial: Partial<Person>) {
  table.value.update(patchRow(id, partial));
  this.save(id, partial).then(
    () => table.editing.update(releaseEdit(id)), // confirmed: drop the restore point
    () => table.editing.update(revertEdit(id)), // rejected: put the row back
  );
}
```

`table.pending()` holds every row with a save in flight. `table.editing()` is always empty on a
live table, because nothing is ever open.

### Gated table

Compose `withRowEdit()`. Rows render inputs only while they are open:

```ts
const table = createTable(data, { trackBy: 'id', columns }, withRowEdit());

table.editing.update(beginEdit(id)); // open the row; a restore point is captured
// the user types; debounce commits to `data` on blur
table.editing.update(revertEdit(id)); // Cancel: restored, closed
```

Opening a second row closes the first, keeping what blur already committed. Pass
`withRowEdit({ multiple: true })` to allow several open rows.

### Add a blank row

```ts
table.editing.update(beginEdit(newId, { insert: { id: newId, ...blank }, at: 0 }));

table.editing.update(revertEdit(newId)); // Cancel, keep the row, blanked out
table.editing.update(discardEdit(newId)); // Cancel, remove the row
```

### Save, pessimistic

The row stays open for the whole round trip:

```ts
try {
  await this.service.save(row);
  table.editing.update(endEdit(id));
  table.editing.update(releaseEdit(id));
} catch {
  table.editing.update(revertEdit(id));
}
```

:::warning
Pessimistic save is not supported with `multiple: true`. Bulk edit is optimistic-only.
:::

### Save, optimistic

Close the row before the server answers:

```ts
table.editing.update(endEdit(id)); // the row closes and becomes pending
try {
  await this.service.save(row);
  table.editing.update(releaseEdit(id)); // confirmed: drop the rollback
} catch {
  table.editing.update(revertEdit(id)); // rejected: roll back
}
```

### Delete with rollback

`removeEdit` captures the row and removes it in one call. `revertEdit` puts it back at its old
index:

```ts
table.editing.update(removeEdit(id));
this.service.delete(id).subscribe({
  next: () => table.editing.update(releaseEdit(id)),
  error: () => table.editing.update(revertEdit(id)),
});
```

### Server push

The table cannot tell an outside write from any other `data` change, so tell it. Re-capture the
restore point at the write site:

```ts
table.editing.update(captureEdit(id)); // re-read data() as the new restore point
table.editing.update(captureEdit(id, row)); // or set one explicitly, e.g. the server's response
```

Without a `captureEdit`, Cancel restores what `beginEdit` captured.

## API Reference

### Config

```ts
interface WithRowEditConfig {
  /** Default `false`: opening a second row closes whatever was open. */
  multiple?: boolean | (() => boolean);
}
```

`withOptimistic()` takes no config.

:::warning
Composing `withOptimistic()` and `withRowEdit()` together throws at construction, in either order.
Both provide the `editing` member, and only one feature may.
:::

### Members

| Member        | Provided by                     | Meaning                                                                    |
| ------------- | ------------------------------- | -------------------------------------------------------------------------- |
| `editing`     | `withOptimistic`, `withRowEdit` | The one view every updater writes to. Reads the set of open rows           |
| `pending`     | `withOptimistic`, `withRowEdit` | Rows holding a restore point that are not open                             |
| `pendingOps`  | `withOptimistic`, `withRowEdit` | `pending`, paired with the operation: `'create'`, `'update'` or `'delete'` |
| `unconfirmed` | `withOptimistic`, `withRowEdit` | Client ids the server never acknowledged                                   |
| `draft`       | `withRowEdit`                   | The per-row draft copy the gated commit boundary needs                     |

:::warning
`draft` may change. Its shape has no decision record yet, and an accepted ADR would move it onto
`table.editing`. Treat it as unsettled.
:::

### Updaters

Every write goes through `table.editing.update(updater)`. Updaters are free, pure functions, so
they tree-shake and can be tested without a table. Every updater is a no-op on a miss and never
throws.

`withOptimistic` updaters, available on both shapes:

| Updater                            | Effect                                                                                                         | No-op when                                |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `captureEdit(id, row?)`            | Captures a restore point, overwriting any existing one. Omit `row` to re-read `data()`                         | the row is not found                      |
| `releaseEdit(id)`                  | Drops the restore point: the server confirmed                                                                  | no restore point held                     |
| `revertEdit(id, row?)`             | Restores the snapshot; re-inserts the row at its captured index if it was removed. Closes the row either way   | no restore point held                     |
| `discardEdit(id)`                  | Drops the restore point and removes the row                                                                    | no restore point held                     |
| `removeEdit(id)`                   | Captures a restore point if none is held, removes the row and closes it. `revertEdit` undoes it                | the id is not in `data`                   |
| `patchEdit(id, partial, options?)` | Captures a restore point (`capture: 'if-absent'` by default, or `'always'`), then patches the row              | the id is not in `data`                   |
| `swapRowId(from, to)`              | Re-keys a temporary id to the server id on an optimistic create. You write the row's new id to `data` yourself | `from` holds no open row or restore point |

`withRowEdit` updaters, gated tables only:

| Updater                           | Effect                                                                                                           | No-op when                                    |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `beginEdit(id, { insert?, at? })` | Opens the row. Captures its value only if no restore point is held                                               | already open, or `insert` collides with an id |
| `createRow(id, row, { at? })`     | `beginEdit` with `insert`, under the name you look for on a create path                                          | same as `beginEdit` with `insert`             |
| `endEdit(id, partial?)`           | Patches the row with `partial` when given, then closes it and keeps its restore point. The row becomes `pending` | not open                                      |
| `clearEdit()`                     | Closes every open row and drops their restore points. Pending rows are untouched                                 | nothing open                                  |

Three rules to keep in mind:

- `beginEdit` never re-captures and `captureEdit` always does. The oldest restore point wins, so
  Cancel returns to the true pre-edit state.
- `endEdit(id)` and `releaseEdit(id)` always take an id. Neither has a bulk form.
- Save is something you compose, never a table verb. With `debounce('blur')` the value is already
  in `data` before Save runs, so Save only closes the row and releases its restore point.

:::warning
Some updater names may change. `removeEdit` and `patchEdit` may be renamed. `endEdit` may split
into `commitEdit` and `closeEdit`, and `beginEdit` may lose `{ insert }` so `createRow` becomes the
only way to add a row. Write against the names on this page, and do not adopt new names early.
:::

### Types

```ts
interface RowRestorePoint<TRow> {
  readonly row: TRow;
  readonly at: number; // index in `data` when captured
  readonly op: PendingOp; // 'create' | 'update' | 'delete'
}

interface EditingState<TRow> {
  readonly snapshots: SnapshotMap<TRow>; // restore points
  readonly open: ReadonlySet<RowId>; // rows showing inputs
  readonly unconfirmed: ReadonlySet<RowId>; // client ids the server never acknowledged
}
```

A row is never open and pending at once, and `open` is always a subset of the rows with a restore
point.

## Limitations

- **No keyboard handling ships.** No Escape to cancel and no Enter to save. Bind them yourself.
- **No form.** The table owns no form and no validation state. Your form owns dirty, touched and
  validity.
- **No row actions.** Every action is already expressible with the updaters. You write the actions
  cell.
- **No trigger detection.** There is no blur listener or dirty check in the table. You call the
  updaters.
- **No move rollback.** Rollback covers update, create and delete. It does not cover moving a row.
- **Multiple open rows and optimistic save together are unsupported.** Bulk edit is optimistic-only,
  and its full design is open.
- **Row removal shifts field state.** Signal Forms arrays are index-keyed, so removing row 3 hands
  its dirty and touched state to row 4. This is an upstream limit.
- **Expansion children have no `sourceIndex`.** A nested child row renders no input through
  `sourceIndex`.
