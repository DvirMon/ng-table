import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
} from 'ng-signal-table';
import { type LogEntry, LOGS } from './logs';

const PAGE_SIZE = 10;

@Component({
  selector: 'app-log-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: `
    <table [ngpTable]="table" aria-label="Log">
      <tbody>
        @for (row of pageRows(); track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">{{ row.data?.message }}</td>
          </tr>
        }
      </tbody>
    </table>
    <button type="button" [disabled]="page() === 0" (click)="page.set(page() - 1)">Previous</button>
    <span>Page {{ page() + 1 }} of {{ pageCount() }}</span>
    <button type="button" [disabled]="page() + 1 >= pageCount()" (click)="page.set(page() + 1)">
      Next
    </button>
  `,
})
export class LogTableComponent {
  protected readonly data = signal<LogEntry[]>(LOGS);
  protected readonly columns = createColumns(this.data, (col) => [col('message')]);
  protected readonly table = createTable(this.data, { trackBy: 'id', columns: this.columns });
  protected readonly page = signal(0);
  protected readonly pageCount = computed(() => Math.ceil(this.table.rows().length / PAGE_SIZE));
  protected readonly pageRows = computed(() =>
    this.table.renderRows().slice(this.page() * PAGE_SIZE, (this.page() + 1) * PAGE_SIZE),
  );
}
