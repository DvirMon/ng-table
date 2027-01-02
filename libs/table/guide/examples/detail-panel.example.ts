import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  expandable,
  NgsTableCellDirective,
  NgsTableDirective,
  NgsTablePanelDirective,
  NgsTablePanelToggleDirective,
  NgsTableRowDirective,
  withExpansion,
} from 'ngs-table';

interface Order {
  id: number;
  customer: string;
  note: string;
}

@Component({
  selector: 'app-detail-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgsTableDirective,
    NgsTableRowDirective,
    NgsTableCellDirective,
    NgsTablePanelDirective,
    NgsTablePanelToggleDirective,
  ],
  template: `
    <button type="button" (click)="table.expansion.collapse()">Close all</button>

    <table [ngsTable]="table" aria-label="Orders">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngsTableRow]="row">
            <td [ngsTableCell]="0">
              <button
                type="button"
                ngsTablePanelToggle
                [attr.aria-label]="'Details of order ' + row.id"
              >
                +
              </button>
            </td>
            <td [ngsTableCell]="1">{{ row.data?.customer }}</td>
          </tr>
          <!-- Mount on first open, then hide. Form input and scroll state survive closing. -->
          @if (table.expansion.everExpanded().has(row.id)) {
            <tr [hidden]="!table.expansion().has(row.id)">
              <td [attr.colspan]="table.renderColumns().length">
                <div [ngsTablePanel]="row.id" role="region" aria-label="Order details">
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
