import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  patchEdit,
  releaseEdit,
  removeEdit,
  revertEdit,
  type RowId,
  withOptimistic,
} from 'ng-signal-table';
import { delay, mergeMap, type Observable, of, throwError, timer } from 'rxjs';

interface Task {
  id: number;
  title: string;
  done: boolean;
}

@Component({
  selector: 'app-optimistic',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: `
    <label>
      <input #fail type="checkbox" (change)="shouldFail.set(fail.checked)" />
      Make the server fail
    </label>

    <table [ngpTable]="table" aria-label="Tasks">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          @let isPending = table.pending().has(row.id);
          <tr [ngpTableRow]="row" [attr.aria-busy]="isPending">
            <td [ngpTableCell]="0">
              <input
                type="checkbox"
                [checked]="row.data?.done"
                [disabled]="isPending"
                [attr.aria-label]="row.data?.title"
                (change)="setDone(row.id, !row.data?.done)"
              />
              {{ row.data?.title }}
            </td>
            <td [ngpTableCell]="1">
              <button type="button" [disabled]="isPending" (click)="remove(row.id)">Delete</button>
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class OptimisticExample {
  protected readonly data = signal<Task[]>([
    { id: 1, title: 'Write docs', done: false },
    { id: 2, title: 'Ship', done: false },
  ]);

  protected readonly columns = createColumns(this.data, (col) => [
    col('title'),
    col('actions', { label: '' }),
  ]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withOptimistic(),
  );

  protected readonly shouldFail = signal(false);
  private readonly destroyRef = inject(DestroyRef);

  protected setDone(id: RowId, done: boolean): void {
    this.table.editing.update(patchEdit<Task>(id, { done }));
    this.settle(id);
  }

  protected remove(id: RowId): void {
    this.table.editing.update(removeEdit(id));
    this.settle(id);
  }

  // Confirmed: drop the restore point. Rejected: put the old row back.
  private settle(id: RowId): void {
    this.fakeRequest()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.table.editing.update(releaseEdit(id)),
        error: () => this.table.editing.update(revertEdit(id)),
      });
  }

  private fakeRequest(): Observable<true> {
    if (!this.shouldFail()) return of(true as const).pipe(delay(600));
    return timer(600).pipe(mergeMap(() => throwError(() => new Error('Server said no'))));
  }
}
