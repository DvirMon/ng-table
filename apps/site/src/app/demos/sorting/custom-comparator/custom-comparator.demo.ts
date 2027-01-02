import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgTableCellDirective,
  NgTableDirective,
  NgTableHeaderCellDirective,
  NgTableRowDirective,
  sortFn,
  withSorting,
} from 'ng-signal-table';
import { PRIORITY_RANK, TICKETS } from './custom-comparator.mock';
import type { Ticket } from './custom-comparator.types';

const SORT_VIEW = {
  asc: { ariaSort: 'ascending', arrow: '▲' },
  desc: { ariaSort: 'descending', arrow: '▼' },
  none: { ariaSort: 'none', arrow: '' },
} as const;

/**
 * `sortFn()` replaces the automatic comparison for one column. Priority sorts by its rank, not
 * alphabetically: Low, Medium, High, Urgent. Without it, "High" would sort before "Low".
 */
@Component({
  selector: 'ngpt-sorting-custom-comparator-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTableDirective,
    NgTableRowDirective,
    NgTableCellDirective,
    NgTableHeaderCellDirective,
  ],
  template: `
    <table [ngTable]="table" aria-label="Tickets">
      <thead>
        <tr>
          @for (header of headers(); track header.id) {
            <th [ngTableHeaderCell]="$index" [attr.aria-sort]="header.ariaSort">
              <button type="button" (click)="table.toggleSort(header.id)">
                {{ header.label }}
                <span aria-hidden="true">{{ header.arrow }}</span>
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngTableRow]="row">
            <td [ngTableCell]="0">{{ row.data?.title }}</td>
            <td [ngTableCell]="1">{{ row.data?.priority }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    table {
      border-collapse: collapse;
      width: 100%;
      background: #1f2937;
      color: #e5e7eb;
      font-family: system-ui, sans-serif;
    }
    th,
    td {
      border: 1px solid #374151;
      padding: 0.75rem 1rem;
      text-align: start;
      font-size: 0.9rem;
    }
    button {
      font: inherit;
      font-weight: 600;
      color: inherit;
      background: none;
      border: 0;
      padding: 0;
      cursor: pointer;
    }
  `,
})
export class SortingCustomComparatorDemo {
  protected readonly data = signal<Ticket[]>(TICKETS);

  protected readonly columns = createColumns(this.data, (col) => [
    col('title', { label: 'Title' }),
    col('priority', { label: 'Priority' }),
  ]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSorting({
      schema: (path) => {
        sortFn(path.priority, (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
      },
    }),
  );

  protected readonly headers = computed(() => {
    const directions = this.table.sortDirections();
    return this.table.renderColumns().map(({ id, label }) => ({
      id,
      label,
      ...SORT_VIEW[directions.get(id) ?? 'none'],
    }));
  });
}
