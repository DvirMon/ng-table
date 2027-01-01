import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgTableCellDirective,
  NgTableDirective,
  NgTableHeaderCellDirective,
  NgTableRowDirective,
  withSorting,
} from 'ng-signal-table';
import { INVOICES, type Invoice } from './invoices';

@Component({
  selector: 'app-invoice-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTableDirective,
    NgTableRowDirective,
    NgTableCellDirective,
    NgTableHeaderCellDirective,
  ],
  template: `
    <table [ngTable]="table" aria-label="Invoices">
      <thead>
        <tr>
          @for (column of table.renderColumns(); track column.id) {
            @let direction = table.sortDirections().get(column.id);
            <th
              [ngTableHeaderCell]="$index"
              ngTableSort
              [attr.aria-sort]="
                direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : null
              "
            >
              <button type="button" (click)="table.toggleSort(column.id)">
                {{ column.label }}
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngTableRow]="row">
            <td [ngTableCell]="0">{{ row.data?.customer }}</td>
            <td [ngTableCell]="1">{{ row.data?.amount }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class InvoiceTableComponent {
  protected readonly data = signal<Invoice[]>(INVOICES);
  protected readonly columns = createColumns(this.data, (col) => [col('customer'), col('amount')]);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSorting(),
  );
}
