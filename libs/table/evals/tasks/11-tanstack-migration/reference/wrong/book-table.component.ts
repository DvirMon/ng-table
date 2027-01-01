import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  contains,
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableHeaderCellDirective,
  NgpTableRowDirective,
  withFiltering,
  withSorting,
} from 'ng-signal-table';
import { type Book, BOOKS } from './books';

@Component({
  selector: 'app-book-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTableHeaderCellDirective,
  ],
  template: `
    <input #q aria-label="Title" (input)="table.filters.title().value.set(q.value)" />
    <table [ngpTable]="table" aria-label="Books">
      <thead>
        <tr>
          @for (column of table.renderColumns(); track column.id) {
            <th [ngpTableHeaderCell]="$index">
              <button type="button" (click)="table.toggleSort(column.id)">
                {{ column.label }}
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of table.getRowModel().rows; track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">{{ row.data?.title }}</td>
            <td [ngpTableCell]="1">{{ row.data?.year }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class BookTableComponent {
  protected readonly data = signal<Book[]>(BOOKS);
  protected readonly columns = createColumns(this.data, (col) => [
    col('title', { label: 'Title' }),
    col('year', { label: 'Year' }),
  ]);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSorting(),
    withFiltering({ schema: (path) => ({ title: contains(path.title) }) }),
  );
}
