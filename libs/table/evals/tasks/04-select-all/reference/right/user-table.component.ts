import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgsTableCellDirective,
  NgsTableDirective,
  NgsTableRowDirective,
  selectable,
  selectAllIds,
  withSelection,
} from 'ngs-table';
import { USERS, type User } from './users';

@Component({
  selector: 'app-user-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgsTableDirective, NgsTableRowDirective, NgsTableCellDirective],
  template: `
    <input
      type="checkbox"
      aria-label="Select all"
      [checked]="headerState() === 'all'"
      [indeterminate]="headerState() === 'some'"
      (change)="toggleAll()"
    />
    <p>{{ table.selectedRows().size }} selected</p>
    <table [ngsTable]="table" aria-label="Users" aria-multiselectable="true">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngsTableRow]="row" [attr.aria-selected]="table.selectedRows().has(row.id)">
            <td [ngsTableCell]="0">
              <input
                type="checkbox"
                [attr.aria-label]="'Select ' + row.data?.name"
                [checked]="table.selectedRows().has(row.id)"
                [disabled]="row.data?.isAdmin"
                (change)="table.toggle(row.id)"
              />
            </td>
            <td [ngsTableCell]="1">{{ row.data?.name }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class UserTableComponent {
  protected readonly data = signal<User[]>(USERS);
  protected readonly columns = createColumns(this.data, (col) => [
    col('select', { label: '' }),
    col('name'),
  ]);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSelection({
      schema: (p) => {
        selectable(p, { when: ({ value }) => !value().isAdmin });
      },
    }),
  );
  private readonly selectableIds = computed(() =>
    selectAllIds(this.table).filter((id) => this.table.isSelectable(id)),
  );
  protected readonly headerState = computed(() =>
    this.table.selectionStateOf(this.selectableIds()),
  );

  protected toggleAll(): void {
    if (this.headerState() === 'all') this.table.clearSelection();
    else this.table.select(this.selectableIds());
  }
}
