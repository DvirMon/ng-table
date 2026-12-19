import { and, createRowMetaKey } from '../../../engine/row-rules/keys';
import type { RowMetaKey, RowRuleContext } from '../../../engine/row-rules/types';
import { PATH_RECORDER } from '../../../schema/path-proxy';
import type { RowPath } from '../../../schema/row-schema';

/**
 * The row rule key `selectable` writes. Rules AND; an unwritten key reads `undefined`, which
 * `withSelection` takes as "every row allowed".
 */
export const SELECTABLE: RowMetaKey<boolean> = createRowMetaKey<boolean>(and());

/**
 * Marks a row selectable only while `when` is true. Written inside `withSelection({ schema })`;
 * several rules must all allow the row. `deselect` and `clearSelection` stay ungated.
 *
 * @example
 * ```ts
 * withSelection({
 *   schema: (p) => {
 *     selectable(p, { when: ({ value }) => value().status !== 'locked' });
 *   },
 * })
 * ```
 */
export function selectable<TRow>(
  path: RowPath<TRow>,
  opts: { when: (ctx: RowRuleContext<TRow>) => boolean },
): void {
  // `when` is passed as is, so a failure report names the consumer's own function.
  path[PATH_RECORDER].record({ key: SELECTABLE, rule: opts.when });
}
