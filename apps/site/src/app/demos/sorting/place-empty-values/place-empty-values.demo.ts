import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgTableCellDirective,
  NgTableDirective,
  NgTableHeaderCellDirective,
  NgTableRowDirective,
  sortNulls,
  withSorting,
} from 'ng-signal-table';
import { TASKS } from './place-empty-values.mock';
import type { Task } from './place-empty-values.types';

const SORT_VIEW = {
  asc: { ariaSort: 'ascending', arrow: '▲' },
  desc: { ariaSort: 'descending', arrow: '▼' },
  none: { ariaSort: 'none', arrow: '' },
} as const;

/**
 * `sortNulls()` places empty values on one end, whatever the direction. Sort Estimate ascending
 * and descending: the rows with no estimate stay at the top both times.
 */
@Component({
  selector: 'ngpt-sorting-place-empty-values-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTableDirective,
    NgTableRowDirective,
    NgTableCellDirective,
    NgTableHeaderCellDirective,
  ],
  template: `
    <table [ngTable]="table" aria-label="Tasks">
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
            <td [ngTableCell]="1">{{ row.data?.owner }}</td>
            <td [ngTableCell]="2">{{ row.data?.estimate ?? '(none)' }}</td>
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
export class SortingPlaceEmptyValuesDemo {
  protected readonly data = signal<Task[]>(TASKS);

  protected readonly columns = createColumns(this.data, (col) => [
    col('title', { label: 'Title' }),
    col('owner', { label: 'Owner' }),
    col('estimate', { label: 'Estimate' }),
  ]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSorting({
      schema: (path) => {
        sortNulls(path.estimate, { order: 'first' });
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
