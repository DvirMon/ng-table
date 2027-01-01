import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  expandable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTablePanelDirective,
  NgpTablePanelToggleDirective,
  NgpTableRowDirective,
  withExpansion,
} from 'ng-signal-table';

interface Order {
  id: number;
  customer: string;
  note: string;
}

@Component({
  selector: 'app-detail-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTablePanelDirective,
    NgpTablePanelToggleDirective,
  ],
  template: `
    <button type="button" (click)="table.expansion.collapse()">Close all</button>

    <table [ngpTable]="table" aria-label="Orders">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">
              <button
                type="button"
                ngpTablePanelToggle
                [attr.aria-label]="'Details of order ' + row.id"
              >
                +
              </button>
            </td>
            <td [ngpTableCell]="1">{{ row.data?.customer }}</td>
          </tr>
          <!-- Mount on first open, then hide. Form input and scroll state survive closing. -->
          @if (table.expansion.everExpanded().has(row.id)) {
            <tr [hidden]="!table.expansion().has(row.id)">
              <td [attr.colspan]="table.renderColumns().length">
                <div [ngpTablePanel]="row.id" role="region" aria-label="Order details">
                  {{ row.data?.note }}
                  <input aria-label="Comment" />
                </div>
              </td>
            </tr>
          }
        }
      </tbody>
    </table>
  `,
})
export class DetailPanelExample {
  protected readonly data = signal<Order[]>([
    { id: 1, customer: 'Acme', note: 'Deliver to dock 4.' },
    { id: 2, customer: 'Globex', note: 'Fragile.' },
    { id: 3, customer: 'Initech', note: '' },
  ]);

  protected readonly columns = createColumns(this.data, (col) => [
    col('details', { label: '' }),
    col('customer'),
  ]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withExpansion({
      multi: false,
      // A row with no note has nothing to show: its button is disabled.
      schema: (p) => {
        expandable(p, { when: ({ value }) => value().note !== '' });
      },
    }),
  );
}
