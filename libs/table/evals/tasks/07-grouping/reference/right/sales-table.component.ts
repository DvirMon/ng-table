import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  aggregate,
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  NgpTableTreeRowDirective,
  NgpTableTreeToggleDirective,
  withGrouping,
  withTree,
} from 'ng-signal-table';
import { SALES, type Sale } from './sales';

@Component({
  selector: 'app-sales-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTableTreeRowDirective,
    NgpTableTreeToggleDirective,
  ],
  template: `
    <table [ngpTable]="table" aria-label="Sales">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row" ngpTableTreeRow>
            @if (row.kind === 'group') {
              <td [ngpTableCell]="0" colspan="3">
                <button type="button" ngpTableTreeToggle>{{ row.isExpanded ? '-' : '+' }}</button>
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
    withTree(),
  );

  constructor() {
    this.table.tree.expand(this.table.groupIds());
  }
}
