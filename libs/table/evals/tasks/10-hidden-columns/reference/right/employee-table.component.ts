import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgsTableCellDirective,
  NgsTableDirective,
  NgsTableHeaderCellDirective,
  NgsTableRowDirective,
  hidden,
  toggleColumnHidden,
} from 'ngs-table';
import { type Employee, EMPLOYEES } from './employees';

@Component({
  selector: 'app-employee-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgsTableDirective,
    NgsTableRowDirective,
    NgsTableCellDirective,
    NgsTableHeaderCellDirective,
  ],
  template: `
    @for (id of optional; track id) {
      <label><input type="checkbox" checked (change)="toggle(id)" />{{ id }}</label>
    }
    <table [ngsTable]="table" aria-label="Employees">
      <thead>
        <tr>
          @for (column of table.renderColumns(); track column.id) {
            <th [ngsTableHeaderCell]="$index">{{ column.label }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngsTableRow]="row">
            @for (column of table.renderColumns(); track column.id) {
              <td [ngsTableCell]="$index">{{ row.cells[column.id] }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class EmployeeTableComponent {
  readonly isAdmin = input(false);
  protected readonly optional = ['email', 'team'] as const;
  protected readonly data = signal<Employee[]>(EMPLOYEES);
  protected readonly columns = createColumns(
    this.data,
    (col) => [col('name'), col('email'), col('team'), col('salary')],
    (path) => {
      hidden(path.salary, { when: () => !this.isAdmin() });
    },
  );
  protected readonly table = createTable(this.data, { trackBy: 'id', columns: this.columns });

  protected toggle(id: 'email' | 'team'): void {
    this.table.columns.update(toggleColumnHidden(id));
  }
}
