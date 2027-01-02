---
label: Sorting
slug: /state-layer/sorting
archetype: Doc Article
---

`withSorting()` adds sorting to a table. The sort state is an ordered array of rules. An earlier
rule takes priority over a later one. Clicking a column cycles it through ascending, descending and
unsorted.

::demo sorting/basic-table

## Import

```ts
import { createTable, withSorting } from 'ng-signal-table';
```

## Usage

Compose `withSorting()` into `createTable()`. Call `toggleSort()` from a header click. Each call
advances the column: ascending, descending, unsorted. Toggling another column replaces the
sort with that column alone. Without a comparator, strings, numbers and dates compare automatically.

```ts
const table = createTable(
  data,
  {
    trackBy: 'id',
    columns,
  },
  withSorting(),
);
```

Set the sort from code with `setSorting()`, and remove it with `clearSorting()`:

```ts
table.setSorting([
  { columnId: 'dept', direction: 'asc' },
  { columnId: 'name', direction: 'desc' },
]);

table.clearSorting();
```

Each rule names a column and a direction. `table.sorting()` reads the current rules. It is `[]`
when the table is unsorted:

```ts
interface SortRule {
  columnId: string;
  direction: 'asc' | 'desc';
}
```

## Schema

The `schema` option sets per-column sort rules. It is a function. It gets `path`, a handle for each
column keyed by the column ids your `columns` declare. Call a declarator on a handle to set that
column's rule:

```ts
withSorting({
  schema: (path) => {
    sortFn(path.name, (a, b) => a.localeCompare(b));
    sortNulls(path.total, { order: 'last' });
    sortable(path.actions, { enable: () => false });
  },
});
```

| Declarator                                    | Effect                                                                  |
| --------------------------------------------- | ----------------------------------------------------------------------- |
| `sortFn(path.x, compare)`                     | Sets the column's comparator. Default: automatic string, number, date   |
| `sortable(path.x, { enable })`                | Gates `toggleSort()` for the column. Default: sortable                  |
| `sortNulls(path.x, { order?, emptyString? })` | Places empty values. `order` is `'first'` or `'last'`, default `'last'` |

An unknown column id throws at construction. Two declarators of the same kind on one column also
throw. Different kinds on one column are fine. Recipes below use each declarator.

## Recipes

### Multi-column sort

::demo sorting/multi-column-sort

Pass `multi: true` to add each clicked column to the rules instead, in click order:

```ts
const table = createTable(
  data,
  {
    trackBy: 'id',
    columns,
  },
  withSorting({ multi: true }),
);

table.toggleSort('dept');
table.toggleSort('name'); // sorted by `dept`, then `name`
```

### Server-side sorting

::demo sorting/server-side-sorting

With `manual: true`, the table updates its sort state but does not sort rows itself. Its data must
arrive already sorted. `sortChanged` fires on every change. Fetch sorted data and write it to your
`data` signal:

```ts
const table = createTable(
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
});
```

### Custom comparator

::demo sorting/custom-comparator

`sortFn` sets one column's comparator. Without one, the column uses the automatic comparison:

```ts
withSorting({
  schema: (path) => {
    sortFn(path.amount, (a, b) => {
      return a.amount - b.amount;
    });
  },
});
```

The comparator receives two rows. Its optional third argument, `ctx`, reads another declared
column's value for a row:

```ts
sortFn(path.amount, (a, b, ctx) => {
  return ctx.valueOf(path.total, a) - ctx.valueOf(path.total, b);
});
```

### Place empty values

::demo sorting/place-empty-values

`sortNulls` puts `null` and `undefined` first or last, whatever the direction. The default is
`'last'`. An empty string `''` is a normal value unless you opt it in:

```ts
withSorting({
  schema: (path) => {
    sortNulls(path.deletedAt, { order: 'last' });
    sortNulls(path.note, { order: 'first', emptyString: 'is-empty' });
  },
});
```

This applies to your own `sortFn` too. A comparator does not need its own null checks.

### Disable a column

`sortable` decides whether `toggleSort()` affects the column. Columns are sortable by default.
`enable` is read each time `toggleSort()` runs:

```ts
withSorting({
  schema: (path) => {
    sortable(path.id, { enable: () => false });
  },
});
```

### Shared rules

`sortingSchema` is an identity helper. It only types the column handle:

```ts
const money = sortingSchema<Row>((col) => sortNulls(col, { order: 'last' }));

withSorting({
  schema: (path) => {
    money(path.total);
    money(path.balance);
  },
});
```

## API Reference

### Config

```ts
interface WithSortingConfig<TRow, TValues> {
  /** Skips the client-side sort. Your data must arrive sorted. Default `false`. */
  manual?: boolean;
  /** Accumulates sorted columns in click order. Default `false`. */
  multi?: boolean;
  /** Per-column rules, keyed by declared column id. */
  schema?: SortingSchemaFn<TRow, TValues>;
}
```

`path` in `schema` is keyed by the column ids your `columns` declare. An unknown id throws at
construction.

### Members

| Member              | Meaning                                                                       |
| ------------------- | ----------------------------------------------------------------------------- |
| `sorting`           | Signal of the current rules. Earlier rules take priority. `[]` when unsorted  |
| `sortDirections`    | Signal of a map from column id to direction. An unsorted column is absent     |
| `sortChanged`       | Observable that fires on every sort change. It is the trigger for `manual`    |
| `toggleSort(id)`    | Advances the column: ascending, descending, unsorted. No-op if not `sortable` |
| `setSorting(rules)` | Replaces the whole sort state, whatever `multi` says                          |
| `clearSorting()`    | Removes every rule                                                            |

### Types

```ts
type SortDirection = 'asc' | 'desc';

interface SortNullsOpts {
  order?: 'first' | 'last';
  emptyString?: 'is-empty'; // opt `''` into the empty branch
}

interface SortableOpts {
  enable: () => boolean;
}
```

### Error handling

A failure in one column does not crash the table. Each is reported once per column per evaluation
with `console.error`:

- A column `accessor` that throws sorts that row as empty.
- A `sortFn` that throws leaves that comparison unordered, so the column falls back to input order.
- A `sortable` `enable` that throws counts as sortable.

## Accessibility

The library ships no sort header directive yet, and it sets no `aria-sort`. Set it yourself from
`sortDirections`:

```html
<th [attr.aria-sort]="ariaSort('name')">Name</th>
```

```ts
ariaSort(id: string): 'ascending' | 'descending' | 'none' {
  const direction = this.table.sortDirections().get(id);
  return direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none';
}
```

Render the header control as a button so keyboard users can reach `toggleSort()`.

## Limitations

- **No sort UI ships.** There is no header directive, sort icon or priority badge. You call
  `toggleSort()` from your own markup.
- **No per-click modifier.** `multi` is fixed when the table is created. You cannot choose between
  replace and accumulate on each click.
- **No table-wide null placement.** `sortNulls` is set per column. There is no
  `withSorting({ nulls })`.
- **No escape from the null rule.** A `sortFn` that orders empty values itself is overridden by
  `sortNulls`.
