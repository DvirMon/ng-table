import { ChangeDetectionStrategy, Component, computed, type Signal, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  createTableFeature,
  type Feature,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  type RowOf,
  type Shape,
  stage,
  stageSchema,
} from 'ng-signal-table';

// Names a new pipeline stage. This makes `name: 'page'` type-check.
declare module 'ng-signal-table' {
  interface PipelineStageRegistry {
    page: true;
  }
}

export interface PagingMembers {
  readonly pageIndex: Signal<number>;
  readonly pageCount: Signal<number>;
  goToPage(index: number): void;
}

/** Client-side paging, written only with the public feature API. */
export function withPaging<In extends Shape>(pageSize: number): Feature<In, PagingMembers> {
  return createTableFeature((input: In) => {
    const pageIndex = signal(0);
    let total = 0;
    const pageCount = computed(() => {
      input.rows(); // runs the pipeline, which sets `total`
      return Math.max(1, Math.ceil(total / pageSize));
    });

    return {
      members: {
        pageIndex: pageIndex.asReadonly(),
        pageCount,
        goToPage: (index: number) => pageIndex.set(Math.max(0, index)),
      },
      stages: stageSchema<RowOf<In>>('pipeline', (s) => {
        stage(s.sort, {
          name: 'page',
          placement: 'after',
          run: (rows) => {
            total = rows.length;
            const start = pageIndex() * pageSize;
            return rows.slice(start, start + pageSize);
          },
        });
      }),
    };
  });
}

interface City {
  id: number;
  name: string;
}

@Component({
  selector: 'app-custom-feature',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: `
    <table [ngpTable]="table" aria-label="Cities">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">{{ row.data?.name }}</td>
          </tr>
        }
      </tbody>
    </table>
    @let page = table.pageIndex();
    <button type="button" [disabled]="page === 0" (click)="table.goToPage(page - 1)">
      Previous
    </button>
    {{ page + 1 }} / {{ table.pageCount() }}
    <button
      type="button"
      [disabled]="page + 1 >= table.pageCount()"
      (click)="table.goToPage(page + 1)"
    >
      Next
    </button>
  `,
})
export class CustomFeatureExample {
  protected readonly data = signal<City[]>(
    ['Oslo', 'Lima', 'Cairo', 'Quito', 'Hanoi'].map((name, id) => ({ id, name })),
  );
  protected readonly columns = createColumns(this.data, (col) => [col('name')]);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withPaging(2),
  );
}
