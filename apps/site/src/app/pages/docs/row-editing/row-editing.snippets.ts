export const IMPORT = `import {
  createTable,
  withOptimistic,
  withRowEdit,
  beginEdit,
  captureEdit,
  releaseEdit,
  revertEdit,
} from 'ng-signal-table';`;

export const LIVE_FORM = `readonly data = signal<Person[]>(people);
readonly table = createTable(this.data, { trackBy: 'id', columns });
readonly rows = form(this.data, (path) =>
  applyEach(path, (row) => {
    debounce(row.name, 'blur'); // text: commits when the user leaves the cell
    debounce(row.dept, 0); // select: commits immediately
  }),
);`;

export const BIND_INPUT = `@if (row.sourceIndex !== undefined) {
<td><input [formField]="rows[row.sourceIndex].name" /></td>
}`;

export const LIVE_ROLLBACK = `const table = createTable(
  data,
  {
    trackBy: 'id',
    columns,
  },
  withOptimistic(),
);

onFocus(id: number) {
  table.editing.update(captureEdit(id));
}

onBlur(id: number, partial: Partial<Person>) {
  table.value.update(patchRow(id, partial));
  this.save(id, partial).then(
    () => table.editing.update(releaseEdit(id)), // confirmed: drop the restore point
    () => table.editing.update(revertEdit(id)), // rejected: put the row back
  );
}`;

export const GATED = `const table = createTable(
  data,
  {
    trackBy: 'id',
    columns,
  },
  withRowEdit(),
);

table.editing.update(beginEdit(id)); // open the row; a restore point is captured
// the user types; debounce commits to \`data\` on blur
table.editing.update(revertEdit(id)); // Cancel: restored, closed`;

export const BLANK_ROW = `table.editing.update(
  beginEdit(newId, {
    insert: { id: newId, ...blank },
    at: 0,
  }),
);

table.editing.update(revertEdit(newId)); // Cancel, keep the row, blanked out
table.editing.update(discardEdit(newId)); // Cancel, remove the row`;

export const SAVE_PESSIMISTIC = `try {
  await this.service.save(row);
  table.editing.update(endEdit(id));
  table.editing.update(releaseEdit(id));
} catch {
  table.editing.update(revertEdit(id));
}`;

export const SAVE_OPTIMISTIC = `table.editing.update(endEdit(id)); // the row closes and becomes pending
try {
  await this.service.save(row);
  table.editing.update(releaseEdit(id)); // confirmed: drop the rollback
} catch {
  table.editing.update(revertEdit(id)); // rejected: roll back
}`;

export const DELETE_ROLLBACK = `table.editing.update(removeEdit(id));
this.service.delete(id).subscribe({
  next: () => table.editing.update(releaseEdit(id)),
  error: () => table.editing.update(revertEdit(id)),
});`;

export const SERVER_PUSH = `table.editing.update(captureEdit(id)); // re-read data() as the new restore point
table.editing.update(captureEdit(id, row)); // or set one explicitly, e.g. the server's response`;

export const CONFIG = `interface WithRowEditConfig {
  /** Default \`false\`: opening a second row closes whatever was open. */
  multiple?: boolean | (() => boolean);
}`;

export const TYPES = `interface RowRestorePoint<TRow> {
  readonly row: TRow;
  readonly at: number; // index in \`data\` when captured
  readonly op: PendingOp; // 'create' | 'update' | 'delete'
}

interface EditingState<TRow> {
  readonly snapshots: SnapshotMap<TRow>; // restore points
  readonly open: ReadonlySet<RowId>; // rows showing inputs
  readonly unconfirmed: ReadonlySet<RowId>; // client ids the server never acknowledged
}`;
