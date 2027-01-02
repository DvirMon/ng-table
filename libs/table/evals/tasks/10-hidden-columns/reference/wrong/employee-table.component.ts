import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgsTableCellDirective,
  NgsTableDirective,
  NgsTableRowDirective,
} from 'ngs-table';
import { type Employee, EMPLOYEES } from './employees';

@Component({
  selector: 'app-employee-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgsTableDirective, NgsTableRowDirective, NgsTableCellDirective],
  template: `
    <label><input type="checkbox" checked (change)="showEmail.set(!showEmail())" />email</label>
    <label><input type="checkbox" checked (change)="showTeam.set(!showTeam())" />team</label>
    <table [ngsTable]="table" aria-label="Employees">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngsTableRow]="row">
            <td [ngsTableCell]="0">{{ row.data?.name }}</td>
            @if (showEmail()) {
              <td [ngsTableCell]="1">{{ row.data?.email }}</td>
            }
            @if (showTeam()) {
              <td [ngsTableCell]="2">{{ row.data?.team }}</td>
            }
            @if (isAdmin()) {
              <td [ngsTableCell]="3">{{ row.data?.salary }}</td>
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
