import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgTableCellDirective,
  NgTableDirective,
  NgTableHeaderCellDirective,
  NgTableRowDirective,
  withSorting,
} from 'ng-signal-table';
import { PEOPLE } from './multi-column-sort.mock';
import type { Person } from './multi-column-sort.types';

const SORT_VIEW = {
  asc: { ariaSort: 'ascending', arrow: '▲' },
  desc: { ariaSort: 'descending', arrow: '▼' },
  none: { ariaSort: 'none', arrow: '' },
} as const;

/**
 * `withSorting({ multi: true })` keeps every clicked column in the sort, in click order. Click
 * Department, then Name: rows sort by department, and ties sort by name. The number next to a
 * header is that column's priority.
 */
@Component({
  selector: 'ngpt-sorting-multi-column-sort-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTableDirective,
    NgTableRowDirective,
    NgTableCellDirective,
    NgTableHeaderCellDirective,
  ],
  template: `
    <table [ngTable]="table" aria-label="People">
      <thead>
        <tr>
          @for (header of headers(); track header.id) {
            <th [ngTableHeaderCell]="$index" [attr.aria-sort]="header.ariaSort">
              <button type="button" (click)="table.toggleSort(header.id)">
                {{ header.label }}
                <span aria-hidden="true">{{ header.indicator }}</span>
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
export class SortingMultiColumnSortDemo {
  protected readonly data = signal<Person[]>(PEOPLE);

  protected readonly columns = createColumns(this.data, (col) => [
    col('name', { label: 'Name' }),
    col('dept', { label: 'Department' }),
    col('age', { label: 'Age' }),
  ]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSorting({ multi: true }),
  );

  protected readonly headers = computed(() => {
    const directions = this.table.sortDirections();
    const rules = this.table.sorting();
    return this.table.renderColumns().map(({ id, label }) => {
      const { ariaSort, arrow } = SORT_VIEW[directions.get(id) ?? 'none'];
      const priority = rules.findIndex((rule) => rule.columnId === id) + 1;
      return { id, label, ariaSort, indicator: priority ? `${arrow}${priority}` : '' };
    });
  });
}
