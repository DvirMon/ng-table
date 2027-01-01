import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { applyEach, form, FormField, required } from '@angular/forms/signals';
import {
  beginEdit,
  createColumns,
  createTable,
  endEdit,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  releaseEdit,
  type RowId,
  revertEdit,
  withRowEdit,
} from 'ng-signal-table';
import { NgpTableRowFieldDirective } from 'ng-signal-table/forms';

interface Contact {
  id: number;
  name: string;
}

@Component({
  selector: 'app-row-edit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormField,
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTableRowFieldDirective,
  ],
  template: `
    <table [ngpTable]="table" aria-label="Contacts">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          @let isEditing = table.editing().has(row.id);
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">
              @if (isEditing) {
                <ng-container *ngpTableRowField="row; from: fields; let field">
                  <input [formField]="field.name" aria-label="Name" />
                </ng-container>
              } @else {
                {{ row.data?.name }}
              }
            </td>
            <td [ngpTableCell]="1">
              @if (isEditing) {
                <button type="button" (click)="save(row.id, row.sourceIndex)">Save</button>
                <button type="button" (click)="cancel(row.id)">Cancel</button>
              } @else {
                <button type="button" (click)="edit(row.id)">Edit</button>
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class RowEditExample {
  protected readonly data = signal<Contact[]>([
    { id: 1, name: 'Ada' },
    { id: 2, name: 'Grace' },
  ]);

  protected readonly columns = createColumns(this.data, (col) => [
    col('name'),
    col('actions', { label: '' }),
  ]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withRowEdit(),
  );

  // Build the form over `table.draft`, never over the data signal.
  protected readonly fields = form(this.table.draft, (path) => {
    applyEach(path, (row) => required(row.name));
  });

  protected edit(id: RowId): void {
    this.table.editing.update(beginEdit(id));
  }

  protected save(id: RowId, sourceIndex: number | undefined): void {
    if (sourceIndex === undefined || this.fields[sourceIndex]().invalid()) return;
    // Merge the draft into the data and close the row.
    this.table.editing.update(endEdit(id, this.table.draft()[sourceIndex]));
    // Local save, nothing to confirm: drop the restore point right away.
    this.table.editing.update(releaseEdit(id));
  }

  protected cancel(id: RowId): void {
    this.table.editing.update(revertEdit(id));
  }
}
