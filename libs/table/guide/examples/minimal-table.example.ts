import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableHeaderCellDirective,
  NgpTableRowDirective,
} from 'ng-signal-table';

interface Person {
  id: number;
  name: string;
  age: number;
}

@Component({
  selector: 'app-minimal-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTableHeaderCellDirective,
  ],
  template: `
    <table [ngpTable]="table" aria-label="People">
      <thead>
        <tr>
          @for (column of table.renderColumns(); track column.id) {
            <th [ngpTableHeaderCell]="$index">{{ column.label }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            @for (column of table.renderColumns(); track column.id) {
              <td [ngpTableCell]="$index">{{ row.cells[column.id] }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class MinimalTableExample {
  // The table reads this signal directly. It is the only copy of the rows.
  protected readonly data = signal<Person[]>([
    { id: 1, name: 'Ada', age: 36 },
    { id: 2, name: 'Grace', age: 45 },
  ]);

  protected readonly columns = createColumns(this.data, (col) => [
    col('name', { label: 'Name' }),
    col('age', { label: 'Age' }),
  ]);

  // Class field = injection context, which createTable() needs.
  protected readonly table = createTable(this.data, { trackBy: 'id', columns: this.columns });
}
