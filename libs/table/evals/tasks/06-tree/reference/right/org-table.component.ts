import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgTableCellDirective,
  NgTableDirective,
  NgTableRowDirective,
  NgTableTreeRowDirective,
  NgTableTreeToggleDirective,
  withTree,
} from 'ng-signal-table';
import { EMPLOYEES, type Employee } from './employees';

@Component({
  selector: 'app-org-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTableDirective,
    NgTableRowDirective,
    NgTableCellDirective,
    NgTableTreeRowDirective,
    NgTableTreeToggleDirective,
  ],
  template: `
    <table [ngTable]="table" aria-label="Organisation">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngTableRow]="row" ngTableTreeRow>
            <td
              [ngTableCell]="0"
              style="padding-inline-start: calc(var(--ng-table-row-depth) * 1.5rem)"
            >
              <button type="button" ngTableTreeToggle>{{ row.isExpanded ? '-' : '+' }}</button>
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
