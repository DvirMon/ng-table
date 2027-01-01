import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  contains,
  createColumns,
  createTable,
  equals,
  inRange,
  NgpTableCellDirective,
  NgpTableDirective,
  NgpTableRowDirective,
  withFiltering,
} from 'ng-signal-table';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
}

@Component({
  selector: 'app-filtering',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: `
    <label>
      Name
      <input #name [value]="table.filters.name().value()" (input)="setName(name.value)" />
    </label>
    <label>
      Category
      <select #category (change)="setCategory(category.value)">
        <option value="">All</option>
        <option value="tools">Tools</option>
        <option value="toys">Toys</option>
      </select>
    </label>
    <label>
      Max price
      <input #max type="number" (input)="setMaxPrice(max.valueAsNumber)" />
    </label>
    <button type="button" (click)="table.filters().reset()">Reset</button>
    <p>{{ table.rows().length }} of {{ data().length }} products</p>

    <table [ngpTable]="table" aria-label="Products">
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            <td [ngpTableCell]="0">{{ row.data?.name }}</td>
            <td [ngpTableCell]="1">{{ row.data?.category }}</td>
            <td [ngpTableCell]="2">{{ row.data?.price }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class FilteringExample {
  protected readonly data = signal<Product[]>([
    { id: 1, name: 'Hammer', category: 'tools', price: 12 },
    { id: 2, name: 'Drill', category: 'tools', price: 80 },
    { id: 3, name: 'Kite', category: 'toys', price: 15 },
  ]);

  protected readonly columns = createColumns(this.data, (col) => [
    col('name'),
    col('category'),
    col('price'),
  ]);

  // The schema returns an object. Its keys become `table.filters.<key>`.
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withFiltering({
      schema: (path) => ({
        name: contains(path.name),
        category: equals(path.category),
        price: inRange(path.price),
      }),
    }),
  );

  protected setName(text: string): void {
    this.table.filters.name().value.set(text);
  }

  protected setCategory(category: string): void {
    // `equals` treats null as "no filter". An empty string would match nothing.
    this.table.filters.category().value.set(category || null);
  }

  protected setMaxPrice(max: number): void {
    this.table.filters.price().value.set({ min: null, max: Number.isNaN(max) ? null : max });
  }
}
