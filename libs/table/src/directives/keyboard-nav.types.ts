import type { RowId } from '../api/types';

/** The row and column ids of the body, in render order, that arrow-key navigation walks. */
export type NavOrder = {
  readonly rowIds: readonly RowId[];
  readonly columnIds: readonly string[];
  /** The ids in `rowIds` that are group header rows; each is one full-width stop. */
  readonly groupRowIds?: ReadonlySet<RowId>;
  /**
   * The ids in `rowIds` a row rule marks hidden. They stay in the order so the treegrid parent
   * lookup keeps working, but no key lands on one; the current row may be one and can still leave.
   */
  readonly hiddenRowIds?: ReadonlySet<RowId>;
};

/** A body cell addressed by its row id and column id. */
export type BodyCell = { readonly rowId: RowId; readonly columnId: string };

/** The subset of a keyboard event that navigation reads, so it can be tested without the DOM. */
export type NavKey = {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey?: boolean;
  readonly altKey?: boolean;
  readonly shiftKey?: boolean;
};

/** A column header cell addressed by its column id. */
export type HeaderCell = { readonly area: 'header'; readonly columnId: string };

/** A body cell tagged with its grid area. */
export type GridBodyCell = { readonly area: 'body' } & BodyCell;

/** A whole body row as a focus target, used only under `treegrid`. */
export type RowTarget = { readonly area: 'body'; readonly rowId: RowId; readonly columnId: null };

/** Whether `target` addresses a whole body row rather than a cell. */
export function isRowTarget(
  target: { readonly area?: string; readonly columnId?: string | null } | null | undefined,
): target is RowTarget {
  return target?.area === 'body' && target.columnId === null;
}

/** The single full-width cell of a group header row, addressed by its row id. */
export type GroupCell = { readonly area: 'group'; readonly rowId: RowId };

/**
 * Anything the focus registry can hold: a body cell, a header cell, a group header cell or a
 * treegrid row.
 */
export type RegistryCell = BodyCell | HeaderCell | GroupCell | RowTarget;

/** Any cell grid navigation can address: a header cell, a body cell or a group header cell. */
export type GridCell = HeaderCell | GridBodyCell | GroupCell;

/**
 * Inputs grid navigation needs beyond the key press: text direction and rows per page.
 * `rememberedColumnId` is the last real column, restored when leaving a group header.
 */
export type GridNavOptions = {
  readonly isRtl: boolean;
  readonly pageSize: number;
  readonly rememberedColumnId?: string;
};

/** Any target treegrid navigation can address: a header cell, a body cell or a whole row. */
export type TreegridTarget = GridCell | RowTarget;

/** `NavOrder` plus each row's depth, at the same index as `rowIds`, for parent-row lookups. */
export type TreegridNavOrder = NavOrder & { readonly rowDepths: readonly number[] };
