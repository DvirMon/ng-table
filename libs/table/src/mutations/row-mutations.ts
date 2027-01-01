import { resolveIndex } from '../engine/rows';
import type { RowId, RowUpdater } from '../api/types';

// `at` is `Array.prototype.splice(at, 0, row)` semantics. Never throws — an out-of-range or
// stale `at` clamps instead of crashing.
function clampSpliceIndex(at: number | undefined, length: number): number {
  if (at === undefined) return length;
  const resolved = at < 0 ? length + at : at;
  return Math.min(Math.max(resolved, 0), length);
}

/**
 * Inserts one or more rows at `at` (`Array.prototype.splice(at, 0, ...rows)` semantics); the
 * array form inserts every row as one contiguous block, in array order, in a single write.
 *
 * @remarks
 * Note: assumes `TRow` is never itself an array type — a table row is always a record in this
 * library's usage, so `Array.isArray` is a safe discriminant in practice.
 *
 * @example
 * ```ts
 * table.value.update(insertRow({ id: 'r9', name: 'Ada' }, { at: 0 }));
 * ```
 */
export function insertRow<TRow>(row: NoInfer<TRow>, opts?: { at?: number }): RowUpdater<TRow>;
export function insertRow<TRow>(rows: NoInfer<TRow>[], opts?: { at?: number }): RowUpdater<TRow>;
export function insertRow<TRow>(
  rowOrRows: NoInfer<TRow> | NoInfer<TRow>[],
  opts?: { at?: number },
): RowUpdater<TRow> {
  return (rows) => {
    const next = rows.slice();
    const toInsert = Array.isArray(rowOrRows) ? rowOrRows : [rowOrRows];
    next.splice(clampSpliceIndex(opts?.at, next.length), 0, ...toInsert);
    return next;
  };
}

/**
 * Removes rows by id; the array form cascade-deletes a whole subtree in one write.
 *
 * @remarks
 * Ids absent from the rows are skipped — unlike the single-id form there's no "not found"
 * no-op, since a partial match is expected (a descendant already removed elsewhere).
 *
 * @example
 * removeRow(['r1', ...table.tree.descendantsOf('r1')])
 */
export function removeRow<TRow>(id: RowId): RowUpdater<TRow>;
export function removeRow<TRow>(ids: RowId[]): RowUpdater<TRow>;
export function removeRow<TRow>(idOrIds: RowId | RowId[]): RowUpdater<TRow> {
  if (Array.isArray(idOrIds)) {
    const removing = new Set(idOrIds);
    return (rows, { trackBy }) => rows.filter((row) => !removing.has(trackBy(row)));
  }
  const id = idOrIds;
  return (rows, { trackBy, indexById }) => {
    const at = resolveIndex(rows, id, { trackBy, indexById });
    if (at === -1) return rows;
    const next = rows.slice();
    next.splice(at, 1);
    return next;
  };
}

/**
 * Shallow-merges `partial` into the row with `id`. An unknown id is a no-op.
 *
 * @example
 * ```ts
 * table.value.update(patchRow<Person>('r1', { name: 'Ada' }));
 * ```
 */
export function patchRow<TRow>(id: RowId, partial: Partial<TRow>): RowUpdater<TRow> {
  return (rows, { trackBy, indexById }) => {
    const at = resolveIndex(rows, id, { trackBy, indexById });
    if (at === -1) return rows;
    const next = rows.slice();
    next[at] = { ...next[at], ...partial };
    return next;
  };
}
