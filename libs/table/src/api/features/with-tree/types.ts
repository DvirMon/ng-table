import type { Signal } from '@angular/core';
import type { Observable } from 'rxjs';
import type { RowSchemaFn } from '../../../schema/row-schema';
import type { RowId } from '../../types';
import type { ExpansionChange, ExpansionWriteOptions } from '../expansion/state';

export type { ExpansionChange, ExpansionWriteOptions } from '../expansion/state';

/** Write options for `expand()`: the expansion options plus `includeHidden`, which scans all of
 *  `data()` instead of the filtered view when discovering ids. Defaults to `false`. */
export type TreeWriteOptions = ExpansionWriteOptions & { includeHidden?: boolean };

export interface WithTreeConfig<TRow> {
  /** Declares row rules for the tree. `expandable(p, { when })` replaces the structural check
   *  (some other row's `parentId` resolves to this row), so a lazy row can render a toggle
   *  before its children load. No rule: the structure decides. */
  schema?: RowSchemaFn<TRow>;
  /** Seeds the open set at construction. Emits nothing on `changed`. */
  initial?: readonly RowId[];
  /**
   * Reads a flat row's declared parent id (`null`/`undefined` mean root); nests flat rows by
   * parent id and claims the `'tree'` render stage and the parent link. Omitted: collapse-only,
   * no row tree, stage left unclaimed. A throw, an `undefined` return, a self-parent, an absent
   * parent, or a cycle all degrade that row to a root (reported once per kind per evaluation).
   */
  parentId?: (row: TRow) => RowId | null | undefined;
  /** Decides whether a context row (one a filter retains) renders expanded. Default: every
   *  context row. `() => false` turns reveal off. Never writes the open set. */
  revealContextRow?: (row: TRow) => boolean;
}

/** The `tree` member: a signal of the open ids, with methods to write and query the tree. */
export interface TreeSlice {
  (): ReadonlySet<RowId>;
  /** One emission per write, carrying the whole symmetric difference. */
  readonly changed: Observable<ExpansionChange>;
  /** `'all'` when every expandable, non-hidden row is open, `'none'` when none is — including
   *  "nothing is expandable", which is what a collapse-only instance always reads. The default
   *  scan is the filtered view (`rows()`); `includeHidden` scans all of `data()`. */
  state(options?: { includeHidden?: boolean }): 'all' | 'some' | 'none';
  /** Flips one id. A revealed context row closes without changing the open set. */
  toggle(id: RowId, options?: ExpansionWriteOptions): void;
  /** Adds. Omitted `ids`: every expandable row found by the discovery walk, never a hidden row
   *  (`includeHidden` widens the scan to `data()`, not to rule-hidden rows). */
  expand(ids?: readonly RowId[], options?: TreeWriteOptions): void;
  /** Removes. Omitted `ids`: everything currently open. */
  collapse(ids?: readonly RowId[], options?: ExpansionWriteOptions): void;
  /** Atomic replace — the restore path. */
  set(ids: readonly RowId[], options?: ExpansionWriteOptions): void;
  /** The id's declared parent, resolved over all of `data()` — not the pipeline's `rows()`
   * view. `null` for a root or an id not present in `data()`. Never reports. */
  parentOf(id: RowId): RowId | null;
  /** Every descendant of `id` at any depth, depth-first in `data()` order, parent before child,
   * never including `id` itself. `[]` for a leaf or an id not present in `data()`. Never
   * reports. */
  descendantsOf(id: RowId): RowId[];
  /** Every row a contributor (such as an active filter) retains as context, including rows
   * hidden under a collapsed parent. Empty when nothing contributes. */
  readonly contextRowIds: Signal<ReadonlySet<RowId>>;
}

/** The members `withTree()` adds to the table. */
export interface TreeMembers {
  readonly tree: TreeSlice;
}
