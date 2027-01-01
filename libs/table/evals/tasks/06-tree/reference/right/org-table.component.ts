import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  NgpTableTreeRowDirective,
  NgpTableTreeToggleDirective,
  withTree,
} from 'ng-signal-table';
import { EMPLOYEES, type Employee } from './employees';

@Component({
  selector: 'app-org-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTableTreeRowDirective,
    NgpTableTreeToggleDirective,
  ],
  template: `
    <table [ngpTable]="table" aria-label="Organisation">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row" ngpTableTreeRow>
            <td
              [ngpTableCell]="0"
              style="padding-inline-start: calc(var(--ngp-table-row-depth) * 1.5rem)"
            >
              <button type="button" ngpTableTreeToggle>{{ row.isExpanded ? '-' : '+' }}</button>
              {{ row.data?.name }}
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class OrgTableComponent {
  protected readonly data = signal<Employee[]>(EMPLOYEES);
  protected readonly columns = createColumns(this.data, (col) => [col('name')]);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withTree({ parentId: (employee) => employee.managerId, initial: [1] }),
  );
}
