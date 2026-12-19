import type { RowId, TableStore } from '../../types';

/** The slice of the core store this helper reads. */
type SelectAllIdsInput<TRow> = Pick<
  TableStore<TRow>,
  'rows' | 'value' | 'trackBy' | 'rowRuleFields'
>;

/**
 * Ids for every currently-visible/matching row (default), or every row when `includeHidden` is
 * set. Default leaves out filtered-out rows and rows a `hidden` rule marks; `includeHidden`
 * returns both. Reads only core `TableStore` members. Pass the result straight to
 * `select()`/`deselect()`.
 */
export function selectAllIds<TRow>(
  table: SelectAllIdsInput<TRow>,
  opts?: { includeHidden?: boolean },
): RowId[] {
  if (opts?.includeHidden) {
    return table.value().map(table.trackBy);
  }
  return table
    .rows()
    .map(table.trackBy)
    .filter((id) => !table.rowRuleFields(id).hidden());
}
