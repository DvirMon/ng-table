import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createRowMetaKey,
  createTable,
  hidden,
  metadata,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  withRowSchema,
} from 'ng-signal-table';

interface Ticket {
  id: number;
  title: string;
  priority: 'low' | 'high';
  archived: boolean;
}

// Created once, outside the component. `attr` writes `data-priority` on each row.
const PRIORITY = createRowMetaKey<Ticket['priority']>({ attr: 'priority' });

@Component({
  selector: 'app-row-schema',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  styles: `
    tr[data-priority='high'] {
      font-weight: bold;
    }
  `,
  template: `
    <label>
      <input #all type="checkbox" (change)="showArchived.set(all.checked)" />
      Show archived
    </label>

    <table [ngpTable]="table" aria-label="Tickets">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <!-- A hidden rule only marks the row. The template skips it. -->
          @if (!row.hidden()) {
            <tr [ngpTableRow]="row">
              <td [ngpTableCell]="0">{{ row.data?.title }}</td>
              <td [ngpTableCell]="1">{{ row.meta(priorityKey)() }}</td>
            </tr>
          }
        }
      </tbody>
    </table>
  `,
})
export class RowSchemaExample {
  protected readonly priorityKey = PRIORITY;
  protected readonly showArchived = signal(false);
  protected readonly data = signal<Ticket[]>([
    { id: 1, title: 'Fix login', priority: 'high', archived: false },
    { id: 2, title: 'Old report', priority: 'low', archived: true },
    { id: 3, title: 'Update docs', priority: 'low', archived: false },
  ]);

  protected readonly columns = createColumns(this.data, (col) => [col('title'), col('priority')]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withRowSchema((p) => {
      hidden(p, { when: ({ value }) => value().archived && !this.showArchived() });
      metadata(p, PRIORITY, ({ value }) => value().priority);
    }),
  );
}
