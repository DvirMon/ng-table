import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  patchEdit,
  releaseEdit,
  revertEdit,
  withOptimistic,
} from 'ng-signal-table';
import { type Task, TASKS, TasksApi } from './tasks.api';

@Component({
  selector: 'app-task-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: `
    <table [ngpTable]="table" aria-label="Tasks">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">
              <input
                type="checkbox"
                [checked]="row.data?.done"
                [disabled]="table.pending().has(row.id)"
                [attr.aria-label]="row.data?.title"
                (change)="toggle(row.data!)"
              />
              {{ row.data?.title }}
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class TaskTableComponent {
  private readonly api = inject(TasksApi);
  protected readonly data = signal<Task[]>(TASKS);
  protected readonly columns = createColumns(this.data, (col) => [col('title')]);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withOptimistic(),
  );

  protected toggle(task: Task): void {
    const done = !task.done;
    this.table.editing.update(patchEdit<Task>(task.id, { done }));
    this.api.setDone(task.id, done).subscribe({
      next: () => this.table.editing.update(releaseEdit(task.id)),
      error: () => this.table.editing.update(revertEdit(task.id)),
    });
  }
}
