import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { createColumns, createTable, sortNulls, withSorting } from 'ng-signal-table';
import { TASKS } from './place-empty-values.mock';
import type { Task } from './place-empty-values.types';

// Binds the row type for `createColumns`; the function is never called.
const taskWitness = (): readonly Task[] | undefined => undefined;
const columns = createColumns(taskWitness, (col) => [col('title'), col('owner'), col('estimate')]);

/**
 * `sortNulls()` places empty values on one end, whatever the direction. Sort Estimate ascending
 * and descending: the rows with no estimate stay at the top both times.
 */
@Component({
  selector: 'ngpt-sorting-place-empty-values-demo',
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
              <td>{{ data()[row.sourceIndex].title }}</td>
              <td>{{ data()[row.sourceIndex].owner }}</td>
              <td>{{ data()[row.sourceIndex].estimate ?? '(none)' }}</td>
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
export class SortingPlaceEmptyValuesDemo {
  protected readonly headers = [
    { id: 'title', label: 'Title' },
    { id: 'owner', label: 'Owner' },
    { id: 'estimate', label: 'Estimate' },
  ] as const;
  protected readonly data = signal<Task[]>(TASKS);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns },
    withSorting({
      schema: (path) => {
        sortNulls(path.estimate, { order: 'first' });
      },
    }),
  );

  protected ariaSort(id: string): 'ascending' | 'descending' | 'none' {
    const direction = this.table.sortDirections().get(id);
    return direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none';
  }

  protected indicator(id: string): string {
    const direction = this.table.sortDirections().get(id);
    return direction === 'asc' ? '▲' : direction === 'desc' ? '▼' : '';
  }
}
