import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { applyEach, debounce, form, FormField } from '@angular/forms/signals';
import {
  createColumns,
  createTable,
  NgTableCellDirective,
  NgTableDirective,
  NgTableHeaderCellDirective,
  NgTableRowDirective,
} from 'ng-signal-table';
import { DEPARTMENTS, PEOPLE } from './live-table.mock';
import type { Person } from './live-table.types';

/**
 * A live table: every row is always editable and no editing feature is composed. The form is
 * built over the same signal the table reads, and `debounce()` is the commit boundary: text
 * commits when the input loses focus, the select commits at once.
 */
@Component({
  selector: 'ngpt-row-editing-live-table-demo',
  imports: [
    FormField,
    NgTableDirective,
    NgTableRowDirective,
    NgTableCellDirective,
    NgTableHeaderCellDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table [ngTable]="table" aria-label="People">
      <thead>
        <tr>
          @for (column of table.renderColumns(); track column.id) {
            <th [ngTableHeaderCell]="$index">{{ column.label }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          @if (row.sourceIndex !== undefined) {
            <tr [ngTableRow]="row">
              <td [ngTableCell]="0">
                <input type="text" [formField]="rows[row.sourceIndex].name" />
              </td>
              <td [ngTableCell]="1">
                <select [formField]="rows[row.sourceIndex].dept">
                  @for (dept of departments; track dept) {
                    <option [value]="dept">{{ dept }}</option>
                  }
                </select>
              </td>
            </tr>
          }
        }
      </tbody>
    </table>
    <p>Committed: {{ committedSummary() }}</p>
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
    input,
    select {
      color-scheme: dark;
      background: #111827;
      color: #e5e7eb;
      border: 1px solid #374151;
      border-radius: 0.3rem;
      font: inherit;
      padding: 0.2rem 0.3rem;
      width: 100%;
      box-sizing: border-box;
    }
    p {
      margin-block: 0.75rem 0;
      font-size: 0.85rem;
      color: #9ca3af;
    }
  `,
})
export class RowEditingLiveTableDemo {
  protected readonly departments = DEPARTMENTS;
  protected readonly data = signal<Person[]>(PEOPLE);

  protected readonly columns = createColumns(this.data, (col) => [
    col('name', { label: 'Name' }),
    col('dept', { label: 'Department' }),
  ]);

  protected readonly table = createTable(this.data, { trackBy: 'id', columns: this.columns });
  protected readonly rows = form(this.data, (path) =>
    applyEach(path, (row) => {
      debounce(row.name, 'blur');
      debounce(row.dept, 0);
    }),
  );
  protected readonly committedSummary = computed(() =>
    this.data()
      .map((person) => `${person.name} (${person.dept})`)
      .join(', '),
  );
}
