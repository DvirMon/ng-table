import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createAngularTable,
  createColumnHelper,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  type SortingState,
} from '@tanstack/angular-table';
import { type Book, BOOKS } from './books';

const column = createColumnHelper<Book>();

@Component({
  selector: 'app-book-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <input #q aria-label="Title" (input)="table.getColumn('title')?.setFilterValue(q.value)" />
    <table>
      <thead>
        @for (group of table.getHeaderGroups(); track group.id) {
          <tr>
            @for (header of group.headers; track header.id) {
              <th>
                <button type="button" (click)="header.column.toggleSorting()">
                  {{ header.column.columnDef.header }}
                </button>
              </th>
            }
          </tr>
        }
      </thead>
      <tbody>
        @for (row of table.getRowModel().rows; track row.id) {
          <tr>
            @for (cell of row.getVisibleCells(); track cell.id) {
              <td>{{ cell.getValue() }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class BookTableComponent {
  protected readonly data = signal<Book[]>(BOOKS);
  protected readonly sorting = signal<SortingState>([]);
  protected readonly table = createAngularTable(() => ({
    data: this.data(),
    columns: [
      column.accessor('title', { header: 'Title', filterFn: 'includesString' }),
      column.accessor('year', { header: 'Year' }),
    ],
    state: { sorting: this.sorting() },
    onSortingChange: (next) =>
      this.sorting.set(typeof next === 'function' ? next(this.sorting()) : next),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  }));
}
