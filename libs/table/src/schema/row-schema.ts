import { HIDDEN } from '../engine/row-rules/keys';
import type { RowMetaKey, RowRuleContext, RowRuleEntry } from '../engine/row-rules/types';
import { PATH_RECORDER, type PathRecorder } from './path-proxy';
import { runRecordedSchema } from './run';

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
 *
 * @remarks
 * A handle kept past the call throws on its next use, like every recorder-backed handle.
 */
export function runRowSchemaFn<TRow>(fn: RowSchemaFn<TRow>): readonly RowRuleEntry<TRow>[] {
  return runRecordedSchema<TRow, RowRuleEntry<TRow>, RowPath<TRow>>(
    (recorder) => ({ [ROW_PATH]: true, [PATH_RECORDER]: recorder }),
    fn,
  );
}

/**
 * The rules a feature's optional `schema` option records, for its spec's `rowRules`. The one
 * plumbing point steps 6 and 7 use for `selectable`/`expandable`.
 */
export function collectRowRules<TRow>(
  schema: RowSchemaFn<TRow> | undefined,
): readonly RowRuleEntry<TRow>[] | undefined {
  return schema ? runRowSchemaFn(schema) : undefined;
}

/** Records a `hidden` rule on the row path. */
export function recordRowHidden<TRow>(
  path: RowPath<TRow>,
  opts: { when: (ctx: RowRuleContext<TRow>) => boolean },
): void {
  // `when` is passed as is, so a failure report names the consumer's own function (P5).
  path[PATH_RECORDER].record({ key: HIDDEN, rule: opts.when });
}

/** Records a metadata rule on the row path. A plain value is a rule that returns it. */
export function recordRowMetadata<TRow, T>(
  path: RowPath<TRow>,
  key: RowMetaKey<T>,
  logic: T | ((ctx: RowRuleContext<TRow>) => T),
): void {
  const rule = isRule<TRow, T>(logic) ? logic : () => logic;
  // `RowRuleEntry` erases `T` to `unknown`; the key and its rule are read back together.
  path[PATH_RECORDER].record({ key, rule });
}

function isRule<TRow, T>(
  logic: T | ((ctx: RowRuleContext<TRow>) => T),
): logic is (ctx: RowRuleContext<TRow>) => T {
  return typeof logic === 'function';
}
