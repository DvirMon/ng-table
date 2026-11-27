import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { applyEach, debounce, form, FormField } from '@angular/forms/signals';
import { createColumns, createTable } from 'ng-signal-table';
import { DEPARTMENTS, PEOPLE } from './live-table.mock';
import type { Person } from './live-table.types';

// Binds the row type for `createColumns`; the function is never called.
const personWitness = (): readonly Person[] | undefined => undefined;
const columns = createColumns(personWitness, (col) => [col('name'), col('dept')]);

/**
 * A live table: every row is always editable and no editing feature is composed. The form is
 * built over the same signal the table reads, and `debounce()` is the commit boundary: text
 * commits when the input loses focus, the select commits at once.
 */
@Component({
  selector: 'ngpt-row-editing-live-table-demo',
  imports: [FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Department</th>
        </tr>
      </thead>
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          @if (row.sourceIndex !== undefined) {
            <tr>
              <td><input type="text" [formField]="rows[row.sourceIndex].name" /></td>
              <td>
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
    }
    th,
    td {
      padding: 0.375rem 0.5rem;
      text-align: start;
    }
    input,
    select {
      font: inherit;
      width: 100%;
    }
    p {
      margin-block: 0.75rem 0;
      font-size: 0.875rem;
    }
  `,
})
export class RowEditingLiveTableDemo {
  protected readonly departments = DEPARTMENTS;
  protected readonly data = signal<Person[]>(PEOPLE);
  protected readonly table = createTable(this.data, { trackBy: 'id', columns });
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
