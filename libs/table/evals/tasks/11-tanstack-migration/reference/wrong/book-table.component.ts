import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  contains,
  createColumns,
  createTable,
  NgsTableCellDirective,
  NgsTableDirective,
  NgsTableHeaderCellDirective,
  NgsTableRowDirective,
  withFiltering,
  withSorting,
} from 'ngs-table';
import { type Book, BOOKS } from './books';

@Component({
  selector: 'app-book-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgsTableDirective,
    NgsTableRowDirective,
    NgsTableCellDirective,
    NgsTableHeaderCellDirective,
  ],
  template: `
    <input #q aria-label="Title" (input)="table.filters.title().value.set(q.value)" />
    <table [ngsTable]="table" aria-label="Books">
      <thead>
        <tr>
          @for (column of table.renderColumns(); track column.id) {
            <th [ngsTableHeaderCell]="$index">
              <button type="button" (click)="table.toggleSort(column.id)">
                {{ column.label }}
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of table.getRowModel().rows; track row.id) {
          <tr [ngsTableRow]="row">
            <td [ngsTableCell]="0">{{ row.data?.title }}</td>
            <td [ngsTableCell]="1">{{ row.data?.year }}</td>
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
