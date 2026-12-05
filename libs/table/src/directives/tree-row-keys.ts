import type { TreeMembers } from '../api/features/with-tree/types';
import type { RowId } from '../api/types';

/** What a focused tree row or group cell knows when a key reaches it. */
export interface TreeRowKeyState {
  readonly id: RowId;
  readonly isExpandable: boolean;
  readonly isExpanded: boolean;
  readonly isRtl: boolean;
}

/**
 * Expands, collapses or toggles a tree row for →, ← (swapped under RTL) and Enter.
 *
 * @remarks
 * Returns `true` when the key changed the tree, so the caller calls `preventDefault()`. A key
 * that cannot apply (already open, not expandable) returns `false` and falls through.
 */
export function applyTreeRowKey(
  tree: TreeMembers['tree'],
  key: string,
  state: TreeRowKeyState,
): boolean {
  const { id, isExpandable, isExpanded, isRtl } = state;
  if (!isExpandable) return false;

  const expandKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
  const collapseKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
  if (key === expandKey && !isExpanded) tree.expand([id]);
  else if (key === collapseKey && isExpanded) tree.collapse([id]);
  else if (key === 'Enter') tree.toggle(id);
  else return false;
  return true;
}
