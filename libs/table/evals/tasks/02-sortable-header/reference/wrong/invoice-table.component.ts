import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgsTableCellDirective,
  NgsTableDirective,
  NgsTableHeaderCellDirective,
  NgsTableRowDirective,
  withSorting,
} from 'ngs-table';
import { INVOICES, type Invoice } from './invoices';

@Component({
  selector: 'app-invoice-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgsTableDirective,
    NgsTableRowDirective,
    NgsTableCellDirective,
    NgsTableHeaderCellDirective,
  ],
  template: `
    <table [ngsTable]="table" aria-label="Invoices">
      <thead>
        <tr>
          @for (column of table.renderColumns(); track column.id) {
            @let direction = table.sortDirections().get(column.id);
            <th
              [ngsTableHeaderCell]="$index"
              ngsTableSort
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
          <tr [ngsTableRow]="row">
            <td [ngsTableCell]="0">{{ row.data?.customer }}</td>
            <td [ngsTableCell]="1">{{ row.data?.amount }}</td>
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
