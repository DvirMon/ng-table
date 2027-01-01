import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  createColumns,
  createTable,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  NgpTableTreeRowDirective,
  NgpTableTreeToggleDirective,
  removeRow,
  withTree,
} from 'ng-signal-table';

interface FileNode {
  id: number;
  parentId: number | null;
  name: string;
}

@Component({
  selector: 'app-tree',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTableTreeRowDirective,
    NgpTableTreeToggleDirective,
  ],
  template: `
    <button type="button" (click)="table.tree.expand()">Expand all</button>
    <button type="button" (click)="table.tree.collapse()">Collapse all</button>

    <table [ngpTable]="table" aria-label="Files">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row" ngpTableTreeRow>
            <td
              [ngpTableCell]="0"
              style="padding-inline-start: calc(var(--ngp-table-row-depth) * 1.5rem)"
            >
              <button type="button" ngpTableTreeToggle>
                {{ row.isExpanded ? '▾' : '▸' }}
              </button>
              {{ row.data?.name }}
            </td>
            <td [ngpTableCell]="1">
              <button type="button" (click)="deleteSubtree(row.id)">Delete</button>
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class TreeExample {
  // Flat rows. Nesting comes from `parentId`, not from a `children` array.
  protected readonly data = signal<FileNode[]>([
    { id: 1, parentId: null, name: 'src' },
    { id: 2, parentId: 1, name: 'app' },
    { id: 3, parentId: 2, name: 'main.ts' },
    { id: 4, parentId: null, name: 'README.md' },
  ]);

  protected readonly columns = createColumns(this.data, (col) => [
    col('name'),
    col('actions', { label: '' }),
  ]);

  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withTree({ parentId: (node) => node.parentId, initial: [1] }),
  );

  protected deleteSubtree(id: string | number): void {
    this.table.value.update(removeRow([id, ...this.table.tree.descendantsOf(id)]));
  }
}
