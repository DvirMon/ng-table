import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableHeaderCellDirective,
  NgpTableRowDirective,
  sortable,
  sortNulls,
  withSorting,
} from 'ng-signal-table';

interface Invoice {
  id: number;
  customer: string;
  amount: number;
  paidOn: Date | null;
}

@Component({
  selector: 'app-sorting',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTableHeaderCellDirective,
  ],
  template: `
    <button type="button" (click)="table.clearSorting()">Clear sorting</button>

    <table [ngpTable]="table" aria-label="Invoices">
      <thead>
        <tr>
          @for (column of table.renderColumns(); track column.id) {
            @let direction = table.sortDirections().get(column.id);
            <th
              [ngpTableHeaderCell]="$index"
              [attr.aria-sort]="
                direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : null
              "
            >
              <button type="button" (click)="table.toggleSort(column.id)">
                {{ column.label }}
                <span aria-hidden="true">
                  {{ direction === 'asc' ? '▲' : direction === 'desc' ? '▼' : '' }}
                </span>
              </button>
            </th>
          }
        </tr>
      </thead>
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">{{ row.data?.customer }}</td>
            <td [ngpTableCell]="1">{{ row.data?.amount }}</td>
            <td [ngpTableCell]="2">{{ row.data?.paidOn?.toDateString() ?? 'Unpaid' }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class SortingExample {
  protected readonly data = signal<Invoice[]>([
    { id: 1, customer: 'Initech', amount: 320, paidOn: new Date(2026, 2, 4) },
    { id: 2, customer: 'Acme', amount: 90, paidOn: null },
    { id: 3, customer: 'Globex', amount: 1200, paidOn: new Date(2026, 0, 15) },
  ]);

  protected readonly columns = createColumns(this.data, (col) => [
    col('customer', { label: 'Customer' }),
    col('amount', { label: 'Amount' }),
    col('paidOn', { label: 'Paid on' }),
  ]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSorting({
      multi: true,
      schema: (path) => {
        sortNulls(path.paidOn, { order: 'last' });
        sortable(path.customer, { enable: () => this.data().length > 1 });
      },
    }),
  );
}
