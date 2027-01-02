import { computed, Directive, effect, ElementRef, inject, type Signal } from '@angular/core';

import { PANEL_EXPANDABLE } from '../api/features/expansion/rules';
import { hasExpansion } from './expansion.guard';
import { NgsTableCollapsibleTrigger } from './ngs-table-collapsible-trigger.directive';
import { NGS_TABLE_PANEL_REGISTRY } from './panel-registry';
import { NGS_TABLE_ROW, NGS_TABLE_STORE } from './table.tokens';

function assertExpansionComposed(readTable: () => unknown): void {
  if (typeof ngDevMode === 'undefined' || !ngDevMode) return;
  if (hasExpansion(readTable())) return;
  throw new Error(
    'ngsTablePanelToggle requires a table created with withExpansion(); add withExpansion() to createTable().',
  );
}

/**
 * Opens and closes its row's detail panel through `table.expansion.toggle()`.
 *
 * @remarks
 * The type is always `button`. Sets `aria-expanded` and `data-expanded` from the table's
 * expansion state, so the button follows a row opened by any other path. On a row the
 * `expandable` rule rejects it is `disabled`, writes `data-expandable="false"` and does nothing
 * on click. Note: throws in dev mode unless the table composes `withExpansion()`.
 *
 * @example
 * <button ngsTablePanelToggle
 *   [attr.aria-label]="'Details of ' + row.id">▸</button>
 */
@Directive({
  selector: 'button[ngsTablePanelToggle]',
  host: {
    '[attr.aria-expanded]': 'isOpen() ? "true" : "false"',
    '[attr.aria-controls]': 'controlsId()',
    '[attr.disabled]': 'canExpand() ? null : ""',
    '[attr.data-expandable]': 'canExpand() ? null : "false"',
  },
})
export class NgsTablePanelToggleDirective extends NgsTableCollapsibleTrigger {
  private readonly row = inject(NGS_TABLE_ROW);
  private readonly table = inject(NGS_TABLE_STORE);
  private readonly registry = inject(NGS_TABLE_PANEL_REGISTRY);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly controlsId: Signal<string | null> = computed((): string | null =>
    this.registry.panelId(this.row.ngsTableRow().id)(),
  );

  protected readonly canExpand: Signal<boolean> = computed((): boolean => {
    const table = this.table.ngsTable();
    const id = this.row.ngsTableRow().id;
    return !hasExpansion(table) || table.rowStateOf(id).meta(PANEL_EXPANDABLE)() !== false;
  });

  protected override readonly isOpen: Signal<boolean> = computed((): boolean => {
    const table = this.table.ngsTable();
    return hasExpansion(table) && table.expansion().has(this.row.ngsTableRow().id);
  });

  constructor() {
    super();
    assertExpansionComposed(() => this.table.ngsTable());
    this.registerWithPanelRegistry();
  }

  // Note: keyed by host, so a reused view swapping rows never deletes another toggle's entry.
  private registerWithPanelRegistry(): void {
    const host = this.host.nativeElement;
    effect((onCleanup): void => {
      const id = this.row.ngsTableRow().id;
      this.registry.registerToggle(id, host);
      onCleanup(() => this.registry.unregisterToggle(id, host));
    });
  }

  protected override toggle(): void {
    const table = this.table.ngsTable();
    if (hasExpansion(table) && this.canExpand()) table.expansion.toggle(this.row.ngsTableRow().id);
  }
}
