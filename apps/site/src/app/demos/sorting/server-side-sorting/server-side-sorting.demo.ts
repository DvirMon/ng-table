import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { createColumns, createTable, withSorting } from 'ng-signal-table';
import { UNSORTED_PEOPLE, fetchSortedPeople } from './server-side-sorting.mock';
import type { Person } from './server-side-sorting.types';

// Binds the row type for `createColumns`; the function is never called.
const personWitness = (): readonly Person[] | undefined => undefined;
const columns = createColumns(personWitness, (col) => [col('name'), col('dept'), col('age')]);

/**
 * `withSorting({ manual: true })` updates the sort state but never sorts the rows. Each change
 * fires `sortChanged`; the demo asks a fake server for rows in that order and writes the answer
 * to `data`.
 */
@Component({
  selector: 'ngpt-sorting-server-side-sorting-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table [attr.aria-busy]="isLoading()">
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
      <tbody [style.opacity]="isLoading() ? 0.5 : 1">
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
export class SortingServerSideSortingDemo {
  protected readonly headers = [
    { id: 'name', label: 'Name' },
    { id: 'dept', label: 'Department' },
    { id: 'age', label: 'Age' },
  ] as const;
  protected readonly data = signal<Person[]>(UNSORTED_PEOPLE);
  protected readonly isLoading = signal(false);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns },
    withSorting({ manual: true }),
  );

  constructor() {
    this.table.sortChanged.pipe(takeUntilDestroyed()).subscribe((rules) => {
      this.isLoading.set(true);
      void fetchSortedPeople(rules).then((rows) => {
        this.data.set(rows);
        this.isLoading.set(false);
      });
    });
  }

  protected ariaSort(id: string): 'ascending' | 'descending' | 'none' {
    const direction = this.table.sortDirections().get(id);
    return direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none';
  }

  protected indicator(id: string): string {
    const direction = this.table.sortDirections().get(id);
    return direction === 'asc' ? '▲' : direction === 'desc' ? '▼' : '';
  }
}
