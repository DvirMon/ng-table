import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import {
  beginEdit,
  createColumns,
  createTable,
  endEdit,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  releaseEdit,
  revertEdit,
  type RowId,
  withRowEdit,
} from 'ng-signal-table';
import { NgpTableRowFieldDirective } from 'ng-signal-table/forms';
import { CONTACTS, type Contact } from './contacts';

@Component({
  selector: 'app-contact-table',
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
                  <input [formField]="field.email" aria-label="Email" />
                </ng-container>
              } @else {
                {{ row.data?.name }} {{ row.data?.email }}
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
export class ContactTableComponent {
  protected readonly data = signal<Contact[]>(CONTACTS);
  protected readonly columns = createColumns(this.data, (col) => [
    col('name'),
    col('actions', { label: '' }),
  ]);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withRowEdit(),
  );
  protected readonly fields = form(this.table.draft);

  protected edit(id: RowId): void {
    this.table.editing.update(beginEdit(id));
  }

  protected save(id: RowId, sourceIndex: number | undefined): void {
    if (sourceIndex === undefined) return;
    this.table.editing.update(endEdit(id, this.table.draft()[sourceIndex]));
    this.table.editing.update(releaseEdit(id));
  }

  protected cancel(id: RowId): void {
    this.table.editing.update(revertEdit(id));
  }
}
