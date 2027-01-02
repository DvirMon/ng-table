import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  aggregate,
  createColumns,
  createTable,
  NgsTableCellDirective,
  NgsTableDirective,
  NgsTableRowDirective,
  NgsTableTreeRowDirective,
  NgsTableTreeToggleDirective,
  withGrouping,
  withTree,
} from 'ngs-table';
import { SALES, type Sale } from './sales';

@Component({
  selector: 'app-sales-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgsTableDirective,
    NgsTableRowDirective,
    NgsTableCellDirective,
    NgsTableTreeRowDirective,
    NgsTableTreeToggleDirective,
  ],
  template: `
    <table [ngsTable]="table" aria-label="Sales">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngsTableRow]="row" ngsTableTreeRow>
            @if (row.kind === 'group') {
              <td [ngsTableCell]="0" colspan="3">
                <button type="button" ngsTableTreeToggle>{{ row.isExpanded ? '-' : '+' }}</button>
                {{ row.groupKey?.value }} ({{ row.aggregates?.['amount'] }})
              </td>
            } @else {
              <td [ngsTableCell]="0">{{ row.data?.region }}</td>
              <td [ngsTableCell]="1">{{ row.data?.product }}</td>
              <td [ngsTableCell]="2">{{ row.data?.amount }}</td>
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
