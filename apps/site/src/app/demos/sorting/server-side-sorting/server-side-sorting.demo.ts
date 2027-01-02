import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  createColumns,
  createTable,
  NgTableCellDirective,
  NgTableDirective,
  NgTableHeaderCellDirective,
  NgTableRowDirective,
  withSorting,
} from 'ng-signal-table';
import { UNSORTED_PEOPLE, fetchSortedPeople } from './server-side-sorting.mock';
import type { Person } from './server-side-sorting.types';

const SORT_VIEW = {
  asc: { ariaSort: 'ascending', arrow: '▲' },
  desc: { ariaSort: 'descending', arrow: '▼' },
  none: { ariaSort: 'none', arrow: '' },
} as const;

/**
 * `withSorting({ manual: true })` updates the sort state but never sorts the rows. Each change
 * fires `sortChanged`; the demo asks a fake server for rows in that order and writes the answer
 * to `data`.
 */
@Component({
  selector: 'ngpt-sorting-server-side-sorting-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTableDirective,
    NgTableRowDirective,
    NgTableCellDirective,
    NgTableHeaderCellDirective,
  ],
  template: `
    <table [ngTable]="table" aria-label="People" [attr.aria-busy]="isLoading()">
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
            <td [ngTableCell]="0">{{ row.data?.name }}</td>
            <td [ngTableCell]="1">{{ row.data?.dept }}</td>
            <td [ngTableCell]="2">{{ row.data?.age }}</td>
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
    table[aria-busy='true'] tbody {
      opacity: 0.5;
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
export class SortingServerSideSortingDemo {
  protected readonly data = signal<Person[]>(UNSORTED_PEOPLE);
  protected readonly isLoading = signal(false);

  protected readonly columns = createColumns(this.data, (col) => [
    col('name', { label: 'Name' }),
    col('dept', { label: 'Department' }),
    col('age', { label: 'Age' }),
  ]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSorting({ manual: true }),
  );

  protected readonly headers = computed(() => {
    const directions = this.table.sortDirections();
    return this.table.renderColumns().map(({ id, label }) => ({
      id,
      label,
      ...SORT_VIEW[directions.get(id) ?? 'none'],
    }));
  });

  constructor() {
    this.table.sortChanged.pipe(takeUntilDestroyed()).subscribe((rules) => {
      this.isLoading.set(true);
      void fetchSortedPeople(rules).then((rows) => {
        this.data.set(rows);
        this.isLoading.set(false);
      });
    });
  }
}
