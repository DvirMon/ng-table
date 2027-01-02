import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { createColumns, createTable, withSorting } from 'ng-signal-table';
import { PEOPLE } from './multi-column-sort.mock';
import type { Person } from './multi-column-sort.types';

// Binds the row type for `createColumns`; the function is never called.
const personWitness = (): readonly Person[] | undefined => undefined;
const columns = createColumns(personWitness, (col) => [col('name'), col('dept'), col('age')]);

/**
 * `withSorting({ multi: true })` keeps every clicked column in the sort, in click order. Click
 * Department, then Name: rows sort by department, and ties sort by name. The number next to a
 * header is that column's priority.
 */
@Component({
  selector: 'ngpt-sorting-multi-column-sort-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table>
      <thead>
        <tr>
          @for (column of headers; track column.id) {
            <th [attr.aria-sort]="ariaSort(column.id)">
              <button type="button" (click)="table.toggleSort(column.id)">
                {{ column.label }} {{ indicator(column.id) }}
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          @if (row.sourceIndex !== undefined) {
            <tr>
              <td>{{ data()[row.sourceIndex].name }}</td>
              <td>{{ data()[row.sourceIndex].dept }}</td>
              <td>{{ data()[row.sourceIndex].age }}</td>
            </tr>
          }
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
  protected readonly headers = [
    { id: 'name', label: 'Name' },
    { id: 'dept', label: 'Department' },
    { id: 'age', label: 'Age' },
  ] as const;
  protected readonly data = signal<Person[]>(PEOPLE);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns },
    withSorting({ multi: true }),
  );

  protected ariaSort(id: string): 'ascending' | 'descending' | 'none' {
    const direction = this.table.sortDirections().get(id);
    return direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none';
  }

  protected indicator(id: string): string {
    const direction = this.table.sortDirections().get(id);
    if (direction === undefined) {
      return '';
    }
    const priority = this.table.sorting().findIndex((rule) => rule.columnId === id) + 1;
    return `${direction === 'asc' ? '▲' : '▼'}${priority}`;
  }
}
