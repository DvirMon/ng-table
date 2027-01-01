import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  patchRow,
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
                [disabled]="saving().has(row.data!.id)"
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
  protected readonly table = createTable(this.data, { trackBy: 'id', columns: this.columns });
  protected readonly saving = signal<ReadonlySet<number>>(new Set());

  protected toggle(task: Task): void {
    const done = !task.done;
    const before = this.data();
    this.saving.update((ids) => new Set(ids).add(task.id));
    this.table.value.update(patchRow<Task>(task.id, { done }));
    this.api.setDone(task.id, done).subscribe({
      next: () => this.settle(task.id),
      error: () => {
        this.data.set(before);
        this.settle(task.id);
      },
    });
  }

  private settle(id: number): void {
    this.saving.update((ids) => new Set([...ids].filter((other) => other !== id)));
  }
}
