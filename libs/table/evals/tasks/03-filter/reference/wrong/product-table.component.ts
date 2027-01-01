import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  contains,
  createColumns,
  createTable,
  equals,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  withFiltering,
} from 'ng-signal-table';
import { PRODUCTS, type Product } from './products';

@Component({
  selector: 'app-product-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: `
    <input #name aria-label="Name" (input)="table.filters.name().value.set(name.value)" />
    <select #category aria-label="Category" (change)="setCategory(category.value)">
      <option value="">All</option>
      <option value="tools">Tools</option>
      <option value="toys">Toys</option>
    </select>
    <table [ngpTable]="table" aria-label="Products">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">{{ row.data?.name }}</td>
            <td [ngpTableCell]="1">{{ row.data?.category }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class ProductTableComponent {
  protected readonly data = signal<Product[]>(PRODUCTS);
  protected readonly columns = createColumns(this.data, (col) => [col('name'), col('category')]);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withFiltering({
      schema: (path) => {
        contains(path.name);
        equals(path.category);
      },
    }),
  );

  protected setCategory(value: string): void {
    this.table.filters.category().value.set((value || null) as Product['category'] | null);
  }
}
