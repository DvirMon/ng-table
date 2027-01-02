---
id: column-schema
title: Columns, visibility and metadata
summary: Show, hide, reorder and annotate columns.
keywords:
  [columns, hide, show, visibility, reorder, metadata, permissions, alignment, computed column]
symbols:
  [
    createColumns,
    columnSchema,
    hidden,
    hiddenAsync,
    metadata,
    createColumnMetaKey,
    readColumnMeta,
    toggleColumnHidden,
    reorderColumns,
    setColumns,
  ]
example: examples/column-schema.example.ts
---

# Columns, visibility and metadata

Columns are data you can change at run time. Reactive rules go in the third
argument of `createColumns()`.

Example: [column-schema.example.ts](examples/column-schema.example.ts)

## Declaring

```ts
createColumns(
  data,
  (col) => [col('name', { label: 'Name', accessor: (row) => row.first + ' ' + row.last })],
  (path) => {
    hidden(path.name, { when: () => false });
  },
);
```

`col.from(declaration, { id?, label?, hidden?, accessor? })` copies a
column. `columnSchema<Row>(fn)` makes a reusable schema you can pass as the
third argument.

## Rules

- `hidden(path.x, { when: (ctx) => boolean })`. `true` hides the column.
  Several rules: any one hides it.
- `hiddenAsync(path.x, { params, factory, onSuccess, onError })`. Backed by
  a resource. `onSuccess` and `onError` return `true` to hide.
- `metadata(path.x, key, value | (ctx) => value)`. One per column and key.

`ctx` has `columns()` and `stateOf(path.y)`.

## Metadata

```ts
const ALIGN = createColumnMetaKey<'start' | 'end'>();
readColumnMeta(column, ALIGN); // value or undefined
```

## Column writes (`table.columns.update`)

| Updater                  | Effect                                                    |
| ------------------------ | --------------------------------------------------------- |
| `toggleColumnHidden(id)` | Flip `hidden`.                                            |
| `reorderColumns(ids)`    | New order.                                                |
| `setColumns(defs)`       | Replace the list: `{ id, label?, hidden?, accessor? }[]`. |

Draw headers and cells from `renderColumns()` so changes show up.

## Limits

- A `hidden` rule decides alone for its column. `toggleColumnHidden` and the
  `hidden` option have no effect there.
- These rules hide columns. To hide rows, see [row-schema.md](row-schema.md).
- `row.cells[id]` holds raw values, typed `unknown`. Format in the template.
