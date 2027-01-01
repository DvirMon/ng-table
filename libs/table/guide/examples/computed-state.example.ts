import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  insertRow,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  patchRow,
  type RowId,
  withComputed,
  withSelection,
} from 'ng-signal-table';

interface Line {
  id: number;
  item: string;
  price: number;
  qty: number;
}

@Component({
  selector: 'app-computed-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: `
    <button type="button" (click)="add()">Add line</button>

    <table [ngpTable]="table" aria-label="Cart">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">
              <input
                type="checkbox"
                [checked]="table.selectedRows().has(row.id)"
                [attr.aria-label]="'Select ' + row.data?.item"
                (change)="table.toggle(row.id)"
              />
              {{ row.data?.item }}
            </td>
            <td [ngpTableCell]="1">
              {{ row.data?.qty }}
              <button type="button" (click)="addOne(row.id, row.data?.qty ?? 0)">+1</button>
            </td>
          </tr>
        }
      </tbody>
    </table>
    <p>Total: {{ table.total() | currency }}. Selected: {{ table.selectedTotal() | currency }}</p>
  `,
})
export class ComputedStateExample {
  protected readonly data = signal<Line[]>([
    { id: 1, item: 'Pen', price: 2, qty: 3 },
    { id: 2, item: 'Pad', price: 5, qty: 1 },
  ]);

  protected readonly columns = createColumns(this.data, (col) => [col('item'), col('qty')]);

  // withComputed sees the features listed before it, so it goes after withSelection.
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSelection(),
    withComputed(({ rows, selectedRows }) => ({
      total: computed(() => rows().reduce((sum, line) => sum + line.price * line.qty, 0)),
      selectedTotal: computed(() =>
        rows()
          .filter((line) => selectedRows().has(line.id))
          .reduce((sum, line) => sum + line.price * line.qty, 0),
      ),
    })),
  );

  protected add(): void {
    const id = this.data().length + 1;
    this.table.value.update(insertRow<Line>({ id, item: `Item ${id}`, price: 1, qty: 1 }));
  }

  protected addOne(id: RowId, qty: number): void {
    this.table.value.update(patchRow<Line>(id, { qty: qty + 1 }));
  }
}
