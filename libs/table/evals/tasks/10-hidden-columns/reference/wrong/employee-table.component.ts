import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
} from 'ng-signal-table';
import { type Employee, EMPLOYEES } from './employees';

@Component({
  selector: 'app-employee-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: `
    <label><input type="checkbox" checked (change)="showEmail.set(!showEmail())" />email</label>
    <label><input type="checkbox" checked (change)="showTeam.set(!showTeam())" />team</label>
    <table [ngpTable]="table" aria-label="Employees">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">{{ row.data?.name }}</td>
            @if (showEmail()) {
              <td [ngpTableCell]="1">{{ row.data?.email }}</td>
            }
            @if (showTeam()) {
              <td [ngpTableCell]="2">{{ row.data?.team }}</td>
            }
            @if (isAdmin()) {
              <td [ngpTableCell]="3">{{ row.data?.salary }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class EmployeeTableComponent {
  readonly isAdmin = input(false);
  protected readonly showEmail = signal(true);
  protected readonly showTeam = signal(true);
  protected readonly data = signal<Employee[]>(EMPLOYEES);
  protected readonly columns = createColumns(this.data, (col) => [
    col('name'),
    col('email'),
    col('team'),
    col('salary'),
  ]);
  protected readonly table = createTable(this.data, { trackBy: 'id', columns: this.columns });
}
