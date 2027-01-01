import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumnMetaKey,
  createColumns,
  createTable,
  metadata,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableHeaderCellDirective,
  NgpTableRowDirective,
  readColumnMeta,
  reorderColumns,
  toggleColumnVisibility,
  visible,
} from '@ngp/table';

interface Employee {
  id: number;
  first: string;
  last: string;
  salary: number;
}

const ALIGN = createColumnMetaKey<'start' | 'end'>();

@Component({
  selector: 'app-column-schema',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTableHeaderCellDirective,
  ],
  template: `
    <label>
      <input #admin type="checkbox" (change)="isAdmin.set(admin.checked)" />
      Admin (shows salary)
    </label>
    <button type="button" (click)="toggleName()">Toggle name column</button>
    <button type="button" (click)="salaryFirst()">Salary first</button>

    <table [ngpTable]="table" aria-label="Employees">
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
              <td [ngpTableCell]="$index" [style.text-align]="align(column)">
                {{ row.cells[column.id] }}
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class ColumnSchemaExample {
  protected readonly isAdmin = signal(false);
  protected readonly data = signal<Employee[]>([
    { id: 1, first: 'Ada', last: 'Lovelace', salary: 120000 },
    { id: 2, first: 'Grace', last: 'Hopper', salary: 130000 },
  ]);

  protected readonly columns = createColumns(
    this.data,
    (col) => [
      col('name', { label: 'Name', accessor: (row) => `${row.first} ${row.last}` }),
      col('salary', { label: 'Salary' }),
    ],
    (path) => {
      visible(path.salary, { when: () => this.isAdmin() });
      metadata(path.salary, ALIGN, 'end');
    },
  );

  protected readonly table = createTable(this.data, { trackBy: 'id', columns: this.columns });

  protected align(column: ReturnType<typeof this.table.renderColumns>[number]): string {
    return readColumnMeta(column, ALIGN) ?? 'start';
  }

  protected toggleName(): void {
    this.table.columns.update(toggleColumnVisibility('name'));
  }

  protected salaryFirst(): void {
    this.table.columns.update(reorderColumns(['salary', 'name']));
  }
}
