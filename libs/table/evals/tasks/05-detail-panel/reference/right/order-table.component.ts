import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTablePanelDirective,
  NgpTablePanelToggleDirective,
  NgpTableRowDirective,
  withExpansion,
} from 'ng-signal-table';
import { ORDERS, type Order } from './orders';

@Component({
  selector: 'app-order-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTablePanelDirective,
    NgpTablePanelToggleDirective,
  ],
  template: `
    <table [ngpTable]="table" aria-label="Orders">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">
              <button type="button" ngpTablePanelToggle>Notes</button>
            </td>
            <td [ngpTableCell]="1">{{ row.data?.customer }}</td>
          </tr>
          <tr [hidden]="!table.expansion().has(row.id)">
            <td colspan="2">
              <div [ngpTablePanel]="row.id">{{ row.data?.notes }}</div>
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
