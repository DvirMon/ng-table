import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgTableCellDirective,
  NgTableDirective,
  NgTablePanelDirective,
  NgTablePanelToggleDirective,
  NgTableRowDirective,
  withExpansion,
} from 'ng-signal-table';
import { ORDERS, type Order } from './orders';

@Component({
  selector: 'app-order-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTableDirective,
    NgTableRowDirective,
    NgTableCellDirective,
    NgTablePanelDirective,
    NgTablePanelToggleDirective,
  ],
  template: `
    <table [ngTable]="table" aria-label="Orders">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngTableRow]="row">
            <td [ngTableCell]="0">
              <button type="button" ngTablePanelToggle>Notes</button>
            </td>
            <td [ngTableCell]="1">{{ row.data?.customer }}</td>
          </tr>
          <tr [hidden]="!table.expansion().has(row.id)">
            <td colspan="2">
              <div [ngTablePanel]="row.id">{{ row.data?.notes }}</div>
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
