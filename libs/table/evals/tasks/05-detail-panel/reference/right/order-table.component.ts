import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgsTableCellDirective,
  NgsTableDirective,
  NgsTablePanelDirective,
  NgsTablePanelToggleDirective,
  NgsTableRowDirective,
  withExpansion,
} from 'ngs-table';
import { ORDERS, type Order } from './orders';

@Component({
  selector: 'app-order-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgsTableDirective,
    NgsTableRowDirective,
    NgsTableCellDirective,
    NgsTablePanelDirective,
    NgsTablePanelToggleDirective,
  ],
  template: `
    <table [ngsTable]="table" aria-label="Orders">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngsTableRow]="row">
            <td [ngsTableCell]="0">
              <button type="button" ngsTablePanelToggle>Notes</button>
            </td>
            <td [ngsTableCell]="1">{{ row.data?.customer }}</td>
          </tr>
          <tr [hidden]="!table.expansion().has(row.id)">
            <td colspan="2">
              <div [ngsTablePanel]="row.id">{{ row.data?.notes }}</div>
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class OrderTableComponent {
  protected readonly data = signal<Order[]>(ORDERS);
  protected readonly columns = createColumns(this.data, (col) => [
    col('details', { label: '' }),
    col('customer'),
  ]);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withExpansion({ multi: false }),
  );
}
