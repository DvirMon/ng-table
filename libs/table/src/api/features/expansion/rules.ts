import { and, createRowMetaKey } from '../../../engine/row-rules/keys';
import type { RowMetaKey, RowRuleContext, RowRuleEntry } from '../../../engine/row-rules/types';
import {
  collectRowRules,
  recordRowMetadata,
  type RowPath,
  type RowSchemaFn,
} from '../../../schema/row-schema';

// See docs/adr/0032-can-expand-is-a-row-rule.md; decisions D12, D13, P9.

/** What `expandable()` records. Never registered: each feature re-keys it to its own key, so
 *  a panel rule never limits the tree, and the reverse (one key per feature, P9). */
const EXPANDABLE_DECLARATION: RowMetaKey<boolean> = createRowMetaKey<boolean>(and());

/** The panel's can-expand state, read as `row.meta(PANEL_EXPANDABLE)()`. Unwritten: `undefined`. */
export const PANEL_EXPANDABLE: RowMetaKey<boolean> = createRowMetaKey<boolean>(and());

/** The tree's can-expand state. Unwritten: `undefined`, and the tree structure decides. */
export const TREE_EXPANDABLE: RowMetaKey<boolean> = createRowMetaKey<boolean>(and());

/**
 * Declares which rows can expand, inside `withExpansion({ schema })` or `withTree({ schema })`.
 *
 * @remarks
 * Several rules must all allow (AND). In `withTree`, a declared rule replaces the structural
 * "has children" check, so a lazy row can show a toggle before its children load. A throwing
 * `when` reports once and reads as if no rule were declared.
 *
 * @example
 * withExpansion({ schema: (p) => expandable(p, { when: ({ value }) => value().hasDetail }) })
 */
export function expandable<TRow>(
  path: RowPath<TRow>,
  options: { when: (ctx: RowRuleContext<TRow>) => boolean },
): void {
  recordRowMetadata(path, EXPANDABLE_DECLARATION, options.when);
}

/**
 * The rules a feature's `schema` records, with every `expandable` rule moved to the feature's
 * own key. Other rules pass through.
 */
export function collectExpandableRules<TRow>(
  schema: RowSchemaFn<TRow> | undefined,
  ownKey: RowMetaKey<boolean>,
): readonly RowRuleEntry<TRow>[] | undefined {
  return collectRowRules(schema)?.map((entry) =>
    entry.key === EXPANDABLE_DECLARATION ? { ...entry, key: ownKey } : entry,
  );
}
