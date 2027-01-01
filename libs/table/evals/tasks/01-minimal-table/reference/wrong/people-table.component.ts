import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgTableCellDirective,
  NgTableDirective,
  NgTableHeaderCellDirective,
  NgTableRowDirective,
} from 'ng-signal-table';
import { PEOPLE, type Person } from './people';

@Component({
  selector: 'app-people-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTableDirective,
    NgTableRowDirective,
    NgTableCellDirective,
    NgTableHeaderCellDirective,
  ],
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
          <tr [ngTableRow]="row">
            @for (column of table.renderColumns(); track column.id) {
              <td [ngTableCell]="column.id">{{ row.cells[column.id] }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class PeopleTableComponent {
  protected readonly data = signal<Person[]>(PEOPLE);
  protected readonly columns = createColumns(this.data, (col) => [
    col('name', { label: 'Name' }),
    col('email', { label: 'Email' }),
    col('role', { label: 'Role' }),
  ]);
  protected readonly table = createTable(this.data, { trackBy: 'id', columns: this.columns });
}
