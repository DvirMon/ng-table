import { computed, Directive, ElementRef, inject, type Signal } from '@angular/core';

import { hasTree } from './has-tree';
import { NGS_TABLE_ROW, NGS_TABLE_STORE } from './table.tokens';
import { applyTreeRowKey } from './tree-row-keys';

/**
 * Marks a tree row with presence-only `data-context-row` (ancestor kept for a filter match),
 * `data-expandable` (has children) and `data-expanded` (currently open).
 *
 * @remarks
 * Also sets `aria-level` (depth + 1) and, on an expandable non-group row, `aria-expanded` (a
 * group header's sits on its group cell). With the
 * row itself focused, → expands, ← collapses (swapped under RTL) and Enter toggles an expandable
 * row. Keys from a cell or widget inside the row are left alone.
 *
 * @example
 * <tr [ngsTableRow]="row" ngsTableTreeRow>…</tr>
 */
@Directive({
  selector: 'tr[ngsTableRow][ngsTableTreeRow], div[ngsTableRow][ngsTableTreeRow]',
  host: {
    // Note: `""` or absent, never "true"/"false" (ADR-0026 rule 1).
    '[attr.data-context-row]': 'isContextRow() ? "" : null',
    '[attr.data-expandable]': 'isExpandable() ? "" : null',
    '[attr.data-expanded]': 'isExpanded() ? "" : null',
    '[attr.aria-level]': 'ariaLevel()',
    '[attr.aria-expanded]': 'hasAriaExpanded() ? (isExpanded() ? "true" : "false") : null',
    '(keydown)': 'toggleOnKeydown($event)',
  },
})
export class NgsTableTreeRowDirective {
  private readonly row = inject(NGS_TABLE_ROW, { self: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly store = inject(NGS_TABLE_STORE, { optional: true });

  protected readonly ariaLevel: Signal<number> = computed(
    (): number => this.row.ngsTableRow().depth + 1,
  );

  protected readonly isContextRow: Signal<boolean> = computed(
    (): boolean => this.row.ngsTableRow().isContextRow === true,
  );

  protected readonly isExpandable: Signal<boolean> = computed(
    (): boolean => this.row.ngsTableRow().hasChildren === true,
  );

  // Note: a group header's `aria-expanded` sits on its focusable group cell (`ngsTableCell`).
  protected readonly hasAriaExpanded: Signal<boolean> = computed(
    (): boolean => this.isExpandable() && !this.row.isGroupHeader(),
  );

  protected readonly isExpanded: Signal<boolean> = computed(
    (): boolean => this.row.ngsTableRow().isExpanded === true,
  );

  protected toggleOnKeydown(event: Event): void {
    if (!(event instanceof KeyboardEvent)) return;
    if (event.target !== this.host) return;
    const store = this.store;
    if (store === null) return;
    const table = store.ngsTable();
    if (!hasTree(table)) return;

    const handled = applyTreeRowKey(table.tree, event.key, {
      id: this.row.ngsTableRow().id,
      isExpandable: this.isExpandable(),
      isExpanded: this.isExpanded(),
      isRtl: store.isRtl(),
    });
    if (handled) event.preventDefault();
  }
}
