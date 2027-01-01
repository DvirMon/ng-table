import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  aggregate,
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  withExpansion,
  withGrouping,
} from 'ng-signal-table';
import { SALES, type Sale } from './sales';

@Component({
  selector: 'app-sales-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: `
    <table [ngpTable]="table" aria-label="Sales">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            @if (row.kind === 'group') {
              <td [ngpTableCell]="0" colspan="3">
                <button type="button" (click)="table.expansion.toggle(row.id)">Toggle</button>
                {{ row.groupKey?.value }} ({{ row.aggregates?.['amount'] }})
              </td>
            } @else {
              <td [ngpTableCell]="0">{{ row.data?.region }}</td>
              <td [ngpTableCell]="1">{{ row.data?.product }}</td>
              <td [ngpTableCell]="2">{{ row.data?.amount }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class SalesTableComponent {
  protected readonly data = signal<Sale[]>(SALES);
  protected readonly columns = createColumns(this.data, (col) => [
    col('region'),
    col('product'),
    col('amount'),
  ]);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withGrouping({
      initial: ['region'],
      schema: (path) =>
        aggregate(path.amount, (rows: Sale[]) => rows.reduce((sum, s) => sum + s.amount, 0)),
    }),
    withExpansion(),
  );

  constructor() {
    this.table.expansion.expand(this.table.groupIds());
  }
}
