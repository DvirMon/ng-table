import type { RowRuleContext, RowRuleEntry } from '../engine/row-rules/types';
import type { RowMetaKey } from '../engine/row-rules/types';
import { PATH_RECORDER, type PathRecorder } from './path-proxy';

// See docs/adr/0027 (amendment) and docs/adr/0031; decisions D5 and D19.

/** @internal Brand that keeps a row handle apart from a column handle (P2). */
export const ROW_PATH: unique symbol = Symbol('ROW_PATH');

/**
 * The whole row, as a path. Handed only to a feature's `schema` callback (D19); it has no child
 * field paths (D5), so a hand-made object cannot stand in for it.
 */
export interface RowPath<TRow> {
  /** @internal */
  readonly [ROW_PATH]: true;
  /** @internal */
  readonly [PATH_RECORDER]: PathRecorder<TRow, RowRuleEntry<TRow>>;
}

/** A feature's `schema` callback: declares row rules by calling `hidden`/`metadata` on `path`. */
export type RowSchemaFn<TRow> = (path: RowPath<TRow>) => void;

/** True when `path` is a row handle, so an overloaded `hidden`/`metadata` can pick its branch. */
export function isRowPath<TRow>(path: object): path is RowPath<TRow> {
  return ROW_PATH in path;
}

/**
 * Runs a row schema fn once, synchronously, and returns the rules it recorded.
 */
export function runRowSchemaFn<TRow>(fn: RowSchemaFn<TRow>): readonly RowRuleEntry<TRow>[] {
  throw new Error('not implemented');
}

/** Records a `hidden` rule on the row path. */
export function recordRowHidden<TRow>(
  path: RowPath<TRow>,
  opts: { when: (ctx: RowRuleContext<TRow>) => boolean },
): void {
  throw new Error('not implemented');
}

/** Records a metadata rule on the row path. */
export function recordRowMetadata<TRow, T>(
  path: RowPath<TRow>,
  key: RowMetaKey<T>,
  logic: T | ((ctx: RowRuleContext<TRow>) => T),
): void {
  throw new Error('not implemented');
}
