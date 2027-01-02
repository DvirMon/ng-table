import { Component, computed, signal } from '@angular/core';
import {
  createTable,
  expandable,
  hidden,
  metadata,
  NgsTableDirective,
  NgsTablePanelDirective,
  NgsTablePanelToggleDirective,
  NgsTableRowDirective,
  selectable,
  withExpansion,
  withRowSchema,
  withSelection,
} from '../../../index';
import type { RowId } from '../../../index';
import { selectAllIds } from '../../../api/features/with-selection/utils';
import { PRIORITY } from '../fixtures/keys';
import { TICKET_ROWS_MOCK } from '../fixtures/mock';
import { ticketConfig } from '../fixtures/schema';

/**
 * Row schema, all rules on one table
 *
 * `withRowSchema` declares `hidden` and a custom `PRIORITY` key (written as `data-priority`);
 * `withSelection` adds `selectable`; `withExpansion` adds `expandable`.
 */
@Component({
  selector: 'ngs-row-schema-demo-story-host',
  templateUrl: './row-schema-demo-story-host.component.html',
  styleUrls: ['../../styles/story-host.css', '../row-schema-story.css'],
  imports: [
    NgsTableDirective,
    NgsTableRowDirective,
    NgsTablePanelToggleDirective,
    NgsTablePanelDirective,
  ],
})
export class RowSchemaDemoStoryHostComponent {
  private readonly data = signal(TICKET_ROWS_MOCK);

  /** Rows hidden by the "Hide selected" button, on top of the archived rule. */
  private readonly manuallyHidden = signal<ReadonlySet<RowId>>(new Set());

  protected readonly revealHidden = signal(false);

  protected readonly table = createTable(
    this.data,
    ticketConfig,
    withRowSchema((p) => {
      hidden(p, {
        when: ({ value }) => value().status === 'archived' || this.manuallyHidden().has(value().id),
      });
      metadata(p, PRIORITY, ({ value }) => value().priority);
    }),
    withSelection({
      schema: (p) => {
        selectable(p, { when: ({ value }) => !value().locked });
      },
    }),
    withExpansion({
      schema: (p) => {
        expandable(p, { when: ({ value }) => !value().sealed });
      },
    }),
  );

  protected readonly selectedCount = computed(() => this.table.selectedRows().size);

  /** Selected rows that are now hidden: still selected, just not on screen. */
  protected readonly selectedHiddenCount = computed(
    () => [...this.table.selectedRows()].filter((id) => this.table.rowStateOf(id).hidden()).length,
  );

  /** Ids a select-all would write: `selectAllIds` leaves out hidden rows, the `isSelectable`
   * filter leaves out locked ones. */
  private readonly selectAllTargets = computed(() =>
    selectAllIds(this.table).filter((id) => this.table.isSelectable(id)),
  );

  protected readonly allSelected = computed(
    () => this.table.selectionStateOf(this.selectAllTargets()) === 'all',
  );

  protected toggleAll(): void {
    if (this.allSelected()) {
      this.table.clearSelection();
      return;
    }
    this.table.select(this.selectAllTargets());
  }

  protected toggleRow(id: RowId): void {
    if (!this.table.isSelectable(id)) {
      return;
    }
    this.table.toggle(id);
  }

  /** Hides every selected row. The selection is left alone on purpose. */
  protected hideSelected(): void {
    const selected = this.table.selectedRows();
    this.manuallyHidden.update((ids) => new Set([...ids, ...selected]));
  }

  protected showAllManuallyHidden(): void {
    this.manuallyHidden.set(new Set());
  }

  protected setReveal(event: Event): void {
    this.revealHidden.set((event.target as HTMLInputElement).checked);
  }
}
