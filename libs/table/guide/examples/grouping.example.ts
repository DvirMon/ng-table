import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  addGroupLevel,
  aggregate,
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  NgpTableTreeRowDirective,
  NgpTableTreeToggleDirective,
  removeGroupLevel,
  withGrouping,
  withTree,
} from 'ng-signal-table';

interface Sale {
  id: number;
  region: string;
  product: string;
  amount: number;
}

const sum = (rows: Sale[]): number => rows.reduce((total, sale) => total + sale.amount, 0);

@Component({
  selector: 'app-grouping',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTableTreeRowDirective,
    NgpTableTreeToggleDirective,
  ],
  template: `
    <button type="button" (click)="toggleRegion()">
      {{ table.isGroupedBy('region') ? 'Ungroup' : 'Group by region' }}
    </button>

    <table [ngpTable]="table" aria-label="Sales">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row" ngpTableTreeRow>
            @if (row.kind === 'group') {
              <!-- A group row has no data. Render one full-width cell. -->
              <td [ngpTableCell]="0" [attr.colspan]="table.renderColumns().length">
                <button type="button" ngpTableTreeToggle>
                  {{ row.isExpanded ? '▾' : '▸' }}
                </button>
                {{ row.groupKey?.label }}: {{ row.groupKey?.value }} (total
                {{ row.aggregates?.['amount'] }})
              </td>
            } @else {
              <td [ngpTableCell]="0">{{ row.data?.region }}</td>
              <td [ngpTableCell]="1">{{ row.data?.product }}</td>
              <td [ngpTableCell]="2">{{ row.data?.amount }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class GroupingExample {
  protected readonly data = signal<Sale[]>([
    { id: 1, region: 'North', product: 'Kite', amount: 40 },
    { id: 2, region: 'South', product: 'Drill', amount: 90 },
    { id: 3, region: 'North', product: 'Hammer', amount: 25 },
  ]);

  protected readonly columns = createColumns(this.data, (col) => [
    col('region', { label: 'Region' }),
    col('product', { label: 'Product' }),
    col('amount', { label: 'Amount' }),
  ]);

  // withTree() with no `parentId` adds only open/close state. Without it groups cannot collapse.
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withGrouping({
      initial: ['region'],
      schema: (path) => aggregate(path.amount, sum),
    }),
    withTree(),
  );

  constructor() {
    // Groups start closed once withTree() is composed.
    this.table.tree.expand(this.table.groupIds());
  }

  protected toggleRegion(): void {
    const isGrouped = this.table.isGroupedBy('region');
    this.table.grouping.update(isGrouped ? removeGroupLevel('region') : addGroupLevel('region'));
    this.table.tree.expand(this.table.groupIds());
  }
}
