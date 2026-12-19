import type { RowRuleContext } from '../../../engine/row-rules/types';
import type { RowPath } from '../../../schema/row-schema';

/** Marks a row selectable only while `when` is true. */
export function selectable<TRow>(
  _path: RowPath<TRow>,
  _opts: { when: (ctx: RowRuleContext<TRow>) => boolean },
): void {
  throw new Error('not implemented: selectable');
}
