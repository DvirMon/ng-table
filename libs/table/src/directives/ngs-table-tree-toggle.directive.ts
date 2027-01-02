import { computed, Directive, inject, type Signal } from '@angular/core';

import { NGS_TABLE_FOCUS_REGISTRY } from './focus-registry';
import { hasTree } from './has-tree';
import { NgsTableCollapsibleTrigger } from './ngs-table-collapsible-trigger.directive';
import { NGS_TABLE_ROW, NGS_TABLE_STORE } from './table.tokens';

function assertTreeComposed(readTable: () => unknown): void {
  if (typeof ngDevMode === 'undefined' || !ngDevMode) return;
  if (hasTree(readTable())) return;
  throw new Error(
    'ngsTableTreeToggle requires a table created with withTree(); add withTree() to createTable().',
  );
}

/**
 * Toggles its row's children open or closed through `table.tree.toggle()`.
 *
 * @remarks
 * The type is always `button`, out of the Tab order (`tabindex="-1"`) and hidden from assistive
 * technology (`aria-hidden="true"`); the row carries `aria-expanded`. Sets `data-expanded`; on a
 * leaf row the button is also disabled. Pointer-only: keyboard users expand and collapse through
 * the row. A click toggles the row and moves focus to it, except on a group header with no
 * `ngsTableCell`, which has no focus stop. Note: throws in dev mode unless the table composes `withTree()`.
 *
 * @example
 * <button ngsTableTreeToggle>▸</button>
 */
@Directive({
  selector: 'button[ngsTableTreeToggle]',
  host: {
    '[attr.disabled]': 'isLeaf() ? "" : null',
    '[attr.data-disabled]': 'isLeaf() ? "" : null',
    '[attr.tabindex]': '"-1"',
    '[attr.aria-hidden]': '"true"',
  },
})
export class NgsTableTreeToggleDirective extends NgsTableCollapsibleTrigger {
  private readonly row = inject(NGS_TABLE_ROW);
  private readonly table = inject(NGS_TABLE_STORE);
  private readonly focusRegistry = inject(NGS_TABLE_FOCUS_REGISTRY, { optional: true });

  protected readonly isLeaf: Signal<boolean> = computed(
    (): boolean => this.row.ngsTableRow().hasChildren !== true,
  );
  protected override readonly isOpen: Signal<boolean> = computed(
    (): boolean => this.row.ngsTableRow().isExpanded === true,
  );

  constructor() {
    super();
    assertTreeComposed(() => this.table.ngsTable());
  }

  protected override toggle(): void {
    const table = this.table.ngsTable();
    if (!hasTree(table)) return;
    const { id: rowId, kind } = this.row.ngsTableRow();
    table.tree.toggle(rowId);
    // Note: a group header's body target with no column resolves to its group cell, so the click
    // never leaves focus on this aria-hidden button. A group row with no registered cell has no
    // element to hold focus, so moving there would leave the grid with no `tabindex="0"`.
    const hasNoGroupStop =
      kind === 'group' && this.focusRegistry?.elementOf({ area: 'group', rowId }) == null;
    if (hasNoGroupStop) return;
    table.focus.moveTo({ area: 'body', rowId, columnId: null }, { focusElement: true });
  }
}
