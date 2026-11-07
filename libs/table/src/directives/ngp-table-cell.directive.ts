import {
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  type InputSignal,
  type Signal,
} from '@angular/core';

import { NGP_TABLE_FOCUS_REGISTRY } from './focus-registry';
import { hasTree } from './has-tree';
import { NGP_TABLE_ROW, NGP_TABLE_STORE } from './table.tokens';

/**
 * Marks a `<td>` or `<div>` as a grid body cell and makes it a roving-tabindex stop.
 *
 * @remarks
 * Sets `role="gridcell"` and `aria-colindex`. Only the active cell is a Tab stop. In a group
 * header row, put it on the one full-width cell (`colspan`); that cell is the group's stop.
 * In a treegrid, the group cell carries `aria-expanded`, and → expands and ← collapses the
 * focused group (swapped under RTL), and Enter toggles it.
 *
 * @example
 * <td [ngpTableCell]="0">{{ row.name }}</td>
 */
@Directive({
  selector: 'td[ngpTableCell], div[ngpTableCell]',
  host: {
    // Note: role is set unconditionally on both tags. See `ngp-table-header-cell.directive.ts`
    // for why this is a separate directive rather than one with an `isHeader` flag.
    role: 'gridcell',
    '[attr.aria-colindex]': 'ngpTableCell() + 1',
    '[attr.tabindex]': 'tabindex()',
    '[attr.aria-expanded]': 'ariaExpanded()',
    '(keydown)': 'toggleGroupOnKeydown($event)',
  },
})
export class NgpTableCellDirective {
  /** The 0-based column position of this cell, bound as the 1-based `aria-colindex`. */
  readonly ngpTableCell: InputSignal<number> = input.required<number>();

  // Optional: a cell may sit in a plain `<tr>` without `ngpTableRow`.
  private readonly row = inject(NGP_TABLE_ROW, { optional: true });
  private readonly table = inject(NGP_TABLE_STORE);
  private readonly focusRegistry = inject(NGP_TABLE_FOCUS_REGISTRY, { optional: true });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    // Registers this cell's element for DOM focus; the cleanup also runs on destroy.
    effect((onCleanup) => {
      const rowId = this.row?.rowId();
      const columnId = this.table.ngpTable().renderColumns()[this.ngpTableCell()]?.id;
      const isGroupRow = this.row?.isGroupHeader() ?? true;
      const registry = this.focusRegistry;
      if (registry === null || rowId === undefined) return;

      // A group header row is one full-width stop, so its cell registers without a column.
      if (isGroupRow) {
        registry.register({ area: 'group', rowId }, this.element);
        onCleanup(() => registry.unregister(this.element));
        return;
      }
      if (columnId === undefined) return;

      registry.register({ rowId, columnId }, this.element);
      onCleanup(() => registry.unregister(this.element));
    });
  }

  // Note: a group cell is the focus stop, so the tree row (which ignores keys from its cells)
  // cannot do this. Same semantics as `ngpTableTreeRow` (→/← expand/collapse, Enter toggles);
  // a no-op arrow key still falls through. Space does nothing (K50).
  protected toggleGroupOnKeydown(event: Event): void {
    const row = this.row;
    if (!(event instanceof KeyboardEvent) || row === null || !row.isGroupHeader()) return;
    if (event.target !== this.element) return;
    const table = this.table.ngpTable();
    if (!this.table.isTreegrid() || !hasTree(table)) return;

    const isRtl = this.table.isRtl();
    const expandKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const collapseKey = isRtl ? 'ArrowRight' : 'ArrowLeft';
    const { id, isExpanded } = row.ngpTableRow();

    if (event.key === expandKey && isExpanded !== true) table.tree.expand([id]);
    else if (event.key === collapseKey && isExpanded === true) table.tree.collapse([id]);
    else if (event.key === 'Enter') table.tree.toggle(id);
    else return;
    event.preventDefault();
  }

  // Note: APG puts a treegrid parent's `aria-expanded` on the row or one of its cells; the
  // group cell holds focus, so it goes here and not on the row.
  protected readonly ariaExpanded: Signal<'true' | 'false' | null> = computed(
    (): 'true' | 'false' | null => {
      const row = this.row;
      if (row === null || !row.isGroupHeader()) return null;
      if (!this.table.isTreegrid() || !hasTree(this.table.ngpTable())) return null;
      return row.ngpTableRow().isExpanded === true ? 'true' : 'false';
    },
  );

  // Roving tabindex: the one cell matching `activeTarget` is the Tab stop. A group header's cell
  // matches a body target with no column.
  protected readonly tabindex: Signal<0 | -1 | null> = computed((): 0 | -1 | null => {
    const row = this.row;
    if (row === null) return null;

    const target = this.table.activeTarget();
    if (row.isGroupHeader()) {
      const isActiveGroup =
        target?.area === 'body' && target.columnId === null && target.rowId === row.rowId();
      return isActiveGroup ? 0 : -1;
    }
    const columnId = this.table.ngpTable().renderColumns()[this.ngpTableCell()]?.id;
    const isActiveCell =
      target?.area === 'body' && target.rowId === row.rowId() && target.columnId === columnId;
    return isActiveCell ? 0 : -1;
  });
}
