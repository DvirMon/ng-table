import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  expandable,
  NgTableCellDirective,
  NgTableDirective,
  NgTablePanelDirective,
  NgTablePanelToggleDirective,
  NgTableRowDirective,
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
    NgTableDirective,
    NgTableRowDirective,
    NgTableCellDirective,
    NgTablePanelDirective,
    NgTablePanelToggleDirective,
  ],
  template: `
    <button type="button" (click)="table.expansion.collapse()">Close all</button>

    <table [ngTable]="table" aria-label="Orders">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngTableRow]="row">
            <td [ngTableCell]="0">
              <button
                type="button"
                ngTablePanelToggle
                [attr.aria-label]="'Details of order ' + row.id"
              >
                +
              </button>
            </td>
            <td [ngTableCell]="1">{{ row.data?.customer }}</td>
          </tr>
          <!-- Mount on first open, then hide. Form input and scroll state survive closing. -->
          @if (table.expansion.everExpanded().has(row.id)) {
            <tr [hidden]="!table.expansion().has(row.id)">
              <td [attr.colspan]="table.renderColumns().length">
                <div [ngTablePanel]="row.id" role="region" aria-label="Order details">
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
