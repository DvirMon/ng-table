import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgsTableCellDirective,
  NgsTableDirective,
  NgsTableRowDirective,
  NgsTableTreeRowDirective,
  NgsTableTreeToggleDirective,
  withTree,
} from 'ngs-table';
import { EMPLOYEES, type Employee } from './employees';

@Component({
  selector: 'app-org-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgsTableDirective,
    NgsTableRowDirective,
    NgsTableCellDirective,
    NgsTableTreeRowDirective,
    NgsTableTreeToggleDirective,
  ],
  template: `
    <table [ngsTable]="table" aria-label="Organisation">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngsTableRow]="row" ngsTableTreeRow>
            <td
              [ngsTableCell]="0"
              style="padding-inline-start: calc(var(--ngs-table-row-depth) * 1.5rem)"
            >
              <button type="button" ngsTableTreeToggle>{{ row.isExpanded ? '-' : '+' }}</button>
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
