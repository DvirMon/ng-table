import type { ResourceRef, Signal } from '@angular/core';
import { HIDDEN } from '../engine/columns';
import type { RowRuleContext } from '../engine/row-rules/types';
import { isRowPath, recordRowHidden, type RowPath } from '../schema/row-schema';
import { metadata, metadataAsync } from './metadata';
import type { ColumnHandle, ColumnRuleContext } from './types';

// Design: docs/2-columns/reference/column-metadata.md
/**
 * Reactive show/hide rule. A static hidden flag never goes through the schema
 * — set `hidden` directly on the `columns` array literal instead.
 *
 * Convenience wrapper over `metadata()` writing to the internal `HIDDEN` key
 * (`engine/columns.ts`). Multiple `hidden()` calls on the same column OR-combine
 * (`HIDDEN` is exempted from `metadata()`'s single-writer rule).
 *
 * Also takes a row path inside `withRowSchema()`, where it hides the rows `when` matches.
 * A column handle never passes as a row path, nor the reverse.
 */
export function hidden<TRow, K extends string>(
  path: ColumnHandle<TRow, K>,
  hidden: { when: (ctx: ColumnRuleContext<TRow>) => boolean },
): void;
export function hidden<TRow>(
  path: RowPath<TRow>,
  hidden: { when: (ctx: RowRuleContext<TRow>) => boolean },
): void;
export function hidden(
  path: ColumnHandle<any, string> | RowPath<any>,
  hidden: { when: (ctx: any) => boolean },
): void {
  if (isRowPath(path)) {
    recordRowHidden(path, hidden);
    return;
  }
  metadata(path, HIDDEN, hidden.when);
}

/**
 * Async show/hide rule. On loader error, `onError` decides the resulting `hidden` —
 * required, since silently holding the last-resolved value on an unhandled error can leave a
 * permission-governed column shown when it should be hidden.
 */
export interface HiddenAsyncOpts<TRow, TParams, TResult> {
  params: (ctx: ColumnRuleContext<TRow>) => TParams | undefined;
  factory: (params: Signal<TParams | undefined>) => ResourceRef<TResult | undefined>;
  onSuccess: (result: TResult) => boolean;
  onError: (error: unknown) => boolean;
}

/**
 * Convenience wrapper over `metadataAsync()` writing to `HIDDEN` — the resource-backed
 * counterpart to `hidden()` above.
 */
export function hiddenAsync<TRow, K extends string, TParams, TResult>(
  path: ColumnHandle<TRow, K>,
  opts: HiddenAsyncOpts<TRow, TParams, TResult>,
): void {
  metadataAsync(path, HIDDEN, opts);
}
