export const IMPORT = `import { createTable, withSorting } from 'ng-signal-table';`;

export const USAGE = `const table = createTable(
  data,
  {
    trackBy: 'id',
    columns,
  },
  withSorting(),
);`;

export const SET_SORTING = `table.setSorting([
  { columnId: 'dept', direction: 'asc' },
  { columnId: 'name', direction: 'desc' },
]);

table.clearSorting();`;

export const SORT_RULE = `interface SortRule {
  columnId: string;
  direction: 'asc' | 'desc';
}`;

export const SCHEMA = `withSorting({
  schema: (path) => {
    sortFn(path.name, (a, b) => a.localeCompare(b));
    sortNulls(path.total, { order: 'last' });
    sortable(path.actions, { enable: () => false });
  },
});`;

export const MULTI_SORT = `const table = createTable(
  data,
  {
    trackBy: 'id',
    columns,
  },
  withSorting({ multi: true }),
);

table.toggleSort('dept');
table.toggleSort('name'); // sorted by \`dept\`, then \`name\``;

export const SERVER_SORT = `const table = createTable(
  data,
  {
    trackBy: 'id',
    columns,
  },
  withSorting({ manual: true }),
);

table.sortChanged.pipe(takeUntilDestroyed()).subscribe((rules) => {
  this.service.load(rules).subscribe((rows) => {
    data.set(rows);
  });
});`;

export const CUSTOM_COMPARATOR = `withSorting({
  schema: (path) => {
    sortFn(path.amount, (a, b) => {
      return a.amount - b.amount;
    });
  },
});`;

export const COMPARATOR_CTX = `sortFn(path.amount, (a, b, ctx) => {
  return ctx.valueOf(path.total, a) - ctx.valueOf(path.total, b);
});`;

export const SORT_NULLS = `withSorting({
  schema: (path) => {
    sortNulls(path.deletedAt, { order: 'last' });
    sortNulls(path.note, { order: 'first', emptyString: 'is-empty' });
  },
});`;

export const SORTABLE = `withSorting({
  schema: (path) => {
    sortable(path.id, { enable: () => false });
  },
});`;

export const SORTING_SCHEMA = `const money = sortingSchema<Row>((col) => sortNulls(col, { order: 'last' }));

withSorting({
  schema: (path) => {
    money(path.total);
    money(path.balance);
  },
});`;

export const CONFIG = `interface WithSortingConfig<TRow, TValues> {
  /** Skips the client-side sort. Your data must arrive sorted. Default \`false\`. */
  manual?: boolean;
  /** Accumulates sorted columns in click order. Default \`false\`. */
  multi?: boolean;
  /** Per-column rules, keyed by declared column id. */
  schema?: SortingSchemaFn<TRow, TValues>;
}`;

export const TYPES = `type SortDirection = 'asc' | 'desc';

interface SortNullsOpts {
  order?: 'first' | 'last';
  emptyString?: 'is-empty'; // opt \`''\` into the empty branch
}

interface SortableOpts {
  enable: () => boolean;
}`;

export const ARIA_HTML = `<th [attr.aria-sort]="ariaSort('name')">Name</th>`;

export const ARIA_TS = `ariaSort(id: string): 'ascending' | 'descending' | 'none' {
  const direction = this.table.sortDirections().get(id);
  return direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none';
}`;
