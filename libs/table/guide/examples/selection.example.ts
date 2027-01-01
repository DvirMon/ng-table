import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  selectable,
  selectAllIds,
  withSelection,
} from 'ng-signal-table';

interface User {
  id: number;
  name: string;
  locked: boolean;
}

@Component({
  selector: 'app-selection',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: `
    <label>
      <input
        type="checkbox"
        [checked]="headerState() === 'all'"
        [indeterminate]="headerState() === 'some'"
        (change)="toggleAll()"
      />
      Select all
    </label>
    <p>{{ table.selectedRows().size }} selected. Last change: {{ lastChange() }}</p>

    <table [ngpTable]="table" aria-label="Users" aria-multiselectable="true">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          @let isSelected = table.selectedRows().has(row.id);
          <tr [ngpTableRow]="row" [attr.aria-selected]="isSelected">
            <td [ngpTableCell]="0">
              <input
                type="checkbox"
                [checked]="isSelected"
                [disabled]="!table.isSelectable(row.id)"
                [attr.aria-label]="'Select ' + row.data?.name"
                (change)="table.toggle(row.id)"
              />
            </td>
            <td [ngpTableCell]="1">{{ row.data?.name }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class SelectionExample {
  protected readonly data = signal<User[]>([
    { id: 1, name: 'Ada', locked: false },
    { id: 2, name: 'Grace', locked: false },
    { id: 3, name: 'Root', locked: true },
  ]);

  // Two columns: the checkbox column needs an id too, so `ngpTableCell` indexes line up.
  protected readonly columns = createColumns(this.data, (col) => [
    col('select', { label: '' }),
    col('name'),
  ]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSelection({
      schema: (p) => {
        selectable(p, { when: ({ value }) => !value().locked });
      },
    }),
  );

  private readonly selectableIds = computed(() =>
    selectAllIds(this.table).filter((id) => this.table.isSelectable(id)),
  );
  protected readonly headerState = computed(() =>
    this.table.selectionStateOf(this.selectableIds()),
  );
  protected readonly lastChange = signal('none');

  constructor() {
    // An RxJS Observable, not a signal: subscribe, do not use effect().
    this.table.selectionChanged.pipe(takeUntilDestroyed()).subscribe(({ added, removed }) => {
      this.lastChange.set(`+${added.length} / -${removed.length}`);
    });
  }

  protected toggleAll(): void {
    if (this.headerState() === 'all') {
      this.table.clearSelection();
      return;
    }
    this.table.select(this.selectableIds());
  }
}
