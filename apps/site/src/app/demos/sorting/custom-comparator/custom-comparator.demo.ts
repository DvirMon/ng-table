import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { createColumns, createTable, sortFn, withSorting } from 'ng-signal-table';
import { PRIORITY_RANK, TICKETS } from './custom-comparator.mock';
import type { Ticket } from './custom-comparator.types';

// Binds the row type for `createColumns`; the function is never called.
const ticketWitness = (): readonly Ticket[] | undefined => undefined;
const columns = createColumns(ticketWitness, (col) => [col('title'), col('priority')]);

/**
 * `sortFn()` replaces the automatic comparison for one column. Priority sorts by its rank, not
 * alphabetically: Low, Medium, High, Urgent. Without it, "High" would sort before "Low".
 */
@Component({
  selector: 'ngpt-sorting-custom-comparator-demo',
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
              <td>{{ data()[row.sourceIndex].priority }}</td>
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
export class SortingCustomComparatorDemo {
  protected readonly headers = [
    { id: 'title', label: 'Title' },
    { id: 'priority', label: 'Priority' },
  ] as const;
  protected readonly data = signal<Ticket[]>(TICKETS);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns },
    withSorting({
      schema: (path) => {
        sortFn(path.priority, (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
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
