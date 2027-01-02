import { Component, computed, signal, viewChild } from '@angular/core';
import {
  createTable,
  expandable,
  hidden,
  NgsTableDirective,
  NgsTablePanelDirective,
  NgsTablePanelToggleDirective,
  NgsTableRowDirective,
  withExpansion,
  withRowSchema,
} from '../../../index';
import type { RowId } from '../../../index';
import { TICKET_ROWS_MOCK } from '../fixtures/mock';
import { ticketConfig } from '../fixtures/schema';

/**
 * The library's own readers of the `hidden` row rule
 *
 * `row-schema-demo` shows `hidden` from the consumer's side. This story shows the two readers
 * inside the library that the demo only asserts in prose: `expand()` called with no ids skips
 * hidden rows, and `aria-rowcount` leaves them out while paging and `totalRowCount()` keep
 * counting them (D6, D9).
 */
@Component({
  selector: 'ngs-hidden-rows-story-host',
  templateUrl: './hidden-rows-story-host.component.html',
  styleUrls: ['../../styles/story-host.css', '../row-schema-story.css'],
  imports: [
    NgsTableDirective,
    NgsTableRowDirective,
    NgsTablePanelToggleDirective,
    NgsTablePanelDirective,
  ],
})
export class HiddenRowsStoryHostComponent {
  private readonly data = signal(TICKET_ROWS_MOCK);

  /** Rows hidden by the toolbar, on top of the archived rule — so the counts move on one click. */
  private readonly manuallyHidden = signal<ReadonlySet<RowId>>(new Set());

  protected readonly revealHidden = signal(false);

  protected readonly table = createTable(
    this.data,
    ticketConfig,
    withRowSchema((p) => {
      hidden(p, {
        when: ({ value }) => value().status === 'archived' || this.manuallyHidden().has(value().id),
      });
    }),
    withExpansion({
      schema: (p) => {
        expandable(p, { when: ({ value }) => !value().sealed });
      },
    }),
  );

  /**
   * The directive instance, read for its own `aria-rowcount` value. Mirroring the formula here
   * would prove nothing — this is the number actually written to the DOM.
   */
  private readonly tableDirective = viewChild.required(NgsTableDirective);

  protected readonly ariaRowCount = computed(() => this.tableDirective().ariaRowCount());

  /** What `aria-rowcount` is measured against: this one keeps counting hidden rows (D6). */
  protected readonly totalRowCount = computed(() => this.table.totalRowCount());

  protected readonly hiddenCount = computed(
    () => this.table.renderRows().filter((row) => row.hidden()).length,
  );

  protected readonly openCount = computed(() => this.table.expansion().size);

  /** Named so the readout can say *which* rows `expand()` left closed, not just how many. */
  protected readonly closedRowNames = computed(() => {
    const open = this.table.expansion();
    return this.table
      .renderRows()
      .filter((row) => !open.has(row.id))
      .map((row) => row.data?.name)
      .filter((name): name is string => name !== undefined);
  });

  /** No ids: the feature itself decides the set, skipping hidden rows and sealed ones. */
  protected expandAll(): void {
    this.table.expansion.expand();
  }

  protected collapseAll(): void {
    this.table.expansion.collapse();
  }

  protected hideOpenRow(): void {
    const firstOpen = [...this.table.expansion()][0];
    if (firstOpen === undefined) {
      return;
    }
    this.manuallyHidden.update((ids) => new Set([...ids, firstOpen]));
  }

  protected showAllManuallyHidden(): void {
    this.manuallyHidden.set(new Set());
  }

  protected setReveal(event: Event): void {
    this.revealHidden.set((event.target as HTMLInputElement).checked);
  }
}
